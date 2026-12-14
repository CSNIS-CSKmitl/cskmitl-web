<script lang="ts">
  import AdminModal from './AdminModal.svelte';
  import ImageUpload from './ImageUpload.svelte';
  import RichTextEditor from './RichTextEditor.svelte';
  import { extractErrorMessage } from '$lib/error';
  import { Upload, Link as LinkIcon } from '@lucide/svelte';

  let {
    onSaved,
    onNotify
  }: {
    onSaved: () => Promise<void>;
    onNotify: (type: 'success' | 'error', text: string) => void;
  } = $props();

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

  export function openEdit(group: any) {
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
        await onSaved();
      } else {
        const data = await res.json().catch(() => ({}));
        onNotify('error', extractErrorMessage(data, 'บันทึกไม่สำเร็จ กรุณาลองใหม่'));
      }
    } catch (err) {
      console.error('[PassionGroupModal] save failed:', err);
      onNotify('error', 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      submitting = false;
    }
  }
</script>

<AdminModal
  bind:open={showModal}
  title={editingId ? 'แก้ไข Passion Group' : 'เพิ่ม Passion Group'}
  formId="groupForm"
  saving={submitting}
>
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
              <img src={imageUrl.trim()} alt="ตัวอย่างรูปภาพ" loading="lazy" decoding="async" class="h-32 w-full object-cover" />
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </form>
</AdminModal>
