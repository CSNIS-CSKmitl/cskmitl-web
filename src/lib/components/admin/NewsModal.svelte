<script lang="ts">
  import AdminModal from './AdminModal.svelte';
  import RichTextEditor from './RichTextEditor.svelte';
  import ImageUpload from './ImageUpload.svelte';
  import { extractErrorMessage } from '#lib/error';
  import { toast } from '#lib/toast';
  import { buildGoogleCalendarUrl } from '#lib/utils/calendar';
  import type { NewsArticle } from '#lib/types';
  import { CalendarPlus } from '@lucide/svelte';

  let {
    onSaved
  }: {
    onSaved: () => Promise<void>;
  } = $props();

  let showModal = $state(false);
  let saving = $state(false);
  let message = $state('');

  let editingId = $state<string | null>(null);
  let title = $state('');
  let slug = $state('');
  let category = $state('ข่าวทั่วไป');
  let summary = $state('');
  let content = $state('');
  let publishedAt = $state('');
  let eventStart = $state('');
  let eventEnd = $state('');
  let eventLocation = $state('');
  let isPinned = $state(false);
  let isPublished = $state(true);
  let coverFile = $state<File | null>(null);
  let currentCoverUrl = $state('');

  const categories = ['ข่าวทั่วไป', 'กิจกรรม', 'ประชาสัมพันธ์', 'ประกาศรับสมัคร', 'ผลงานนักศึกษา'];

  function toLocalInput(iso: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 16);
  }

  export function openNew() {
    editingId = null;
    message = '';
    title = '';
    slug = '';
    category = 'ข่าวทั่วไป';
    summary = '';
    content = '';
    publishedAt = new Date().toISOString().slice(0, 10);
    eventStart = '';
    eventEnd = '';
    eventLocation = '';
    isPinned = false;
    isPublished = true;
    coverFile = null;
    currentCoverUrl = '';
    showModal = true;
  }

  export function openEdit(a: NewsArticle) {
    editingId = a.id;
    message = '';
    title = a.title;
    slug = a.slug;
    category = a.category || 'ข่าวทั่วไป';
    summary = a.summary;
    content = a.content;
    publishedAt = a.published_at ? a.published_at.slice(0, 10) : '';
    eventStart = toLocalInput(a.event_start);
    eventEnd = toLocalInput(a.event_end);
    eventLocation = a.event_location || '';
    isPinned = a.is_pinned;
    isPublished = a.is_published;
    coverFile = null;
    currentCoverUrl = a.cover_url || '';
    showModal = true;
  }

  async function saveArticle(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    message = '';
    try {
      const fd = new FormData();
      if (editingId) fd.set('id', editingId);
      fd.set('title', title);
      if (slug.trim()) fd.set('slug', slug.trim());
      fd.set('category', category);
      fd.set('summary', summary);
      fd.set('content', content);
      if (publishedAt) fd.set('published_at', `${publishedAt} 00:00:00.000Z`);
      if (category === 'กิจกรรม') {
        fd.set('event_start', eventStart ? new Date(eventStart).toISOString() : '');
        fd.set('event_end', eventEnd ? new Date(eventEnd).toISOString() : '');
        fd.set('event_location', eventLocation);
      }
      fd.set('is_pinned', String(isPinned));
      fd.set('is_published', String(isPublished));
      if (coverFile) fd.set('cover_image', coverFile);

      const res = await fetch('/api/news', {
        method: editingId ? 'PATCH' : 'POST',
        body: fd
      });

      if (res.ok) {
        toast.success(editingId ? 'แก้ไขข่าวสารเรียบร้อยแล้ว' : 'เพิ่มข่าวสารเรียบร้อยแล้ว');
        showModal = false;
        await onSaved();
      } else {
        const data = await res.json().catch(() => ({}));
        message = extractErrorMessage(data, 'บันทึกข่าวไม่สำเร็จ กรุณาตรวจสอบข้อมูล');
        toast.error(message);
      }
    } catch (err) {
      console.error('[NewsModal] saveArticle failed:', err);
      message = 'ไม่สามารถเชื่อมต่อระบบเพื่อบันทึกข่าวได้';
      toast.error(message);
    } finally {
      saving = false;
    }
  }
