<script lang="ts">
  import { onMount } from 'svelte';
  import AdminNav from '$lib/components/AdminNav.svelte';
  import AdminAuthGate from '$lib/components/AdminAuthGate.svelte';
  import AdminModal from '$lib/components/AdminModal.svelte';
  import RichTextEditor from '$lib/components/RichTextEditor.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';
  import ImageUpload from '$lib/components/ImageUpload.svelte';
  import { formatThaiDate } from '$lib/utils/sanitize';
  import { buildGoogleCalendarUrl } from '$lib/utils/calendar';
  import type { NewsArticle } from '$lib/types';
  import { Plus, Pencil, Trash2, Pin, CalendarPlus } from '@lucide/svelte';

  let articles = $state<NewsArticle[]>([]);
  let loading = $state(true);
  let authorized = $state(false);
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

  onMount(async () => {
    const authRes = await fetch('/api/auth');
    if (authRes.ok) {
      authorized = true;
      await loadNews();
    }
    loading = false;
  });

  async function loadNews() {
    const res = await fetch('/api/news?all=1');
    if (res.ok) articles = await res.json();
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

  function openEdit(a: NewsArticle) {
    editingId = a.id;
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

    saving = false;
    if (res.ok) {
      showModal = false;
      await loadNews();
    } else {
      message = 'บันทึกข่าวไม่สำเร็จ กรุณาตรวจสอบข้อมูล';
    }
  }

  async function deleteArticle(id: string) {
    if (!confirm('ยืนยันการลบข่าวนี้?')) return;
    const res = await fetch('/api/news', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (res.ok) await loadNews();
  }
</script>

<svelte:head>
  <title>จัดการข่าวสาร — CS KMITL Admin</title>
</svelte:head>

<div class="min-h-screen bg-[var(--bg)] text-[var(--text)]">
  <AdminNav loggedIn={authorized} />

  <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    {#if loading}
      <Skeleton count={5} variant="list" />
    {:else if !authorized}
      <AdminAuthGate />
    {:else}
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-xl font-semibold text-[var(--text)]">จัดการข่าวสารและประชาสัมพันธ์</h1>
          <p class="text-xs text-[var(--text-muted)]">เพิ่ม แก้ไข และเผยแพร่ข่าวสารด้วย WYSIWYG Editor</p>
        </div>
        <button
          type="button"
          onclick={openNew}
          class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
        >
          <Plus size={15} /> เพิ่มข่าวใหม่
        </button>
      </div>

      {#if articles.length === 0}
        <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-xs text-[var(--text-muted)]">
          ยังไม่มีข่าวสารในระบบ
        </div>
      {:else}
        <div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table class="w-full text-left text-xs">
            <thead class="border-b border-[var(--border)] bg-[var(--raised)] text-[var(--text-muted)]">
              <tr>
                <th class="px-4 py-3 font-medium">หัวข้อข่าว</th>
                <th class="hidden px-4 py-3 font-medium sm:table-cell">หมวดหมู่</th>
                <th class="hidden px-4 py-3 font-medium md:table-cell">วันที่เผยแพร่</th>
                <th class="px-4 py-3 font-medium">สถานะ</th>
                <th class="px-4 py-3 text-right font-medium">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              {#each articles as item (item.id)}
                <tr class="hover:bg-[var(--raised)]/50">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2 font-medium text-[var(--text)]">
                      {#if item.is_pinned}<Pin size={12} class="text-[var(--accent)]" />{/if}
                      <span class="line-clamp-1">{item.title}</span>
                    </div>
                  </td>
                  <td class="hidden px-4 py-3 text-[var(--text-secondary)] sm:table-cell">
                    {item.category || '-'}
                  </td>
                  <td class="hidden px-4 py-3 text-[var(--text-muted)] md:table-cell">
                    {formatThaiDate(item.published_at)}
                  </td>
                  <td class="px-4 py-3">
                    <span
                      class="rounded px-2 py-0.5 font-medium {item.is_published
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'bg-[var(--raised)] text-[var(--text-muted)]'}"
                    >
                      {item.is_published ? 'เผยแพร่' : 'ฉบับร่าง'}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-right">
                    <div class="inline-flex gap-1.5">
                      {#if item.category === 'กิจกรรม' && item.event_start}
                        <a
                          href={buildGoogleCalendarUrl({
                            title: item.title,
                            start: item.event_start,
                            end: item.event_end,
                            location: item.event_location,
                            details: item.summary
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="rounded-md border border-[var(--border)] p-1.5 text-[var(--accent-ink)] hover:bg-[var(--raised)]"
                          title="เพิ่มลง Google Calendar"
                        >
                          <CalendarPlus size={13} />
                        </a>
                      {/if}
                      <button
                        type="button"
                        onclick={() => openEdit(item)}
                        class="rounded-md border border-[var(--border)] p-1.5 hover:bg-[var(--raised)]"
                        title="แก้ไข"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onclick={() => deleteArticle(item.id)}
                        class="rounded-md border border-[var(--border)] p-1.5 text-[var(--negative)] hover:bg-[var(--raised)]"
                        title="ลบ"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
    {/if}
  </main>
</div>

<AdminModal bind:open={showModal} title={editingId ? 'แก้ไขข่าวสาร' : 'เพิ่มข่าวสารใหม่'} size="xl" formId="newsForm" {saving}>
  <form id="newsForm" onsubmit={saveArticle} class="space-y-4">
        {#if message}
          <p class="rounded-lg bg-red-500/10 p-2.5 text-xs text-[var(--negative)]">{message}</p>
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
