<script lang="ts">
  import { onMount } from 'svelte';
  import type { AnnouncementPopup } from '#lib/types';
  import { X, Clock, ArrowUpRight } from '@lucide/svelte';

  let { popup }: { popup: AnnouncementPopup | null } = $props();

  let visible = $state(false);
  let remaining = $state<{ days: number; hours: number; minutes: number; seconds: number; expired: boolean } | null>(null);

  function computeRemaining(targetIso: string) {
    const target = new Date(targetIso).getTime();
    if (Number.isNaN(target)) return null;
    const diff = target - Date.now();
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds, expired: false };
  }

  onMount(() => {
    if (!popup) return;
    const key = `popup_dismissed_${popup.id}`;
    if (sessionStorage.getItem(key)) return;
    visible = true;

    if (!popup.countdown_target) return;
    remaining = computeRemaining(popup.countdown_target);
    const timer = setInterval(() => {
      if (popup?.countdown_target) {
        remaining = computeRemaining(popup.countdown_target);
      }
    }, 1000);
    return () => clearInterval(timer);
  });

  function close() {
    if (popup) {
      sessionStorage.setItem(`popup_dismissed_${popup.id}`, '1');
    }
    visible = false;
  }

  function pad(n: number) {
    return String(n).padStart(2, '0');
  }
</script>

{#if visible && popup}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    onclick={(e) => {
      if (e.target === e.currentTarget) close();
    }}
    class="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
    role="dialog"
    tabindex="-1"
    aria-modal="true"
    aria-label={popup.title}
  >
    <div class="animate-modal-in relative flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
      <button
        type="button"
        onclick={close}
        aria-label="ปิดประกาศ"
        class="absolute right-3 top-3 z-20 inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/80"
      >
        <X size={16} />
      </button>

      <div class="flex-1 overflow-y-auto">
        {#if popup.image_url}
          <div class="w-full overflow-hidden bg-[var(--raised)]">
            <img src={popup.image_url} alt={popup.title} loading="lazy" decoding="async" class="max-h-60 w-full object-cover" />
          </div>
        {/if}

        <div class="space-y-4 p-5 sm:p-6">
          <div>
            <h2 class="pr-6 text-lg font-bold leading-snug text-[var(--text)] sm:text-xl">{popup.title}</h2>
            {#if popup.subtitle}
              <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                {popup.subtitle}
              </p>
            {/if}
          </div>

          {#if remaining}
            <div class="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
              {#if popup.countdown_label}
                <p class="mb-2.5 flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--accent-ink)]">
                  <Clock size={13} />
                  <span>{popup.countdown_label}</span>
                </p>
              {/if}

              {#if remaining.expired}
                <p class="text-center text-sm font-semibold text-[var(--negative)]">หมดเขตแล้ว</p>
              {:else}
                <div class="grid grid-cols-4 gap-2 text-center tabular-nums">
                  <div class="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div class="text-xl font-bold text-[var(--accent)] sm:text-2xl">{pad(remaining.days)}</div>
                    <div class="text-[11px] text-[var(--text-muted)]">วัน</div>
                  </div>
                  <div class="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div class="text-xl font-bold text-[var(--accent)] sm:text-2xl">{pad(remaining.hours)}</div>
                    <div class="text-[11px] text-[var(--text-muted)]">ชั่วโมง</div>
                  </div>
                  <div class="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div class="text-xl font-bold text-[var(--accent)] sm:text-2xl">{pad(remaining.minutes)}</div>
                    <div class="text-[11px] text-[var(--text-muted)]">นาที</div>
                  </div>
                  <div class="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2.5">
                    <div class="text-xl font-bold text-[var(--accent)] sm:text-2xl">{pad(remaining.seconds)}</div>
                    <div class="text-[11px] text-[var(--text-muted)]">วินาที</div>
                  </div>
                </div>
              {/if}
            </div>
          {/if}
        </div>
      </div>

      <div class="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-3.5">
        <button
          type="button"
          onclick={close}
          class="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--raised)]"
        >
          ปิดหน้าต่าง
        </button>
        {#if popup.cta_text && popup.cta_url}
          <a
            href={popup.cta_url}
            onclick={close}
            class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <span>{popup.cta_text}</span>
            <ArrowUpRight size={14} />
          </a>
        {/if}
      </div>
    </div>
  </div>
{/if}
