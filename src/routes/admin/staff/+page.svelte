<script lang="ts">
  import { onMount } from 'svelte';
  import { AdminNav, AdminAuthGate, AdminModal, ImageUpload } from '#lib/components/admin';
  import { Skeleton } from '#lib/components/ui';
  import { extractErrorMessage } from '#lib/error';
  import { toast } from '#lib/toast';
  import type { StaffMember } from '#lib/types';
  import { Plus, Pencil, Trash2, UserRound } from '@lucide/svelte';

  let members = $state<StaffMember[]>([]);
  let loading = $state(true);
  let authorized = $state(false);
  let showModal = $state(false);
  let saving = $state(false);
  let message = $state('');

  let editingId = $state<string | null>(null);
  let name = $state('');
  let nameEn = $state('');
  let position = $state('');
  let roleType = $state<'faculty' | 'staff'>('faculty');
  let email = $state('');
  let phone = $state('');
  let researchInterests = $state('');
  let order = $state(0);
  let isActive = $state(true);
  let avatarFile = $state<File | null>(null);
  let currentAvatarUrl = $state('');

  onMount(async () => {
    const authRes = await fetch('/api/auth');
    if (authRes.ok) {
      authorized = true;
      await loadStaff();
    }
    loading = false;
  });

  async function loadStaff() {
    try {
      const res = await fetch('/api/staff?all=1');
      if (res.ok) {
        members = await res.json();
      } else {
        const data = await res.json().catch(() => ({}));
        message = extractErrorMessage(data, 'ไม่สามารถโหลดข้อมูลบุคลากรได้');
      }
    } catch (err) {
      console.error('[admin/staff] loadStaff failed:', err);
      message = 'ไม่สามารถเชื่อมต่อระบบเพื่อโหลดข้อมูลได้';
    }
  }

  function openNew() {
    editingId = null;
    name = '';
    nameEn = '';
    position = '';
    roleType = 'faculty';
    email = '';
    phone = '';
    researchInterests = '';
    order = members.length + 1;
    isActive = true;
    avatarFile = null;
    currentAvatarUrl = '';
    showModal = true;
  }

  function openEdit(m: StaffMember) {
    editingId = m.id;
    name = m.name;
    nameEn = m.name_en;
    position = m.position;
    roleType = m.role_type;
    email = m.email;
    phone = m.phone;
    researchInterests = m.research_interests;
    order = m.order;
    isActive = m.is_active;
    avatarFile = null;
    currentAvatarUrl = m.avatar_url || '';
    showModal = true;
  }

  async function saveMember(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    message = '';
    const fd = new FormData();
    if (editingId) fd.set('id', editingId);
    fd.set('name', name);
    fd.set('name_en', nameEn);
    fd.set('position', position);
    fd.set('role_type', roleType);
    fd.set('email', email);
    fd.set('phone', phone);
    fd.set('research_interests', researchInterests);
    fd.set('order', String(order));
    fd.set('is_active', String(isActive));
    if (avatarFile) fd.set('avatar', avatarFile);

    const res = await fetch('/api/staff', {
      method: editingId ? 'PATCH' : 'POST',
      body: fd
    });

    saving = false;
    if (res.ok) {
      toast.success(editingId ? 'แก้ไขข้อมูลบุคลากรเรียบร้อยแล้ว' : 'เพิ่มข้อมูลบุคลากรเรียบร้อยแล้ว');
      showModal = false;
      await loadStaff();
    } else {
      const data = await res.json().catch(() => ({}));
      message = extractErrorMessage(data, 'บันทึกไม่สำเร็จ กรุณาตรวจสอบข้อมูล');
      toast.error(message);
    }
  }

  async function deleteMember(id: string) {
    if (!confirm('ยืนยันการลบข้อมูลบุคลากรนี้?')) return;
    const res = await fetch('/api/staff', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) {
      toast.success('ลบข้อมูลบุคลากรเรียบร้อยแล้ว');
      await loadStaff();
    } else {
      const data = await res.json().catch(() => ({}));
      message = extractErrorMessage(data, 'ลบข้อมูลไม่สำเร็จ');
      toast.error(message);
    }
  }
</script>

<svelte:head>
  <title>จัดการบุคลากร — CS KMITL Admin</title>
</svelte:head>

