<script lang="ts">
  import { onMount } from 'svelte';
  import { AdminNav, AdminAuthGate, AdminModal, ImageUpload } from '$lib/components/admin';
  import { Skeleton } from '$lib/components/ui';
  import { extractErrorMessage } from '$lib/error';
  import { toast } from '$lib/toast';
  import type { HeroSlide } from '$lib/types';
  import { Plus, Pencil, Trash2, Image } from '@lucide/svelte';

  let slides = $state<HeroSlide[]>([]);
  let loading = $state(true);
  let authorized = $state(false);
  let showModal = $state(false);
  let saving = $state(false);
  let message = $state('');

  let editingId = $state<string | null>(null);
  let title = $state('');
  let subtitle = $state('');
  let ctaText = $state('');
  let ctaUrl = $state('');
  let order = $state(0);
  let isActive = $state(true);
  let imageFile = $state<File | null>(null);
  let currentImageUrl = $state('');

  onMount(async () => {
    const authRes = await fetch('/api/auth');
    if (authRes.ok) {
      authorized = true;
      await loadSlides();
    }
    loading = false;
  });

  async function loadSlides() {
    try {
      const res = await fetch('/api/hero?all=1');
      if (res.ok) {
        slides = await res.json();
      } else {
        const data = await res.json().catch(() => ({}));
        message = extractErrorMessage(data, 'ไม่สามารถโหลดข้อมูล Hero Slider ได้');
      }
    } catch (err) {
      console.error('[admin/hero] loadSlides failed:', err);
      message = 'ไม่สามารถเชื่อมต่อระบบเพื่อโหลดข้อมูลได้';
    }
  }

  function openNew() {
    editingId = null;
    title = '';
    subtitle = '';
    ctaText = '';
    ctaUrl = '';
    order = slides.length + 1;
    isActive = true;
    imageFile = null;
    currentImageUrl = '';
    showModal = true;
  }

  function openEdit(s: HeroSlide) {
    editingId = s.id;
    title = s.title;
    subtitle = s.subtitle;
    ctaText = s.cta_text;
    ctaUrl = s.cta_url;
    order = s.order;
    isActive = s.is_active;
    imageFile = null;
    currentImageUrl = s.image_url || '';
    showModal = true;
  }

  async function saveSlide(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    message = '';
    const fd = new FormData();
    if (editingId) fd.set('id', editingId);
    fd.set('title', title);
    fd.set('subtitle', subtitle);
    fd.set('cta_text', ctaText);
    fd.set('cta_url', ctaUrl);
    fd.set('order', String(order));
    fd.set('is_active', String(isActive));
    if (imageFile) fd.set('image', imageFile);

    const res = await fetch('/api/hero', {
      method: editingId ? 'PATCH' : 'POST',
      body: fd
    });

    saving = false;
    if (res.ok) {
      toast.success(editingId ? 'แก้ไขสไลด์เรียบร้อยแล้ว' : 'เพิ่มสไลด์เรียบร้อยแล้ว');
      showModal = false;
      await loadSlides();
    } else {
      const data = await res.json().catch(() => ({}));
      const errMsg = extractErrorMessage(data, 'บันทึกไม่สำเร็จ กรุณาตรวจสอบสิทธิ์หรือข้อมูล');
      message = errMsg;
      toast.error(errMsg);
    }
  }

  async function deleteSlide(id: string) {
    if (!confirm('ยืนยันการลบสไลด์นี้?')) return;
    const res = await fetch('/api/hero', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      toast.success('ลบสไลด์เรียบร้อยแล้ว');
      await loadSlides();
    } else {
      const data = await res.json().catch(() => ({}));
      const errMsg = extractErrorMessage(data, 'ลบสไลด์ไม่สำเร็จ');
      message = errMsg;
      toast.error(errMsg);
    }
  }
</script>