</script>

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไขข่าวสาร' : 'เพิ่มข่าวสารใหม่'} size="xl" formId="newsForm" {saving}>
  <form id="newsForm" onsubmit={saveArticle} class="space-y-4">
    {#if message}
      <p class="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">{message}</p>
    {/if}
    <div class="grid gap-3 sm:grid-cols-2">
      <div>
        <label for="news-title" class="mb-1 block font-medium">หัวข้อข่าว *</label>
        <input
          id="news-title"
          type="text"
          bind:value={title}
          required
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        />
      </div>
      <div>
        <label for="news-slug" class="mb-1 block font-medium">ชื่อลิงก์ข่าว (Slug — เว้นว่างเพื่อสร้างอัตโนมัติ)</label>
        <input
          id="news-slug"
          type="text"
          bind:value={slug}
          placeholder="my-news-slug"
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        />
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <div>
        <label for="news-category" class="mb-1 block font-medium">หมวดหมู่</label>
        <select
          id="news-category"
          bind:value={category}
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        >
          {#each categories as cat}
            <option value={cat}>{cat}</option>
          {/each}
        </select>
      </div>
      <div>
        <label for="news-published-at" class="mb-1 block font-medium">วันที่เผยแพร่</label>
        <input
          id="news-published-at"
          type="date"
          bind:value={publishedAt}
          class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
        />
      </div>
    </div>

    {#if category === 'กิจกรรม'}
      <div class="space-y-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/40 p-4">
        <div class="flex items-center justify-between gap-2">
          <p class="font-semibold text-[var(--accent-ink)]">ข้อมูลกิจกรรม &amp; Google Calendar</p>
          {#if title && eventStart}
            <a
              href={buildGoogleCalendarUrl({
                title,
                start: eventStart ? new Date(eventStart).toISOString() : '',
                end: eventEnd ? new Date(eventEnd).toISOString() : '',
                location: eventLocation,
                details: summary
              })}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
            >
              <CalendarPlus size={12} />
              <span>เพิ่มลง Google Calendar</span>
            </a>
          {/if}
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="news-event-start" class="mb-1 block font-medium">วัน-เวลาเริ่มกิจกรรม</label>
            <input
              id="news-event-start"
              type="datetime-local"
              bind:value={eventStart}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3"
            />
          </div>
          <div>
            <label for="news-event-end" class="mb-1 block font-medium">วัน-เวลาสิ้นสุดกิจกรรม</label>
            <input
              id="news-event-end"
              type="datetime-local"
              bind:value={eventEnd}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3"
            />
          </div>
        </div>
        <div>
          <label for="news-event-location" class="mb-1 block font-medium">สถานที่จัดกิจกรรม</label>
          <input
            id="news-event-location"
            type="text"
            bind:value={eventLocation}
            placeholder="เช่น อาคารพระจอมเกล้าฯ คณะวิทยาศาสตร์ สจล."
            class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3"
          />
        </div>
      </div>
    {/if}

    <div>
      <span class="mb-1.5 block font-medium">ภาพหน้าปก</span>
      <ImageUpload bind:file={coverFile} currentUrl={currentCoverUrl} label="เลือกรูปภาพหน้าปกข่าว" />
    </div>

    <div>
      <label for="news-summary" class="mb-1 block font-medium">สรุปย่อ</label>
      <textarea
        id="news-summary"
        bind:value={summary}
        rows="2"
        class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
      ></textarea>
    </div>

    <div>
      <span class="mb-1 block font-medium">เนื้อหาข่าว (WYSIWYG)</span>
      <RichTextEditor bind:value={content} />
    </div>

    <div class="flex flex-wrap gap-6 pt-1">
      <label class="inline-flex items-center gap-2 font-medium">
        <input type="checkbox" bind:checked={isPublished} />
        <span>เผยแพร่ทันที</span>
      </label>
      <label class="inline-flex items-center gap-2 font-medium">
        <input type="checkbox" bind:checked={isPinned} />
        <span>ปักหมุดข่าวนี้</span>
      </label>
    </div>
  </form>
</AdminModal>