<div class="min-h-screen bg-[var(--bg)] text-[var(--text)]">
  <AdminNav loggedIn={authorized} />

  <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    {#if loading}
      <Skeleton count={6} variant="card" />
    {:else if !authorized}
      <AdminAuthGate />
    {:else}
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-[var(--text)]">จัดการคณาจารย์และบุคลากร</h1>
          <p class="text-xs text-[var(--text-muted)]">ข้อมูลที่แสดงในหน้าเกี่ยวกับภาควิชา</p>
        </div>
        <button
          type="button"
          onclick={openNew}
          class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
        >
          <Plus size={15} /> เพิ่มบุคลากร
        </button>
      </div>

      {#if message && !showModal}
        <p class="mb-4 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">{message}</p>
      {/if}

      {#if members.length === 0}
        <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-xs text-[var(--text-muted)]">
          ยังไม่มีข้อมูลบุคลากรในระบบ
        </div>
      {:else}
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {#each members as m (m.id)}
            <div class="flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div class="flex items-start gap-3">
                <div class="size-12 shrink-0 overflow-hidden rounded-lg bg-[var(--raised)]">
                  {#if m.avatar_url}
                    <img src={m.avatar_url} alt={m.name} loading="lazy" decoding="async" class="h-full w-full object-cover" />
                  {:else}
                    <div class="flex h-full items-center justify-center text-[var(--text-muted)]">
                      <UserRound size={20} />
                    </div>
                  {/if}
                </div>
                <div class="min-w-0 flex-1">
                  <span class="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-ink)]">
                    {m.role_type === 'faculty' ? 'คณาจารย์' : 'บุคลากร'}
                  </span>
                  <h2 class="mt-1 truncate text-sm font-semibold">{m.name}</h2>
                  {#if m.position}
                    <p class="truncate text-xs text-[var(--text-secondary)]">{m.position}</p>
                  {/if}
                </div>
              </div>

              <div class="mt-4 flex gap-2 border-t border-[var(--border)] pt-3">
                <button
                  type="button"
                  onclick={() => openEdit(m)}
                  class="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border)] py-1.5 text-xs hover:bg-[var(--raised)]"
                >
                  <Pencil size={13} /> แก้ไข
                </button>
                <button
                  type="button"
                  onclick={() => deleteMember(m.id)}
                  class="inline-flex items-center justify-center rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--negative)] hover:bg-[var(--raised)]"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    {/if}
  </main>
</div>

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไขข้อมูลบุคลากร' : 'เพิ่มบุคลากรใหม่'} formId="staffForm" {saving}>
  <form id="staffForm" onsubmit={saveMember} class="space-y-3.5">
        {#if message}
          <p class="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">{message}</p>
        {/if}
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="staff-name" class="mb-1 block font-medium">ชื่อ-นามสกุล (ไทย) *</label>
            <input
              id="staff-name"
              type="text"
              bind:value={name}
              required
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label for="staff-name-en" class="mb-1 block font-medium">ชื่อ-นามสกุล (อังกฤษ)</label>
            <input
              id="staff-name-en"
              type="text"
              bind:value={nameEn}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="staff-position" class="mb-1 block font-medium">ตำแหน่ง</label>
            <input
              id="staff-position"
              type="text"
              bind:value={position}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label for="staff-role-type" class="mb-1 block font-medium">ประเภท</label>
            <select
              id="staff-role-type"
              bind:value={roleType}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            >
              <option value="faculty">คณาจารย์</option>
              <option value="staff">บุคลากรสายสนับสนุน</option>
            </select>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="staff-email" class="mb-1 block font-medium">อีเมล</label>
            <input
              id="staff-email"
              type="email"
              bind:value={email}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label for="staff-phone" class="mb-1 block font-medium">โทรศัพท์</label>
            <input
              id="staff-phone"
              type="text"
              bind:value={phone}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
        </div>

        <div>
          <label for="staff-research" class="mb-1 block font-medium">ความเชี่ยวชาญ / งานวิจัย</label>
          <textarea
            id="staff-research"
            bind:value={researchInterests}
            rows="2"
            class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
          ></textarea>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="staff-order" class="mb-1 block font-medium">ลำดับ</label>
            <input
              id="staff-order"
              type="number"
              bind:value={order}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div class="flex items-end pb-2">
            <label class="inline-flex items-center gap-2 font-medium">
              <input type="checkbox" bind:checked={isActive} />
              <span>แสดงบนเว็บไซต์</span>
            </label>
          </div>
        </div>

        <div>
          <span class="mb-1.5 block font-medium">รูปโปรไฟล์</span>
          <ImageUpload bind:file={avatarFile} currentUrl={currentAvatarUrl} label="เลือกรูปโปรไฟล์บุคลากร" />
        </div>

      </form>
</AdminModal>
