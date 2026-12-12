<script lang="ts">
  import { formatThaiDate } from '$lib/utils/sanitize';
  import { Search, Newspaper, Pin, Calendar } from '@lucide/svelte';

  let { data } = $props();

  let query = $state('');
  let selectedCategory = $state('ทั้งหมด');

  let categories = $derived([
    'ทั้งหมด',
    ...Array.from(new Set(data.articles.map((a) => a.category).filter(Boolean)))
  ]);

  let filtered = $derived(
    data.articles.filter((article) => {
      const matchCat = selectedCategory === 'ทั้งหมด' || article.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q);
      return matchCat && matchQuery;
    })
  );
</script>

<svelte:head>
  <title>ข่าวสารและประชาสัมพันธ์ — ภาควิชาวิทยาการคอมพิวเตอร์ สจล.</title>
</svelte:head>

<main class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
  <div class="mb-8">
    <p class="font-mono text-xs text-[var(--accent-ink)]">NEWS & ANNOUNCEMENTS</p>
    <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
      ข่าวสารและประชาสัมพันธ์
    </h1>
    <p class="mt-1 text-sm text-[var(--text-secondary)]">
      ติดตามข่าวสาร กิจกรรม และประกาศสำคัญจากภาควิชาวิทยาการคอมพิวเตอร์
    </p>
  </div>

  <!-- Filter & Search -->
  <div class="mb-8 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative flex-1">
      <Search
        size={16}
        class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
      />
      <input
        type="search"
        bind:value={query}
        placeholder="ค้นหาข่าวสารหรือประกาศ..."
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--raised)] pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
      />
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      {#each categories as cat}
        <button
          type="button"
          onclick={() => (selectedCategory = cat)}
          class="h-9 rounded-lg px-3 text-xs font-medium transition-colors {selectedCategory === cat
            ? 'bg-[var(--accent)] text-white'
            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]'}"
        >
          {cat}
        </button>
      {/each}
    </div>
  </div>

  {#if filtered.length === 0}
    <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-14 text-center">
      <Newspaper size={28} class="mx-auto mb-3 text-[var(--text-muted)]" />
      <p class="text-sm font-medium text-[var(--text)]">ไม่พบข่าวสารที่ตรงกับเงื่อนไข</p>
    </div>
  {:else}
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {#each filtered as item (item.id)}
        {@const isExt = item.slug.startsWith('http://') || item.slug.startsWith('https://')}
        <a
          href={isExt ? item.slug : `/news/${encodeURIComponent(item.slug)}`}
          target={isExt ? '_blank' : undefined}
          rel={isExt ? 'noopener noreferrer' : undefined}
          class="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md"
        >
          <div class="aspect-video w-full overflow-hidden bg-[var(--raised)]">
            {#if item.cover_url}
              <img
                src={item.cover_url}
                alt={item.title}
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            {:else}
              <div class="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                <Newspaper size={28} />
              </div>
            {/if}
          </div>
          <div class="flex flex-1 flex-col p-5">
            <div class="mb-2 flex items-center gap-2 text-xs">
              {#if item.category}
                <span class="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-medium text-[var(--accent-ink)]">
                  {item.category}
                </span>
              {/if}
              {#if item.is_pinned}
                <span class="inline-flex items-center gap-1 text-[var(--accent)]">
                  <Pin size={12} />
                  ปักหมุด
                </span>
              {/if}
            </div>
            <h2 class="line-clamp-2 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
              {item.title}
            </h2>
            {#if item.summary}
              <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.summary}
              </p>
            {/if}
            <div class="mt-auto flex items-center gap-1.5 pt-4 text-[11px] text-[var(--text-muted)]">
              <Calendar size={12} />
              <span>{formatThaiDate(item.published_at)}</span>
            </div>
          </div>
        </a>
      {/each}
    </div>
  {/if}
</main>
