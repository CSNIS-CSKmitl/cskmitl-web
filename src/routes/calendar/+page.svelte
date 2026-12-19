<script lang="ts">
  import { buildGoogleCalendarUrl } from '#lib/utils/calendar';
  import { formatThaiDate } from '#lib/utils/sanitize';
  import { CalendarDays, MapPin, CalendarPlus, ArrowUpRight, Calendar } from '@lucide/svelte';

  let { data } = $props();
  let settings = $derived(data.settings);
</script>

<svelte:head>
  <title>ปฏิทินกิจกรรม — {settings?.site_name || 'CS KMITL'}</title>
</svelte:head>

<main class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
  <div class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div>
      <p class="font-mono text-xs text-[var(--accent-ink)]">DEPARTMENT CALENDAR</p>
      <h1 class="mt-1 flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
        <CalendarDays size={26} class="text-[var(--accent)]" />
        <span>ปฏิทินกิจกรรมภาควิชา</span>
      </h1>
      <p class="mt-1 text-sm text-[var(--text-secondary)]">
        ติดตามกำหนดการกิจกรรม สัมมนา และวันสำคัญของภาควิชาวิทยาการคอมพิวเตอร์
      </p>
    </div>

    {#if settings?.calendar_embed_url}
      <a
        href={settings.calendar_embed_url}
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
      >
        <span>เปิดใน Google Calendar</span>
        <ArrowUpRight size={14} />
      </a>
    {/if}
  </div>

  <!-- Embedded Google Calendar -->
  <section class="mb-12">
    {#if settings?.calendar_embed_url}
      <div class="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-sm">
        <iframe
          src={settings.calendar_embed_url}
          title="ปฏิทินกิจกรรมภาควิชา CS KMITL"
          class="h-[520px] w-full rounded-xl border-0 sm:h-[640px]"
          loading="lazy"
        ></iframe>
      </div>
    {:else}
      <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
        <CalendarDays size={30} class="mx-auto mb-3 text-[var(--text-muted)]" />
        <p class="text-sm font-medium text-[var(--text)]">ยังไม่ได้ตั้งค่าลิงก์ Google Calendar</p>
        <p class="mt-1 text-xs text-[var(--text-muted)]">
          ผู้ดูแลระบบสามารถใส่ลิงก์ Embed Google Calendar ได้ที่ /admin/settings
        </p>
      </div>
    {/if}
  </section>

  <!-- Upcoming Events List from News (category = กิจกรรม) -->
  <section>
    <div class="mb-5">
      <p class="font-mono text-xs text-[var(--accent-ink)]">UPCOMING ACTIVITIES</p>
      <h2 class="mt-1 text-xl font-semibold text-[var(--text)]">กิจกรรมจากข่าวประชาสัมพันธ์</h2>
    </div>

    {#if data.events.length === 0}
      <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-xs text-[var(--text-muted)]">
        ยังไม่มีรายการกิจกรรมในขณะนี้
      </div>
    {:else}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.events as ev (ev.id)}
          <div class="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div>
              <a
                href={`/news/${encodeURIComponent(ev.slug.includes('/') ? ev.id : ev.slug)}`}
                class="text-base font-semibold text-[var(--text)] hover:text-[var(--accent)]"
              >
                {ev.title}
              </a>
              {#if ev.summary}
                <p class="mt-1.5 line-clamp-2 text-xs text-[var(--text-secondary)]">{ev.summary}</p>
              {/if}
              <div class="mt-3 space-y-1 text-xs text-[var(--text-muted)]">
                <p class="flex items-center gap-1.5">
                  <Calendar size={13} class="text-[var(--accent)]" />
                  <span>
                    {ev.event_start
                      ? new Date(ev.event_start).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })
                      : formatThaiDate(ev.published_at)}
                  </span>
                </p>
                {#if ev.event_location}
                  <p class="flex items-center gap-1.5">
                    <MapPin size={13} class="text-[var(--accent)]" />
                    <span>{ev.event_location}</span>
                  </p>
                {/if}
              </div>
            </div>

            {#if ev.event_start}
              <div class="mt-4 border-t border-[var(--border)] pt-3">
                <a
                  href={buildGoogleCalendarUrl({
                    title: ev.title,
                    start: ev.event_start,
                    end: ev.event_end,
                    location: ev.event_location,
                    details: ev.summary
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-white hover:opacity-90"
                >
                  <CalendarPlus size={14} />
                  <span>เพิ่มลง Google Calendar</span>
                </a>
              </div>
            {/if}
          </div>
        {/each}
      </div>
    {/if}
  </section>
</main>
