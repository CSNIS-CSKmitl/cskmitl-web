<script lang="ts">
  import { onMount } from 'svelte';
  import AdminNav from '$lib/components/AdminNav.svelte';
  import RichTextEditor from '$lib/components/RichTextEditor.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';
  import ImageUpload from '$lib/components/ImageUpload.svelte';
  import { formatThaiDate } from '$lib/utils/sanitize';
  import type { NewsArticle } from '$lib/types';
  import { Plus, Pencil, Trash2, X, Loader2, Pin } from '@lucide/svelte';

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

  function openNew() {
    editingId = null;
    title = '';
    slug = '';
    category = 'ข่าวทั่วไป';
    summary = '';
    content = '';
    publishedAt = new Date().toISOString().slice(0, 10);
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
      <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
        <p class="text-sm text-[var(--text-secondary)]">กรุณาเข้าสู่ระบบ Admin ก่อนจัดการข้อมูล</p>
        <a
          href="/admin"
          class="mt-4 inline-flex rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white"
        >
          ไปหน้าเข้าสู่ระบบ Admin
        </a>
      </div>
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

{#if showModal}
  <div class="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
    <div class="animate-modal-in flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl sm:rounded-2xl">
      <div class="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-5 py-4">
        <h2 class="text-base font-semibold">{editingId ? 'แก้ไขข่าวสาร' : 'เพิ่มข่าวสารใหม่'}</h2>
        <button type="button" onclick={() => (showModal = false)} class="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--raised)]">
          <X size={18} />
        </button>
      </div>

      <form id="newsForm" onsubmit={saveArticle} class="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-xs">
        {#if message}
          <p class="rounded-lg bg-red-500/10 p-2.5 text-xs text-[var(--negative)]">{message}</p>
        {/if}
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1 block font-medium">หัวข้อข่าว *</label>
            <input
              type="text"
              bind:value={title}
              required
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
          <div>
            <label class="mb-1 block font-medium">ชื่อลิงก์ข่าว (Slug — เว้นว่างเพื่อสร้างอัตโนมัติ)</label>
            <input
              type="text"
              bind:value={slug}
              placeholder="my-news-slug"
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1 block font-medium">หมวดหมู่</label>
            <select
              bind:value={category}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            >
              {#each categories as cat}
                <option value={cat}>{cat}</option>
              {/each}
            </select>
          </div>
          <div>
            <label class="mb-1 block font-medium">วันที่เผยแพร่</label>
            <input
              type="date"
              bind:value={publishedAt}
              class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3"
            />
          </div>
        </div>

        <div>
          <label class="mb-1.5 block font-medium">ภาพหน้าปก</label>
          <ImageUpload bind:file={coverFile} currentUrl={currentCoverUrl} label="เลือกรูปภาพหน้าปกข่าว" />
        </div>

        <div>
          <label class="mb-1 block font-medium">สรุปย่อ</label>
          <textarea
            bind:value={summary}
            rows="2"
            class="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3"
          ></textarea>
        </div>

        <div>
          <label class="mb-1 block font-medium">เนื้อหาข่าว (WYSIWYG)</label>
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

      <div class="flex shrink-0 justify-end gap-2 border-t border-[var(--border)] px-5 py-3 text-xs">
        <button
          type="button"
          onclick={() => (showModal = false)}
          class="rounded-lg border border-[var(--border)] px-4 py-2 font-medium"
        >
          ยกเลิก
        </button>
        <button
          type="submit"
          form="newsForm"
          disabled={saving}
          class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {#if saving}<Loader2 size={14} class="animate-spin" />{/if}
          บันทึก
        </button>
      </div>
    </div>
  </div>
{/if}
