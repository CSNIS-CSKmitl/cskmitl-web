<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X, Loader2 } from '@lucide/svelte';

  let {
    open = $bindable(false),
    title,
    size = 'md',
    saving = false,
    formId,
    submitLabel = 'บันทึก',
    children
  }: {
    open: boolean;
    title: string;
    size?: 'md' | 'lg' | 'xl';
    saving?: boolean;
    formId?: string;
    submitLabel?: string;
    children: Snippet;
  } = $props();

  const maxWidthClass = {
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl'
  };
</script>

{#if open}
  <div
    class="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
  >
    <div
      class="animate-modal-in flex max-h-[92dvh] w-full {maxWidthClass[size]} flex-col overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xl sm:rounded-2xl"
    >
      <div class="flex shrink-0 items-center justify-between border-b border-[var(--border)] px-5 py-4">
        <h2 class="text-base font-semibold text-[var(--text)]">{title}</h2>
        <button
          type="button"
          onclick={() => (open = false)}
          aria-label="ปิดหน้าต่าง"
          class="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--raised)]"
        >
          <X size={18} />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-5 py-4 text-xs">
        {@render children()}
      </div>

      {#if formId}
        <div class="flex shrink-0 justify-end gap-2 border-t border-[var(--border)] px-5 py-3 text-xs">
          <button
            type="button"
            onclick={() => (open = false)}
            class="rounded-lg border border-[var(--border)] px-4 py-2 font-medium text-[var(--text-secondary)] hover:bg-[var(--raised)]"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            form={formId}
            disabled={saving}
            class="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 font-medium text-white disabled:opacity-60"
          >
            {#if saving}<Loader2 size={14} class="animate-spin" />{/if}
            {submitLabel}
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}
