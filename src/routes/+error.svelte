<script lang="ts">
  import { page } from '$app/state';
  import { AlertTriangle, Home, ArrowLeft, RefreshCw, Copy, Check } from '@lucide/svelte';

  let status = $derived(page.status || 500);
  let errorCode = $derived(page.error?.code || (status === 404 ? 'NOT_FOUND' : status === 403 ? 'FORBIDDEN' : 'INTERNAL_ERROR'));
  let errorMessage = $derived(
    page.error?.message ||
      (status === 404
        ? 'ไม่พบหน้าที่คุณกำลังค้นหา'
        : status === 403
          ? 'คุณไม่มีสิทธิ์เข้าถึงหน้านี้'
          : 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง')
  );
  let requestId = $derived(page.error?.requestId);

  let titleText = $derived(
    status === 404
      ? 'ไม่พบหน้าที่ต้องการ'
      : status === 403
        ? 'ไม่มีสิทธิ์เข้าถึง'
        : status >= 500
          ? 'ระบบขัดข้องชั่วคราว'
          : 'เกิดข้อผิดพลาด'
  );

  let copied = $state(false);

  async function copyRequestId() {
    if (!requestId || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(requestId);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2000);
    } catch (err) {
      console.warn('[+error] Failed to copy requestId:', err);
    }
  }

  function goBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }

  function retry() {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }
</script>

<svelte:head>
  <title>{status} — {titleText} | CS KMITL</title>
</svelte:head>

<main class="mx-auto flex min-h-[70vh] w-full max-w-2xl items-center justify-center px-4 py-16 sm:px-6">
  <section class="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
    <div class="flex items-start gap-4">
      <div class="grid size-12 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
        <AlertTriangle size={24} strokeWidth={1.75} />
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-md bg-[var(--raised)] px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--negative)]">
            HTTP {status}
          </span>
          <span class="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {errorCode}
          </span>
        </div>

        <h1 class="mt-3 text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
          {titleText}
        </h1>

        <p class="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {errorMessage}
        </p>

        {#if requestId}
          <div class="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs">
            <span class="text-[var(--text-muted)]">Request ID:</span>
            <code class="font-mono text-[11px] text-[var(--text)]">{requestId}</code>
            <button
              type="button"
              onclick={copyRequestId}
              class="ml-auto inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]"
            >
              {#if copied}
                <Check size={12} class="text-[var(--positive)]" />
                <span>คัดลอกแล้ว</span>
              {:else}
                <Copy size={12} />
                <span>คัดลอก</span>
              {/if}
            </button>
          </div>
        {/if}

        <div class="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--border)] pt-5">
          <a
            href="/"
            class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <Home size={14} />
            <span>กลับหน้าแรก</span>
          </a>

          <button
            type="button"
            onclick={goBack}
            class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--raised)] hover:text-[var(--text)]"
          >
            <ArrowLeft size={14} />
            <span>ย้อนกลับ</span>
          </button>

          <button
            type="button"
            onclick={retry}
            class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--raised)] hover:text-[var(--text)]"
          >
            <RefreshCw size={14} />
            <span>ลองใหม่</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</main>
