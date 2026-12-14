<script lang="ts">
  import { onMount } from 'svelte';
  import { AdminNav, AdminAuthGate, AdminModal, ImageUpload } from '$lib/components/admin';
  import { Skeleton } from '$lib/components/ui';
  import { extractErrorMessage } from '$lib/error';
  import { toast } from '$lib/toast';
  import type { AnnouncementPopup } from '$lib/types';
  import { Plus, Pencil, Trash2, Clock, Bell } from '@lucide/svelte';

  let popups = $state<AnnouncementPopup[]>([]);
  let loading = $state(true);
  let authorized = $state(false);
  let showModal = $state(false);
  let saving = $state(false);
  let message = $state('');

  let editingId = $state<string | null>(null);
  let title = $state('');
  let subtitle = $state('');
  let countdownTarget = $state('');
  let countdownLabel = $state('');
  let ctaText = $state('');
  let ctaUrl = $state('');
  let isActive = $state(true);
  let imageFile = $state<File | null>(null);
  let currentImageUrl = $state('');

  onMount(async () => {
    const authRes = await fetch('/api/auth');
    if (authRes.ok) {
      authorized = true;
      await loadPopups();
    }
    loading = false;
  });

  async function loadPopups() {
    try {
      const res = await fetch('/api/popups?all=1');
      if (res.ok) {
        popups = await res.json();
      } else {
        const errData = await res.json().catch(() => ({}));
        message = extractErrorMessage(errData, 'ไม่สามารถโหลดข้อมูล Popup ได้');
      }
    } catch (err) {
      console.error('[admin/popup] loadPopups failed:', err);
      message = 'ไม่สามารถเชื่อมต่อระบบเพื่อโหลดข้อมูลได้';
    }
  }

  function toLocalInput(iso: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 16);
  }

  function openNew() {
    editingId = null;
    title = '';
    subtitle = '';
    countdownTarget = '';
    countdownLabel = '';
    ctaText = '';
    ctaUrl = '';
    isActive = true;
    imageFile = null;
    currentImageUrl = '';
    showModal = true;
  }

  function openEdit(p: AnnouncementPopup) {
    editingId = p.id;
    title = p.title;
    subtitle = p.subtitle;
    countdownTarget = toLocalInput(p.countdown_target);
    countdownLabel = p.countdown_label;
    ctaText = p.cta_text;
    ctaUrl = p.cta_url;
    isActive = p.is_active;
    imageFile = null;
    currentImageUrl = p.image_url || '';
    showModal = true;
  }

  async function savePopup(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    message = '';
    const fd = new FormData();
    if (editingId) fd.set('id', editingId);
    fd.set('title', title);
    fd.set('subtitle', subtitle);
    if (countdownTarget) {
      fd.set('countdown_target', new Date(countdownTarget).toISOString());
    } else {
      fd.set('countdown_target', '');
    }
    fd.set('countdown_label', countdownLabel);
    fd.set('cta_text', ctaText);
    fd.set('cta_url', ctaUrl);
    fd.set('is_active', String(isActive));
    if (imageFile) fd.set('image', imageFile);

    const res = await fetch('/api/popups', {
      method: editingId ? 'PATCH' : 'POST',
      body: fd
    });

    saving = false;
    if (res.ok) {
      toast.success(editingId ? 'แก้ไข Popup เรียบร้อยแล้ว' : 'เพิ่ม Popup เรียบร้อยแล้ว');
      showModal = false;
      await loadPopups();
    } else {
      const errData = await res.json().catch(() => ({}));
      const errMsg = extractErrorMessage(errData, '');
      message = errMsg
        ? `บันทึก Popup ไม่สำเร็จ: ${errMsg}`
        : 'บันทึก Popup ไม่สำเร็จ กรุณาตรวจสอบข้อมูล';
      toast.error(message);
    }
  }

  async function deletePopup(id: string) {
    if (!confirm('ยืนยันการลบ Popup นี้?')) return;
    const res = await fetch('/api/popups', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      toast.success('ลบ Popup เรียบร้อยแล้ว');
      await loadPopups();
    } else {
      const errData = await res.json().catch(() => ({}));
      message = extractErrorMessage(errData, 'ลบ Popup ไม่สำเร็จ');
      toast.error(message);
    }
  }
</script>

<svelte:head>
  <title>จัดการ Popup ประกาศ — CS KMITL Admin</title>
</svelte:head>

