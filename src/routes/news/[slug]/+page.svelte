<script lang="ts">
  import { formatThaiDate, sanitizeHtml } from '#lib/utils/sanitize';
  import { buildGoogleCalendarUrl } from '#lib/utils/calendar';
  import { ArrowLeft, Calendar, MapPin, CalendarPlus } from '@lucide/svelte';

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
        <img src={article.cover_url} alt={article.title} loading="lazy" decoding="async" class="h-full w-full object-cover" />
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

      {#if article.category === 'กิจกรรม' && article.event_start}
        <div class="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:flex-row sm:items-center">
          <div class="space-y-1 text-xs">
            <p class="font-semibold text-[var(--accent-ink)]">กำหนดการกิจกรรม</p>
            <p class="flex items-center gap-1.5 text-[var(--text)]">
              <Calendar size={14} class="text-[var(--accent)]" />
              <span>
                {new Date(article.event_start).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
                {#if article.event_end}
                  – {new Date(article.event_end).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
                {/if}
              </span>
            </p>
            {#if article.event_location}
              <p class="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <MapPin size={14} class="text-[var(--accent)]" />
                <span>{article.event_location}</span>
              </p>
            {/if}
          </div>
          <a
            href={buildGoogleCalendarUrl({
              title: article.title,
              start: article.event_start,
              end: article.event_end,
              location: article.event_location,
              details: article.summary
            })}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <CalendarPlus size={15} />
            <span>เพิ่มลง Google Calendar</span>
          </a>
        </div>
      {/if}

      <hr class="my-6 border-[var(--border)]" />

      <div class="prose-cs">
        {@html safeContent}
      </div>
    </div>
  </article>
</main>
