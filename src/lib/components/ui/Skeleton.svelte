<script lang="ts">
  let { count = 6, variant = 'card' }: { count?: number; variant?: 'card' | 'list' | 'form' } = $props();
</script>

{#if variant === 'card'}
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="กำลังโหลด">
    {#each Array(count) as _}
      <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div class="flex items-center justify-between gap-3">
          <div class="h-4 w-2/3 animate-pulse rounded bg-[var(--raised)]"></div>
          <div class="h-5 w-14 animate-pulse rounded-md bg-[var(--raised)]"></div>
        </div>
        <div class="mt-3 space-y-2">
          <div class="h-3 w-full animate-pulse rounded bg-[var(--raised)]"></div>
          <div class="h-3 w-4/5 animate-pulse rounded bg-[var(--raised)]"></div>
        </div>
        <div class="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3">
          <div class="h-3 w-20 animate-pulse rounded bg-[var(--raised)]"></div>
          <div class="h-7 w-24 animate-pulse rounded-lg bg-[var(--raised)]"></div>
        </div>
      </div>
    {/each}
  </div>
{:else if variant === 'list'}
  <div class="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4" aria-busy="true" aria-label="กำลังโหลด">
    {#each Array(count) as _}
      <div class="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-3 last:border-b-0 last:pb-0">
        <div class="flex-1 space-y-2">
          <div class="h-4 w-1/2 animate-pulse rounded bg-[var(--raised)]"></div>
          <div class="h-3 w-1/3 animate-pulse rounded bg-[var(--raised)]"></div>
        </div>
        <div class="h-7 w-16 animate-pulse rounded-md bg-[var(--raised)]"></div>
      </div>
    {/each}
  </div>
{:else}
  <div class="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6" aria-busy="true" aria-label="กำลังโหลด">
    {#each Array(count) as _}
      <div class="space-y-2">
        <div class="h-3 w-28 animate-pulse rounded bg-[var(--raised)]"></div>
        <div class="h-9 w-full animate-pulse rounded-lg bg-[var(--raised)]"></div>
      </div>
    {/each}
  </div>
{/if}
