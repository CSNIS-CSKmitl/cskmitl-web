<script lang="ts">
  import { onMount } from 'svelte';
  import { AdminNav, AdminAuthGate, NewsTable, NewsModal } from '$lib/components/admin';
  import { Skeleton } from '$lib/components/ui';
  import { extractErrorMessage } from '$lib/error';
  import { toast } from '$lib/toast';
  import type { NewsArticle } from '$lib/types';
  import { Plus } from '@lucide/svelte';

  let articles = $state<NewsArticle[]>([]);
  let loading = $state(true);
  let authorized = $state(false);
  let message = $state('');
  let modalRef: NewsModal | undefined = $state();

  onMount(async () => {
    try {
      const authRes = await fetch('/api/auth');
      if (authRes.ok) {
        authorized = true;
        await loadNews();
      }
    } catch (err) {
      console.error('[admin/news] auth check failed:', err);
      message = 'ไม่สามารถตรวจสอบสิทธิ์การเข้าใช้งานได้';
    } finally {
      loading = false;
    }
  });

  async function loadNews() {
    message = '';
    try {
      const res = await fetch('/api/news?all=1');
      if (res.ok) {
        articles = await res.json();
      } else {
        const data = await res.json().catch(() => ({}));
        message = extractErrorMessage(data, 'ไม่สามารถโหลดข้อมูลข่าวสารได้');
      }
    } catch (err) {
      console.error('[admin/news] loadNews failed:', err);
      message = 'ไม่สามารถเชื่อมต่อระบบเพื่อโหลดข้อมูลได้';
    }
  }

  async function deleteArticle(id: string) {
    if (!confirm('ยืนยันการลบข่าวนี้?')) return;
    message = '';
    try {
      const res = await fetch('/api/news', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        toast.success('ลบข่าวสารเรียบร้อยแล้ว');
        await loadNews();
      } else {
        const data = await res.json().catch(() => ({}));
        const errMsg = extractErrorMessage(data, 'ลบข่าวไม่สำเร็จ');
        message = errMsg;
        toast.error(errMsg);
      }
    } catch (err) {
      console.error('[admin/news] deleteArticle failed:', err);
      message = 'ไม่สามารถเชื่อมต่อระบบเพื่อลบข่าวได้';
      toast.error(message);
    }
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
          onclick={() => modalRef?.openNew()}
          class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:opacity-90"
        >
          <Plus size={15} /> เพิ่มข่าวใหม่
        </button>
      </div>

      {#if message}
        <p class="mb-4 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">{message}</p>
      {/if}

      <NewsTable
        {articles}
        onEdit={(item) => modalRef?.openEdit(item)}
        onDelete={deleteArticle}
      />
    {/if}
  </main>
</div>

<NewsModal bind:this={modalRef} onSaved={loadNews} />
