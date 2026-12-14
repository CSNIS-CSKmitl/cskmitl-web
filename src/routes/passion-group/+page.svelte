<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, ArrowUpRight, Users } from '@lucide/svelte';
  import { Skeleton } from '$lib/components/ui';
  import { extractErrorMessage } from '$lib/error';
  import { sanitizeHtml } from '$lib/utils/sanitize';

  let groups = $state<any[]>([]);
  let loading = $state(true);
  let errorMessage = $state('');
  let searchQuery = $state('');

  const excludedGroups = new Set(['7uhcfkj5an632r8', '000000000000006']);

  onMount(async () => {
    try {
      const response = await fetch('/api/passion-group');
      if (response.ok) {
        const data = await response.json();
        groups = data.filter((group: any) => !excludedGroups.has(group.id));
      } else {
        const errData = await response.json().catch(() => ({}));
        errorMessage = extractErrorMessage(errData, 'ไม่สามารถโหลดข้อมูล Passion Group ได้');
      }
    } catch (err) {
      console.error('[passion-group] fetch failed:', err);
      errorMessage = 'ไม่สามารถเชื่อมต่อระบบเพื่อโหลดข้อมูลได้';
    } finally {
      loading = false;
    }
  });

  function renderDescription(raw: string) {
    const decoded = raw.includes('&lt;')
      ? raw.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
      : raw;
    return sanitizeHtml(decoded);
  }

  let filteredGroups = $derived(
    groups.filter((group) => {
      const term = searchQuery.toLowerCase().trim();
      if (!term) return true;
      const name = (group.name || group.title || '').toLowerCase();
      const desc = (group.description || group.detail || '').toLowerCase();
      const owner = (group.owner_name || '').toLowerCase();
      return name.includes(term) || desc.includes(term) || owner.includes(term);
    })
  );
</script>

<svelte:head>
  <title>Passion Groups — ภาควิชาวิทยาการคอมพิวเตอร์ สจล.</title>
</svelte:head>

<main>
  <section class="border-b border-[var(--border)] bg-[var(--surface)] py-10 sm:py-12">
    <div class="mx-auto max-w-7xl px-4 sm:px-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="font-mono text-xs text-[var(--accent-ink)]">ชุมชนและชมรมกิจกรรม</p>
          <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            กลุ่มความสนใจ (Passion Groups)
          </h1>
          <p class="mt-1 max-w-xl text-xs leading-relaxed text-[var(--text-secondary)]">
            พื้นที่รวมกลุ่มความสนใจ แลกเปลี่ยนทักษะ และสร้างสรรค์โปรเจกต์ของชาว CS-KMITL
          </p>
        </div>

        <div class="flex items-center gap-3">
          <span class="font-mono text-xs text-[var(--text-muted)]">
            {groups.length} กลุ่ม
          </span>
        </div>
      </div>

      <div class="mt-6 flex items-center">
        <div class="relative w-full max-w-md">
          <Search class="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            bind:value={searchQuery}
            type="text"
            placeholder="ค้นหากลุ่มความสนใจ หรือผู้ดูแล..."
            class="w-full rounded-lg border border-[var(--border)] bg-[var(--raised)] py-2 pl-10 pr-4 text-xs font-medium text-[var(--text)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
          />
        </div>
        {#if searchQuery}
          <button
            onclick={() => (searchQuery = '')}
            class="ml-3 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)]"
          >
            ล้างคำค้น
          </button>
        {/if}
      </div>
    </div>
  </section>

  <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    {#if loading}
      <Skeleton count={6} variant="card" />
    {:else if errorMessage}
      <div class="rounded-2xl border border-destructive/30 bg-destructive/10 py-10 text-center text-sm text-destructive">
        {errorMessage}
      </div>
    {:else if filteredGroups.length === 0}
      <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] py-14 text-center">
        <div class="mx-auto mb-3 grid size-10 place-items-center rounded-xl bg-[var(--raised)] text-[var(--text-muted)]">
          <Users size={20} />
        </div>
        <h2 class="text-base font-bold text-[var(--text)]">
          {searchQuery ? 'ไม่พบกลุ่มที่ตรงกับคำค้นหา' : 'ยังไม่มีข้อมูล Passion Group'}
        </h2>
        <p class="mt-1 text-xs text-[var(--text-muted)]">
          {searchQuery ? 'ลองค้นหาด้วยคำอื่น' : 'สามารถเพิ่มกลุ่มความสนใจได้จากหน้า Admin'}
        </p>
      </div>
    {:else}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each filteredGroups as group (group.id)}
          <article class="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-150 hover:border-[var(--accent)]/50 hover:shadow-sm">
            <div class="relative aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--raised)]">
              {#if group.image_url}
                <img
                  src={group.image_url}
                  alt={group.name || group.title || 'Passion Group'}
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                />
              {:else}
                <div class="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[var(--raised)] to-[var(--surface)] text-[var(--text-muted)]">
                  <div class="grid size-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-ink)]">
                    <Users size={18} />
                  </div>
                  <span class="font-mono text-[10px] uppercase tracking-wider opacity-70">
                    {(group.name || group.title || 'PG').slice(0, 12)}
                  </span>
                </div>
              {/if}
            </div>

            <div class="flex flex-1 flex-col justify-between p-5">
              <div>
                <h2 class="text-lg font-semibold tracking-tight text-[var(--text)]">
                  {group.name || group.title || 'Passion Group'}
                </h2>

                {#if group.owner_name}
                  <p class="mt-1 font-mono text-xs text-[var(--text-muted)]">
                    ผู้ดูแล: <span class="font-sans text-[var(--text-secondary)]">{group.owner_name}</span>
                  </p>
                {/if}

                <div class="prose prose-sm mt-2.5 line-clamp-3 max-w-none text-sm leading-relaxed text-[var(--text-secondary)] dark:prose-invert">
                  {@html renderDescription(group.description || group.detail || 'กลุ่มความสนใจของชาว CS-KMITL')}
                </div>
              </div>

              <div class="mt-4 border-t border-[var(--border)] pt-3">
                {#if group.link || group.url}
                  <a
                    href={group.link || group.url}
                    target="_blank"
                    rel="noreferrer"
                    class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <span>ดูรายละเอียด / เข้ากลุ่ม</span>
                    <ArrowUpRight size={13} />
                  </a>
                {:else}
                  <div class="flex h-8 items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-[11px] text-[var(--text-muted)]">
                    ยังไม่มีลิงก์กลุ่ม
                  </div>
                {/if}
              </div>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>
</main>
