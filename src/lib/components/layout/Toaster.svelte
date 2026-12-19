<script lang="ts">
  import { fly } from 'svelte/transition';
  import { toasts, dismissToast, type ToastType } from '#lib/toast';
  import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from '@lucide/svelte';

  const iconClass: Record<ToastType, string> = {
    success: 'text-success',
    error: 'text-destructive',
    warning: 'text-warning',
    info: 'text-info'
  };

  const borderClass: Record<ToastType, string> = {
    success: 'border-border',
    error: 'border-destructive/30',
    warning: 'border-warning/30',
    info: 'border-info/30'
  };
</script>

{#if $toasts.length > 0}
  <div
    aria-live="polite"
    aria-label="การแจ้งเตือน"
    class="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
  >
    {#each $toasts as item (item.id)}
      <div
        role="status"
        transition:fly={{ y: 12, duration: 180 }}
        class="pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-card px-4 py-3 text-foreground shadow-lg {borderClass[item.type]}"
      >
        <span class="mt-0.5 shrink-0 {iconClass[item.type]}">
          {#if item.type === 'success'}
            <CheckCircle2 size={16} />
          {:else if item.type === 'error'}
            <AlertCircle size={16} />
          {:else if item.type === 'warning'}
            <AlertTriangle size={16} />
          {:else}
            <Info size={16} />
          {/if}
        </span>

        <p class="flex-1 text-xs font-medium leading-relaxed text-foreground">
          {item.message}
        </p>

        <button
          type="button"
          onclick={() => dismissToast(item.id)}
          aria-label="ปิดการแจ้งเตือน"
          class="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X size={14} />
        </button>
      </div>
    {/each}
  </div>
{/if}
