<script lang="ts">
  import HeroSlider from '$lib/components/HeroSlider.svelte';
  import KeycapBanner from '$lib/components/KeycapBanner.svelte';
  import AnnouncementPopup from '$lib/components/AnnouncementPopup.svelte';
  import ServiceCard from '$lib/components/ServiceCard.svelte';
  import NewsCard from '$lib/components/NewsCard.svelte';
  import { stripHtml, formatThaiDate } from '$lib/utils/sanitize';
  import { buildGoogleCalendarUrl } from '$lib/utils/calendar';
  import {
    ArrowRight,
    Newspaper,
    Layers,
    Users,
    CalendarDays,
    Calendar,
    MapPin,
    CalendarPlus,
    ArrowUpRight
  } from '@lucide/svelte';

  let { data } = $props();
  let settings = $derived(data.settings);

  function daysUntilLabel(iso: string): string {
    const target = new Date(iso);
    if (Number.isNaN(target.getTime())) return '';
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
    const diffDays = Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'วันนี้';
    if (diffDays === 1) return 'พรุ่งนี้';
    if (diffDays > 1) return `อีก ${diffDays} วัน`;
    return 'กำลังจัด';
  }
</script>

<svelte:head>
  <title>{settings?.site_name || 'CS KMITL'} — {settings?.site_subtitle || 'ภาควิชาวิทยาการคอมพิวเตอร์ สจล.'}</title>
  <meta
    name="description"
    content={settings?.about_vision || settings?.footer_note || 'เว็บไซต์หลักภาควิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง'}
  />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={`${settings?.site_name || 'CS KMITL'} — ${settings?.site_subtitle || 'ภาควิชาวิทยาการคอมพิวเตอร์ สจล.'}`} />
  <meta
    property="og:description"
    content={settings?.about_vision || settings?.footer_note || 'เว็บไซต์หลักภาควิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง'}
  />
  <meta property="og:image" content="/logocs.png" />
</svelte:head>

<AnnouncementPopup popup={data.popup} />