<svelte:head>
  <title>จัดการ Hero Slider — CS KMITL Admin</title>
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
          <h1 class="text-xl font-semibold text-[var(--text)]">จัดการ Hero Slider</h1>
          <p class="text-xs text-[var(--text-muted)]">ภาพและข้อความแบนเนอร์หน้าแรก</p>
        </div>
        <button
          type="button"
          onclick={openNew}
          class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
        >
          <Plus size={15} /> เพิ่มสไลด์
        </button>
      </div>

      {#if message && !showModal}
        <p class="mb-4 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">{message}</p>
      {/if}

      {#if slides.length === 0}
        <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-xs text-[var(--text-muted)]">
          ยังไม่มี Hero Slide ในระบบ
        </div>
      {:else}
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {#each slides as s (s.id)}
            <div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <div class="aspect-video bg-[var(--raised)]">
                {#if s.image_url}
                  <img src={s.image_url} alt={s.title} loading="lazy" decoding="async" class="h-full w-full object-cover" />
                {:else}
                  <div class="flex h-full items-center justify-center text-[var(--text-muted)]">
                    <Image size={24} />
                  </div>
                {/if}
              </div>
              <div class="p-4">
                <div class="flex items-center justify-between gap-2 text-[11px]">
                  <span class="font-mono text-[var(--text-muted)]">ลำดับ #{s.order}</span>
                  <span
                    class="rounded px-2 py-0.5 font-medium {s.is_active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'bg-[var(--raised)] text-[var(--text-muted)]'}"
                  >
                    {s.is_active ? 'แสดงผล' : 'ซ่อน'}
                  </span>
                </div>
                <h2 class="mt-2 truncate text-sm font-semibold text-[var(--text)]">{s.title}</h2>
                {#if s.subtitle}
                  <p class="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">{s.subtitle}</p>
                {/if}
                <div class="mt-4 flex gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onclick={() => openEdit(s)}
                    class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border)] py-1.5 text-xs hover:bg-[var(--raised)]"
                  >
                    <Pencil size={13} /> แก้ไข
                  </button>
                  <button
                    type="button"
                    onclick={() => deleteSlide(s.id)}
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

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไขสไลด์' : 'เพิ่มสไลด์ใหม่'} formId="heroForm" {saving}>
  <form id="heroForm" onsubmit={saveSlide} class="space-y-4">
    {#if message}
      <p class="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">{message}</p>
    {/if}
    <div>
      <label for="hero-title" class="mb-1 block font-medium">หัวข้อหลัก *</label>
      <input
        id="hero-title"
        type="text"
        bind:value={title}
        required
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
      />
    </div>
    <div>
      <label for="hero-subtitle" class="mb-1 block font-medium">คำอธิบายย่อย</label>
      <textarea
        id="hero-subtitle"
        bind:value={subtitle}
        rows="2"
        class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
      ></textarea>
    </div>
    <div class="grid gap-3 sm:grid-cols-2">
      <div>
        <label for="hero-cta-text" class="mb-1 block font-medium">ข้อความปุ่ม (CTA)</label>
        <input
          id="hero-cta-text"
          type="text"
          bind:value={ctaText}
          placeholder="เช่น ดูรายละเอียด"
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        />
      </div>
      <div>
        <label for="hero-cta-url" class="mb-1 block font-medium">ลิงก์ปุ่ม (URL)</label>
        <input
          id="hero-cta-url"
          type="text"
          bind:value={ctaUrl}
          placeholder="/news หรือ https://..."
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        />
      </div>
    </div>
    <div class="grid gap-3 sm:grid-cols-2">
      <div>
        <label for="hero-order" class="mb-1 block font-medium">ลำดับการแสดงผล</label>
        <input
          id="hero-order"
          type="number"
          bind:value={order}
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        />
      </div>
      <div class="flex items-end pb-2">
        <label class="inline-flex items-center gap-2 font-medium">
          <input type="checkbox" bind:checked={isActive} />
          <span>เปิดใช้งานสไลด์นี้</span>
        </label>
      </div>
    </div>
    <div>
      <span class="mb-1.5 block font-medium">รูปภาพพื้นหลัง</span>
      <ImageUpload bind:file={imageFile} currentUrl={currentImageUrl} label="เลือกรูปภาพพื้นหลัง Hero" />
    </div>
  </form>
</AdminModal>
