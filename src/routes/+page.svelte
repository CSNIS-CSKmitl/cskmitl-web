<script lang="ts">
  import HeroSlider from '$lib/components/HeroSlider.svelte';
  import KeycapBanner from '$lib/components/KeycapBanner.svelte';
  import AnnouncementPopup from '$lib/components/AnnouncementPopup.svelte';
  import ServiceCard from '$lib/components/ServiceCard.svelte';
  import NewsCard from '$lib/components/NewsCard.svelte';
  import { stripHtml } from '$lib/utils/sanitize';
  import {
    ArrowRight,
    Newspaper,
    Layers,
    Users,
    CalendarDays,
    ArrowUpRight
  } from '@lucide/svelte';

  let { data } = $props();
  let settings = $derived(data.settings);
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

  <!-- Latest News & Announcements -->
  <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6">
    <div class="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p class="font-mono text-xs font-medium text-[var(--accent-ink)]">NEWS & ANNOUNCEMENTS</p>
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

    {#if data.news.length === 0}
      <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
        <Newspaper size={28} class="mx-auto mb-3 text-[var(--text-muted)]" />
        <p class="text-sm font-medium text-[var(--text)]">ยังไม่มีข่าวสารในระบบ</p>
        <p class="mt-1 text-xs text-[var(--text-muted)]">
          ผู้ดูแลระบบสามารถเพิ่มข่าวสารและประกาศได้ผ่านหน้า Admin
        </p>
      </div>
    {:else}
      <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.news as item (item.id)}
          <NewsCard article={item} headingLevel="h3" />
        {/each}
      </div>
    {/if}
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

  <!-- Department Google Calendar -->
  {#if settings?.calendar_embed_url}
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div class="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p class="font-mono text-xs text-[var(--accent-ink)]">DEPARTMENT CALENDAR</p>
          <h2 class="mt-1 flex items-center gap-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
            <CalendarDays size={22} class="text-[var(--accent)]" />
            <span>ปฏิทินกิจกรรมภาควิชา</span>
          </h2>
        </div>
        <a
          href={settings.calendar_embed_url}
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-ink)] hover:underline"
        >
          <span>เปิดใน Google Calendar</span>
          <ArrowUpRight size={14} />
        </a>
      </div>

      <div class="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-sm">
        <iframe
          src={settings.calendar_embed_url}
          title="ปฏิทินกิจกรรมภาควิชา CS KMITL"
          class="h-[480px] w-full rounded-xl border-0 sm:h-[560px]"
          loading="lazy"
        ></iframe>
      </div>
    </section>
  {/if}
</main>
