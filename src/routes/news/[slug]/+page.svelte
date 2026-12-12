<script lang="ts">
  import { formatThaiDate, sanitizeHtml } from '$lib/utils/sanitize';
  import { ArrowLeft, Calendar } from '@lucide/svelte';

  let { data } = $props();
  let article = $derived(data.article);
  let safeContent = $derived(sanitizeHtml(article.content));
</script>

<svelte:head>
  <title>{article.title} — ข่าวสาร CS KMITL</title>
  {#if article.summary}
    <meta name="description" content={article.summary} />
    <meta property="og:description" content={article.summary} />
  {/if}
  <meta property="og:type" content="article" />
  <meta property="og:title" content={article.title} />
  {#if article.cover_url}
    <meta property="og:image" content={article.cover_url} />
  {/if}
</svelte:head>

<main class="mx-auto max-w-4xl px-4 py-10 sm:px-6">
  <a
    href="/news"
    class="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
  >
    <ArrowLeft size={14} />
    <span>กลับหน้าข่าวสารและประชาสัมพันธ์</span>
  </a>

  <article class="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
    {#if article.cover_url}
      <div class="aspect-video w-full overflow-hidden bg-[var(--raised)]">
        <img src={article.cover_url} alt={article.title} class="h-full w-full object-cover" />
      </div>
    {/if}

    <div class="p-6 sm:p-10">
      <div class="mb-4 flex flex-wrap items-center gap-3 text-xs">
        {#if article.category}
          <span class="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent-ink)]">
            {article.category}
          </span>
        {/if}
        <span class="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
          <Calendar size={13} />
          {formatThaiDate(article.published_at)}
        </span>
      </div>

      <h1 class="text-2xl font-bold leading-snug text-[var(--text)] sm:text-3xl">
        {article.title}
      </h1>

      {#if article.summary}
        <p class="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          {article.summary}
        </p>
      {/if}

      <hr class="my-6 border-[var(--border)]" />

      <div class="prose-cs">
        {@html safeContent}
      </div>
    </div>
  </article>
</main>