<div class="min-h-screen bg-[var(--bg)] text-[var(--text)]">
  <AdminNav loggedIn={authorized} />

  <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    {#if loading}
      <Skeleton count={3} variant="card" />
    {:else if !authorized}
      <AdminAuthGate />
    {:else}
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-[var(--text)]">จัดการ Popup ประกาศ &amp; Countdown</h1>
          <p class="text-xs text-[var(--text-muted)]">
            แสดงหน้าต่างประกาศหรือนับเวลาถอยหลัง (เช่น รับสมัครนักศึกษา) เมื่อเข้าหน้าแรก
          </p>
        </div>
        <button
          type="button"
          onclick={openNew}
          class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
        >
          <Plus size={15} /> เพิ่ม Popup
        </button>
      </div>

      {#if message && !showModal}
        <p class="mb-4 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">{message}</p>
      {/if}

      {#if popups.length === 0}
        <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-xs text-[var(--text-muted)]">
          ยังไม่มี Popup ในระบบ
        </div>
      {:else}
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {#each popups as p (p.id)}
            <div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <div class="aspect-video bg-[var(--raised)]">
                {#if p.image_url}
                  <img src={p.image_url} alt={p.title} loading="lazy" decoding="async" class="h-full w-full object-cover" />
                {:else}
                  <div class="flex h-full items-center justify-center text-[var(--text-muted)]">
                    <Bell size={24} />
                  </div>
                {/if}
              </div>
              <div class="p-4">
                <div class="flex items-center justify-between gap-2 text-[11px]">
                  {#if p.countdown_target}
                    <span class="inline-flex items-center gap-1 text-[var(--accent-ink)]">
                      <Clock size={12} /> มี Countdown
                    </span>
                  {:else}
                    <span class="text-[var(--text-muted)]">ประกาศทั่วไป</span>
                  {/if}
                  <span
                    class="rounded px-2 py-0.5 font-medium {p.is_active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'bg-[var(--raised)] text-[var(--text-muted)]'}"
                  >
                    {p.is_active ? 'แสดงผล' : 'ปิด'}
                  </span>
                </div>
                <h2 class="mt-2 truncate text-sm font-semibold">{p.title}</h2>
                {#if p.subtitle}
                  <p class="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">{p.subtitle}</p>
                {/if}
                <div class="mt-4 flex gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onclick={() => openEdit(p)}
                    class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border)] py-1.5 text-xs hover:bg-[var(--raised)]"
                  >
                    <Pencil size={13} /> แก้ไข
                  </button>
                  <button
                    type="button"
                    onclick={() => deletePopup(p.id)}
                    class="inline-flex items-center justify-center rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--negative)] hover:bg-[var(--raised)]"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </main>
</div>

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไข Popup' : 'เพิ่ม Popup ใหม่'} formId="popupForm" {saving}>
  <form id="popupForm" onsubmit={savePopup} class="space-y-3.5">
        {#if message}
          <p class="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">{message}</p>
        {/if}
        <div>
          <label for="popup-title" class="mb-1 block font-medium">หัวข้อ Popup *</label>
          <input
            id="popup-title"
            type="text"
            bind:value={title}
            required
            placeholder="เช่น เปิดรับสมัครนักศึกษาใหม่ TCAS รอบ ..."
            class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
          />
        </div>
        <div>
          <label for="popup-subtitle" class="mb-1 block font-medium">รายละเอียด</label>
          <textarea
            id="popup-subtitle"
            bind:value={subtitle}
            rows="2"
            class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
          ></textarea>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="popup-countdown-target" class="mb-1 block font-medium">วัน-เวลาเป้าหมาย Countdown (ไม่บังคับ)</label>
            <input
              id="popup-countdown-target"
              type="datetime-local"
              bind:value={countdownTarget}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label for="popup-countdown-label" class="mb-1 block font-medium">ข้อความกำกับ Countdown</label>
            <input
              id="popup-countdown-label"
              type="text"
              bind:value={countdownLabel}
              placeholder="เช่น ปิดรับสมัครในอีก"
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="popup-cta-text" class="mb-1 block font-medium">ข้อความปุ่ม (CTA)</label>
            <input
              id="popup-cta-text"
              type="text"
              bind:value={ctaText}
              placeholder="เช่น อ่านรายละเอียด / สมัครเลย"
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label for="popup-cta-url" class="mb-1 block font-medium">ลิงก์ปุ่ม (URL)</label>
            <input
              id="popup-cta-url"
              type="text"
              bind:value={ctaUrl}
              placeholder="/news/... หรือ https://..."
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
        </div>

        <div>
          <span class="mb-1.5 block font-medium">รูปภาพประกอบ (ไม่บังคับ)</span>
          <ImageUpload bind:file={imageFile} currentUrl={currentImageUrl} label="เลือกรูปภาพประกอบ Popup" />
        </div>

        <label class="inline-flex items-center gap-2 pt-1 font-medium">
          <input type="checkbox" bind:checked={isActive} />
          <span>เปิดใช้งาน Popup นี้</span>
        </label>

      </form>
</AdminModal>