<main>
  <!-- Hero Slider -->
  <HeroSlider slides={data.slides} badge={settings?.hero_badge || ''} />

  <!-- Interactive Keycap Statement -->
  <KeycapBanner />

  <!-- Latest News & Calendar Coming Soon -->
  <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6">
    <div class="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p class="font-mono text-xs font-medium text-[var(--accent-ink)]">NEWS &amp; ANNOUNCEMENTS</p>
        <h2 class="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
          ข่าวสารและประชาสัมพันธ์
        </h2>
      </div>
      <a
        href="/news"
        class="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-ink)] hover:underline"
      >
        <span>ดูข่าวทั้งหมด</span>
        <ArrowRight size={15} />
      </a>
    </div>

    <div class="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <!-- News Grid -->
      <div>
        {#if data.news.length === 0}
          <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
            <Newspaper size={28} class="mx-auto mb-3 text-[var(--text-muted)]" />
            <p class="text-sm font-medium text-[var(--text)]">ยังไม่มีข่าวสารในระบบ</p>
            <p class="mt-1 text-xs text-[var(--text-muted)]">
              ผู้ดูแลระบบสามารถเพิ่มข่าวสารและประกาศได้ผ่านหน้า Admin
            </p>
          </div>
        {:else}
          <div class="grid gap-6 sm:grid-cols-2">
            {#each data.news as item (item.id)}
              <NewsCard article={item} headingLevel="h3" />
            {/each}
          </div>
        {/if}
      </div>

      <!-- Calendar Coming Soon / Upcoming Events Panel -->
      <aside class="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div class="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div>
            <p class="font-mono text-[10px] font-medium text-[var(--accent-ink)]">CALENDAR · COMING SOON</p>
            <h3 class="mt-0.5 flex items-center gap-1.5 text-base font-semibold text-[var(--text)]">
              <CalendarDays size={17} class="text-[var(--accent)]" />
              <span>กิจกรรมที่กำลังจะมาถึง</span>
            </h3>
          </div>
          <a
            href="/calendar"
            class="text-xs font-medium text-[var(--accent-ink)] hover:underline"
          >
            ปฏิทิน &rarr;
          </a>
        </div>

        {#if data.upcomingEvents.length === 0}
          <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-6 text-center">
            <CalendarDays size={22} class="mx-auto mb-2 text-[var(--text-muted)]" />
            <p class="text-xs font-medium text-[var(--text)]">Coming Soon</p>
            <p class="mt-1 text-[11px] text-[var(--text-muted)]">
              ยังไม่มีกำหนดการกิจกรรมเร็ว ๆ นี้
            </p>
          </div>
        {:else}
          <div class="space-y-3">
            {#each data.upcomingEvents as ev (ev.id)}
              {@const dayLabel = daysUntilLabel(ev.start)}
              <div class="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
                <div class="flex items-start justify-between gap-2">
                  {#if ev.url}
                    <a
                      href={ev.url}
                      class="line-clamp-2 text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {ev.title}
                    </a>
                  {:else}
                    <p class="line-clamp-2 text-sm font-semibold text-[var(--text)]">
                      {ev.title}
                    </p>
                  {/if}
                  {#if dayLabel}
                    <span class="shrink-0 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-ink)]">
                      {dayLabel}
                    </span>
                  {/if}
                </div>
                <div class="mt-2 space-y-1 text-[11px] text-[var(--text-muted)]">
                  <p class="flex items-center gap-1.5">
                    <Calendar size={12} class="shrink-0 text-[var(--accent)]" />
                    <span>
                      {new Date(ev.start).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </p>
                  {#if ev.location}
                    <p class="flex items-center gap-1.5 truncate">
                      <MapPin size={12} class="shrink-0 text-[var(--accent)]" />
                      <span class="truncate">{ev.location}</span>
                    </p>
                  {/if}
                </div>
                <a
                  href={buildGoogleCalendarUrl({
                    title: ev.title,
                    start: ev.start,
                    end: ev.end,
                    location: ev.location,
                    details: ev.description
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-ink)] hover:underline"
                >
                  <CalendarPlus size={12} />
                  <span>เพิ่มลง Google Calendar</span>
                </a>
              </div>
            {/each}
          </div>
        {/if}

        <a
          href="/calendar"
          class="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          <CalendarDays size={14} />
          <span>ดูปฏิทินกิจกรรมทั้งหมด</span>
        </a>
      </aside>
    </div>
  </section>

  <!-- Services Portal & Passion Group Quick Access -->
  <section class="border-y border-[var(--border)] bg-[var(--surface)] py-14">
    <div class="mx-auto max-w-7xl px-4 sm:px-6">
      <div class="grid gap-10 lg:grid-cols-2">
        <!-- Services Portal -->
        <div class="space-y-5">
          <div class="flex items-end justify-between gap-4">
            <div>
              <p class="font-mono text-xs text-[var(--accent-ink)]">SERVICES PORTAL</p>
              <h2 class="mt-1 text-xl font-semibold text-[var(--text)]">
                ระบบบริการภาควิชา
              </h2>
            </div>
            <a
              href="/services"
              class="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ink)] hover:underline"
            >
              <span>ทั้งหมด ({data.servicesCount})</span>
              <ArrowRight size={14} />
            </a>
          </div>

          {#if data.featuredServices.length === 0}
            <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-8 text-center text-xs text-[var(--text-muted)]">
              <Layers size={20} class="mx-auto mb-2" />
              ยังไม่มีบริการในระบบ
            </div>
          {:else}
            <div class="grid gap-3 sm:grid-cols-2">
              {#each data.featuredServices as service (service.id)}
                <ServiceCard {service} />
              {/each}
            </div>
          {/if}
        </div>

        <!-- Passion Groups -->
        <div class="space-y-5">
          <div class="flex items-end justify-between gap-4">
            <div>
              <p class="font-mono text-xs text-[var(--accent-ink)]">PASSION GROUPS</p>
              <h2 class="mt-1 text-xl font-semibold text-[var(--text)]">
                กลุ่มความสนใจและชมรม
              </h2>
            </div>
            <a
              href="/passion-group"
              class="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ink)] hover:underline"
            >
              <span>ทั้งหมด ({data.passionGroupsCount})</span>
              <ArrowRight size={14} />
            </a>
          </div>

          {#if data.featuredGroups.length === 0}
            <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-8 text-center text-xs text-[var(--text-muted)]">
              <Users size={20} class="mx-auto mb-2" />
              ยังไม่มีข้อมูลกลุ่มความสนใจ
            </div>
          {:else}
            <div class="grid gap-3 sm:grid-cols-2">
              {#each data.featuredGroups as group (group.id)}
                <div class="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div>
                    <h3 class="text-sm font-semibold text-[var(--text)]">
                      {group.name || group.title}
                    </h3>
                    {#if group.owner_name}
                      <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        ผู้ดูแล: {group.owner_name}
                      </p>
                    {/if}
                    <p class="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {stripHtml(group.description || group.detail)}
                    </p>
                  </div>
                  {#if group.link || group.url}
                    <a
                      href={group.link || group.url}
                      target="_blank"
                      rel="noreferrer"
                      class="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ink)] hover:underline"
                    >
                      <span>เข้ากลุ่ม</span>
                      <ArrowUpRight size={13} />
                    </a>
                  {/if}
                </div>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    </div>
  </section>
</main>
