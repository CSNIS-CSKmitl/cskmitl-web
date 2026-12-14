<script lang="ts">
  import { onMount } from 'svelte';
  import { extractErrorMessage } from '$lib/error';
  import { toast } from '$lib/toast';
  import { PassionGroupFormCard, PassionGroupListSection } from '$lib/components/admin';
  import { ArrowLeft, ArrowUpRight } from '@lucide/svelte';

  let name = $state('');
  let description = $state('');
  let url = $state('');
  let owner_name = $state('');
  let editingId = $state<string | null>(null);

  let groups = $state<any[]>([]);
  let loading = $state(true);
  let submitting = $state(false);
  let searchTerm = $state('');

  function notify(type: 'success' | 'error', text: string) {
    if (type === 'success') {
      toast.success(text);
    } else {
      toast.error(text);
    }
  }

  onMount(async () => {
    await fetchGroups();
  });

  async function fetchGroups() {
    loading = true;
    try {
      const response = await fetch('/api/passion-group');
      if (response.ok) {
        groups = await response.json();
      } else {
        const data = await response.json().catch(() => ({}));
        notify('error', extractErrorMessage(data, 'ไม่สามารถดึงข้อมูลกลุ่มได้'));
      }
    } catch (err) {
      console.error('[admin/passion-group] fetchGroups failed:', err);
      notify('error', 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      loading = false;
    }
  }

  function startEdit(group: any) {
    editingId = group.id;
    name = group.name || group.title || '';
    description = group.description || group.detail || '';
    url = group.url || group.link || '';
    owner_name = group.owner_name || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    editingId = null;
    name = '';
    description = '';
    url = '';
    owner_name = '';
  }

  async function saveGroup() {
    if (!name.trim()) {
      notify('error', 'กรุณาระบุชื่อกลุ่ม');
      return;
    }
    submitting = true;
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        url: url.trim(),
        owner_name: owner_name.trim()
      };
      const isEdit = Boolean(editingId);
      const response = await fetch('/api/passion-group', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(isEdit ? { id: editingId, ...payload } : payload)
      });

      if (response.ok) {
        notify('success', isEdit ? `แก้ไขกลุ่ม "${name}" เรียบร้อยแล้ว` : `เพิ่มกลุ่ม "${name}" สำเร็จ`);
        cancelEdit();
        await fetchGroups();
      } else {
        const data = await response.json().catch(() => ({}));
        notify('error', extractErrorMessage(data, 'บันทึกไม่สำเร็จ กรุณาลองใหม่'));
      }
    } catch (err) {
      console.error('[admin/passion-group] saveGroup failed:', err);
      notify('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      submitting = false;
    }
  }

  async function deleteGroup(id: string, groupName: string) {
    if (!confirm(`คุณต้องการลบ Passion Group "${groupName}" ใช่หรือไม่?`)) return;
    try {
      const res = await fetch('/api/passion-group', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        notify('success', `ลบกลุ่ม "${groupName}" สำเร็จ`);
        groups = groups.filter((g) => g.id !== id);
      } else {
        const data = await res.json().catch(() => ({}));
        notify('error', extractErrorMessage(data, 'ลบไม่สำเร็จ หรือไม่มีสิทธิ์ admin'));
      }
    } catch (err) {
      console.error('[admin/passion-group] deleteGroup failed:', err);
      notify('error', 'เกิดข้อผิดพลาดในการลบข้อมูล');
    }
  }

  let filteredGroups = $derived(
    groups.filter((g) => {
      const q = searchTerm.toLowerCase();
      const gName = (g.name || g.title || '').toLowerCase();
      const gDesc = (g.description || g.detail || '').toLowerCase();
      const gOwner = (g.owner_name || '').toLowerCase();
      return gName.includes(q) || gDesc.includes(q) || gOwner.includes(q);
    })
  );
</script>

<svelte:head>
  <title>จัดการ Passion Group — CS-KMITL Hub</title>
</svelte:head>

<div class="min-h-screen bg-background font-sans text-foreground antialiased">
  <!-- Header -->
  <header class="border-b border-border bg-card">
    <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <div class="flex items-center gap-3">
        <a href="/admin" class="flex items-center gap-2 text-sm font-semibold text-primary transition hover:opacity-80">
          <ArrowLeft size={16} />
          กลับหน้าหลัก Admin
        </a>
      </div>

      <nav class="flex items-center gap-3 text-sm">
        <a
          href="/passion-group"
          target="_blank"
          class="inline-flex items-center gap-1 font-semibold text-primary transition hover:underline"
        >
          ดูหน้า Passion Group ชุมชน
          <ArrowUpRight size={14} />
        </a>
      </nav>
    </div>
  </header>

  <main class="mx-auto max-w-6xl px-6 py-10">
    <div class="mb-8 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          จัดการ Passion Group
        </h1>
        <p class="mt-1 text-sm text-muted-foreground">
          เพิ่มกลุ่มความสนใจใหม่ และจัดการรายการกลุ่มทั้งหมด
        </p>
      </div>

      <a
        href="/admin"
        class="text-sm font-semibold text-primary hover:underline"
      >
        ไปยังหน้า Admin รวม →
      </a>
    </div>

    <div class="grid gap-6 lg:grid-cols-[380px_1fr]">
      <PassionGroupFormCard
        {editingId}
        bind:name
        bind:ownerName={owner_name}
        bind:url
        bind:description
        {submitting}
        onSubmit={saveGroup}
        onCancel={cancelEdit}
      />

      <PassionGroupListSection
        groups={filteredGroups}
        totalCount={groups.length}
        {loading}
        bind:searchTerm
        onEdit={startEdit}
        onDelete={deleteGroup}
      />
    </div>
  </main>
</div>
