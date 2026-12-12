<script lang="ts">
  import type { NewsArticle } from '$lib/types';
  import { formatThaiDate } from '$lib/utils/sanitize';
  import { Newspaper, Pin, Calendar } from '@lucide/svelte';

  let {
    article,
    headingLevel = 'h3'
  }: {
    article: NewsArticle;
    headingLevel?: 'h2' | 'h3';
  } = $props();

  let href = $derived(
    `/news/${encodeURIComponent(article.slug.includes('/') ? article.id : article.slug)}`
  );
</script>

<a
  {href}
  class="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md"
>
  <div class="aspect-video w-full overflow-hidden bg-[var(--raised)]">
    {#if article.cover_url}
      <img
        src={article.cover_url}
        alt={article.title}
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
      {#if article.category}
        <span class="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-medium text-[var(--accent-ink)]">
          {article.category}
        </span>
      {/if}
      {#if article.is_pinned}
        <span class="inline-flex items-center gap-1 text-[var(--accent)]">
          <Pin size={12} />
          ปักหมุด
        </span>
      {/if}
    </div>

    <svelte:element
      this={headingLevel}
      class="line-clamp-2 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]"
    >
      {article.title}
    </svelte:element>

    {#if article.summary}
      <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        {article.summary}
      </p>
    {/if}

    <div class="mt-auto flex items-center gap-1.5 pt-4 text-[11px] text-[var(--text-muted)]">
      <Calendar size={12} />
      <span>{formatThaiDate(article.published_at)}</span>
    </div>
  </div>
</a>
