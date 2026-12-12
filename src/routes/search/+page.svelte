<script lang="ts">
  import ServiceCard from '$lib/components/ServiceCard.svelte';
  import { formatThaiDate } from '$lib/utils/sanitize';
  import { Search, Newspaper, Layers, Users, UserRound, ArrowUpRight } from '@lucide/svelte';
  import { goto } from '$app/navigation';

  let { data } = $props();
  let query = $state(data.q || '');

  function submitSearch(e: SubmitEvent) {
    e.preventDefault();
    goto(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  let totalResults = $derived(
    data.news.length + data.services.length + data.staff.length + data.passionGroups.length
  );
</script>

<svelte:head>
  <title>{data.q ? `ค้นหา "${data.q}"` : 'ค้นหา'} — CS KMITL</title>
</svelte:head>

<main class="mx-auto max-w-6xl px-4 py-10 sm:px-6">
  <div class="mb-8">
    <p class="font-mono text-xs text-[var(--accent-ink)]">GLOBAL SEARCH</p>
    <h1 class="mt-1 text-2xl font-semibold text-[var(--text)]">ค้นหาข้อมูลในเว็บไซต์</h1>

    <form onsubmit={submitSearch} class="mt-4 flex max-w-xl gap-2">
      <div class="relative flex-1">
        <Search
          size={16}
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
        />
        <input
          type="search"
          bind:value={query}
          placeholder="พิมพ์คำค้นหา (ข่าวสาร, บริการ, บุคลากร, Passion Group)..."
          class="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>
      <button
        type="submit"
        class="h-10 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        ค้นหา
      </button>
    </form>

    {#if data.q}
      <p class="mt-3 text-xs text-[var(--text-muted)]">
        พบทั้งหมด {totalResults} รายการ สำหรับ "{data.q}"
      </p>
    {/if}
  </div>

  {#if data.q && totalResults === 0}
    <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-muted)]">
      ไม่พบข้อมูลที่ตรงกับ "{data.q}"
    </div>
  {:else if data.q}
    <div class="space-y-10">
      {#if data.news.length > 0}
        <section class="space-y-4">
          <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <Newspaper size={17} class="text-[var(--accent)]" />
            ข่าวสารและประชาสัมพันธ์ ({data.news.length})
          </h2>
          <div class="grid gap-4 sm:grid-cols-2">
            {#each data.news as item (item.id)}
              {@const isExt = item.slug.startsWith('http://') || item.slug.startsWith('https://')}
              <a
                href={isExt ? item.slug : `/news/${encodeURIComponent(item.slug)}`}
                target={isExt ? '_blank' : undefined}
                rel={isExt ? 'noopener noreferrer' : undefined}
                class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/40"
              >
                <div class="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  {#if item.category}
                    <span class="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--accent-ink)]">
                      {item.category}
                    </span>
                  {/if}
                  <span>{formatThaiDate(item.published_at)}</span>
                </div>
                <h3 class="mt-2 text-sm font-semibold text-[var(--text)]">{item.title}</h3>
                {#if item.summary}
                  <p class="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                {/if}
              </a>
            {/each}
          </div>
        </section>
      {/if}

      {#if data.services.length > 0}
        <section class="space-y-4">
          <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <Layers size={17} class="text-[var(--accent)]" />
            Services Portal ({data.services.length})
          </h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {#each data.services as service (service.id)}
              <ServiceCard {service} />
            {/each}
          </div>
        </section>
      {/if}

      {#if data.staff.length > 0}
        <section class="space-y-4">
          <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <UserRound size={17} class="text-[var(--accent)]" />
            บุคลากร ({data.staff.length})
          </h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {#each data.staff as person (person.id)}
              <a
                href="/about"
                class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/40"
              >
                <p class="text-sm font-semibold text-[var(--text)]">{person.name}</p>
                {#if person.position}
                  <p class="mt-0.5 text-xs text-[var(--text-secondary)]">{person.position}</p>
                {/if}
              </a>
            {/each}
          </div>
        </section>
      {/if}

      {#if data.passionGroups.length > 0}
        <section class="space-y-4">
          <h2 class="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <Users size={17} class="text-[var(--accent)]" />
            Passion Groups ({data.passionGroups.length})
          </h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {#each data.passionGroups as group (group.id)}
              <div class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <p class="text-sm font-semibold text-[var(--text)]">{group.name || group.title}</p>
                <p class="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {group.description || group.detail || ''}
                </p>
                {#if group.link || group.url}
                  <a
                    href={group.link || group.url}
                    target="_blank"
                    rel="noreferrer"
                    class="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ink)] hover:underline"
                  >
                    <span>เข้ากลุ่ม</span>
                    <ArrowUpRight size={12} />
                  </a>
                {/if}
              </div>
            {/each}
          </div>
        </section>
      {/if}
    </div>
  {/if}
</main>
