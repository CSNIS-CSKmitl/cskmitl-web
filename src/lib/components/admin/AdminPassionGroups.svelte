<script lang="ts">
  import AdminModal from '$lib/components/AdminModal.svelte';
  import ImageUpload from '$lib/components/ImageUpload.svelte';
  import RichTextEditor from '$lib/components/RichTextEditor.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';
<<<<<<< HEAD
  import { Search, Plus, Pencil, Trash2, ArrowUpRight, Upload, Link as LinkIcon } from '@lucide/svelte';
=======
  import { stripHtml } from '$lib/utils/sanitize';
  import { Search, Plus, Pencil, Trash2, ArrowUpRight } from '@lucide/svelte';
>>>>>>> 0cf22d1 (fix(passion-group): strip HTML tags from rich-text descriptions in card previews)

  let {
    groups = $bindable<any[]>([]),
    loading = false,
    onReload,
    onNotify
  }: {
    groups: any[];
    loading: boolean;
    onReload: () => Promise<void>;
    onNotify: (type: 'success' | 'error', text: string) => void;
  } = $props();

  let searchGroup = $state('');
  let showModal = $state(false);
  let editingId = $state<string | null>(null);
  let name = $state('');
  let description = $state('');
  let url = $state('');
  let owner = $state('');
  let imageMode = $state<'upload' | 'url'>('upload');
  let imageFile = $state<File | null>(null);
  let imageUrl = $state('');
  let currentImageUrl = $state('');
  let submitting = $state(false);

  function actor(record: any, field: 'created_by' | 'updated_by') {
    const expanded = record.expand?.[field];
    return expanded?.name || expanded?.email || record[field] || '-';
  }

  let filtered = $derived(
    groups.filter((g) => {
      const term = searchGroup.toLowerCase();
      const gName = (g.name || g.title || '').toLowerCase();
      const desc = (g.description || g.detail || '').toLowerCase();
      const ownerName = (g.owner_name || '').toLowerCase();
      return gName.includes(term) || desc.includes(term) || ownerName.includes(term);
    })
  );

  export function openAdd() {
    editingId = null;
    name = '';
    description = '';
    url = '';
    owner = '';
    imageMode = 'upload';
    imageFile = null;
    imageUrl = '';
    currentImageUrl = '';
    showModal = true;
  }

  function openEdit(group: any) {
    editingId = group.id;
    name = group.name || group.title || '';
    description = group.description || group.detail || '';
    url = group.url || group.link || '';
    owner = group.owner_name || '';
    imageFile = null;
    currentImageUrl = group.image_url || '';
    const isExternalUrl = !group.image && Boolean(group.image_url);
    imageMode = isExternalUrl ? 'url' : 'upload';
    imageUrl = isExternalUrl ? group.image_url : '';
    showModal = true;
  }

  async function save(e: SubmitEvent) {
    e.preventDefault();
    if (!name.trim()) {
      onNotify('error', 'กรุณาระบุชื่อกลุ่ม');
      return;
    }
    submitting = true;
    try {
      const formData = new FormData();
      if (editingId) formData.set('id', editingId);
      formData.set('name', name.trim());
      formData.set('description', description.trim());
      formData.set('url', url.trim());
      formData.set('owner_name', owner.trim());

      if (imageMode === 'upload' && imageFile) {
        formData.set('image', imageFile);
        formData.set('image_url', '');
      } else if (imageMode === 'url') {
        const trimmedUrl = imageUrl.trim();
        formData.set('image_url', trimmedUrl);
        if (trimmedUrl) {
          formData.set('image', '');
        }
      }

      const isEdit = Boolean(editingId);
      const res = await fetch('/api/passion-group', {
        method: isEdit ? 'PATCH' : 'POST',
        body: formData
      });
      if (res.ok) {
        onNotify('success', isEdit ? `แก้ไขกลุ่ม "${name}" เรียบร้อยแล้ว` : `เพิ่ม "${name}" เรียบร้อยแล้ว`);
        showModal = false;
        await onReload();
      } else {
        const data = await res.json().catch(() => ({}));
        onNotify('error', data.error || 'บันทึกไม่สำเร็จ กรุณาลองใหม่');
      }
    } catch {
      onNotify('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      submitting = false;
    }
  }

  async function remove(id: string, groupName: string) {
    if (!confirm(`คุณต้องการลบ Passion Group "${groupName}" ใช่หรือไม่?`)) return;
    try {
      const res = await fetch('/api/passion-group', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        onNotify('success', `ลบกลุ่ม "${groupName}" เรียบร้อยแล้ว`);
        groups = groups.filter((g) => g.id !== id);
      } else {
        onNotify('error', 'ลบไม่สำเร็จ หรือไม่มีสิทธิ์ admin');
      }
    } catch {
      onNotify('error', 'เกิดข้อผิดพลาดในการลบข้อมูล');
    }
  }
</script>

<div>
  <div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative w-full max-w-xs">
      <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        bind:value={searchGroup}
        type="text"
        placeholder="ค้นหากลุ่มหรือผู้ดูแล..."
        class="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-9 pr-3 text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
      />
    </div>

    <button
      type="button"
      onclick={openAdd}
      class="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
    >
      <Plus size={14} />
      เพิ่ม Passion Group
    </button>
  </div>

  {#if loading}
    <Skeleton count={3} variant="card" />
  {:else if filtered.length === 0}
    <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] py-12 text-center">
      <p class="text-sm text-[var(--text-muted)]">
        {searchGroup ? 'ไม่พบกลุ่มที่ตรงกับคำค้นหา' : 'ยังไม่มีข้อมูล Passion Group ในระบบ'}
      </p>
      {#if !searchGroup}
        <button
          type="button"
          onclick={openAdd}
          class="mt-3 text-xs font-semibold text-[var(--accent-ink)] hover:underline"
        >
          + เพิ่ม Passion Group กลุ่มแรก
        </button>
      {/if}
    </div>
  {:else}
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each filtered as group (group.id)}
        <div class="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
          {#if group.image_url}
            <div class="aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--raised)]">
              <img
                src={group.image_url}
                alt={group.name || group.title || 'Passion Group'}
                loading="lazy"
                class="h-full w-full object-cover object-center"
              />
            </div>
          {/if}
          <div class="flex flex-1 flex-col justify-between p-5">
            <div>
              <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-bold text-[var(--text)]">
                  {group.name || group.title || 'Passion Group'}
                </h3>
                {#if group.owner_name}
                  <p class="mt-0.5 text-xs text-[var(--text-muted)]">
                    ผู้ดูแล: <span class="font-medium text-[var(--text-secondary)]">{group.owner_name}</span>
                  </p>
                {/if}
              </div>

              <div class="flex items-center gap-1">
                <button
                  type="button"
                  onclick={() => openEdit(group)}
                  title="แก้ไขกลุ่มนี้"
                  aria-label="แก้ไขกลุ่มนี้"
                  class="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--raised)] hover:text-[var(--text-secondary)]"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onclick={() => remove(group.id, group.name || group.title || 'กลุ่มนี้')}
                  title="ลบกลุ่ม"
                  aria-label="ลบกลุ่ม"
                  class="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-[var(--negative)]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <p class="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
              {stripHtml(group.description || group.detail) || 'ไม่มีรายละเอียดเพิ่มเติม'}
            </p>
            <p class="mt-2 text-[10px] text-[var(--text-muted)]">
              เพิ่มโดย {actor(group, 'created_by')} · แก้ไขโดย {actor(group, 'updated_by')}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
            {#if group.url || group.link}
              <a
                href={group.url || group.link}
                target="_blank"
                rel="noreferrer"
                class="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)] hover:underline"
              >
                เข้ากลุ่ม
                <ArrowUpRight size={13} />
              </a>
            {:else}
              <span class="text-[var(--text-muted)]">ไม่มีลิงก์</span>
            {/if}

            <span class="font-mono text-[10px] text-[var(--text-muted)]">
              {group.id ? group.id.slice(0, 6) : ''}
            </span>
          </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไข Passion Group' : 'เพิ่ม Passion Group'} formId="groupForm" saving={submitting}>
  <form id="groupForm" onsubmit={save} class="space-y-3.5">
    <div>
      <label for="pg-name" class="mb-1 block font-medium">ชื่อกลุ่ม *</label>
      <input
        id="pg-name"
        type="text"
        bind:value={name}
        required
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
      />
    </div>
    <div>
      <label for="pg-owner" class="mb-1 block font-medium">ผู้ดูแลกลุ่ม</label>
      <input
        id="pg-owner"
        type="text"
        bind:value={owner}
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
      />
    </div>
    <div>
      <label for="pg-url" class="mb-1 block font-medium">ลิงก์กลุ่ม (URL)</label>
      <input
        id="pg-url"
        type="url"
        bind:value={url}
        placeholder="https://..."
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
      />
    </div>
    <div>
      <span class="mb-1 block font-medium">รายละเอียด</span>
      <RichTextEditor bind:value={description} placeholder="รายละเอียดเกี่ยวกับกลุ่ม..." />
    </div>
    <div>
      <div class="mb-1.5 flex items-center justify-between">
        <span class="font-medium">รูปปก / โลโก้กลุ่ม</span>
        <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-[11px]">
          <button
            type="button"
            onclick={() => (imageMode = 'upload')}
            class="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition {imageMode === 'upload'
              ? 'bg-[var(--accent)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'}"
          >
            <Upload size={11} />
            อัปโหลดไฟล์
          </button>
          <button
            type="button"
            onclick={() => (imageMode = 'url')}
            class="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition {imageMode === 'url'
              ? 'bg-[var(--accent)] text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'}"
          >
            <LinkIcon size={11} />
            ใส่ URL
          </button>
        </div>
      </div>

      {#if imageMode === 'upload'}
        <ImageUpload bind:file={imageFile} currentUrl={currentImageUrl} label="อัปโหลดรูปปก / โลโก้กลุ่ม" />
      {:else}
        <div class="space-y-2">
          <input
            type="url"
            bind:value={imageUrl}
            placeholder="https://example.com/logo.png"
            class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs"
          />
          {#if imageUrl.trim()}
            <div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--raised)]">
              <img src={imageUrl.trim()} alt="ตัวอย่างรูปภาพ" class="h-32 w-full object-cover" />
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </form>
</AdminModal>
