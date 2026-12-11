<script lang="ts">
  import HeroSlider from '$lib/components/HeroSlider.svelte';
  import AnnouncementPopup from '$lib/components/AnnouncementPopup.svelte';
  import ServiceCard from '$lib/components/ServiceCard.svelte';
  import { formatThaiDate } from '$lib/utils/sanitize';
  import {
    ArrowRight,
    Newspaper,
    Layers,
    Users,
    Building2,
    Pin,
    Calendar,
    ArrowUpRight
  } from '@lucide/svelte';

  let { data } = $props();
  let settings = $derived(data.settings);
</script>

<svelte:head>
  <title>{settings?.site_name || 'CS KMITL'} — ภาควิชาวิทยาการคอมพิวเตอร์ สจล.</title>
</svelte:head>

<AnnouncementPopup popup={data.popup} />

<main>
  <!-- Hero Slider -->
  <HeroSlider slides={data.slides} badge={settings?.hero_badge || ''} />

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
          <a
            href={`/news/${item.slug}`}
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
              <h3 class="line-clamp-2 text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                {item.title}
              </h3>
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
                      {group.description || group.detail || ''}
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

  <!-- Brief About Department -->
  <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6">
    <div class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
      <div class="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div class="max-w-2xl space-y-3">
          <div class="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
            <Building2 size={15} />
            <span>เกี่ยวกับภาควิชา</span>
          </div>
          <h2 class="text-2xl font-semibold text-[var(--text)]">
            {settings?.about_title || settings?.site_name || 'ภาควิชาวิทยาการคอมพิวเตอร์ สจล.'}
          </h2>
          {#if settings?.about_vision}
            <p class="text-sm leading-relaxed text-[var(--text-secondary)]">
              {settings.about_vision}
            </p>
          {:else}
            <p class="text-sm text-[var(--text-muted)]">
              ดูรายละเอียดเกี่ยวกับภาควิชา วิสัยทัศน์ และรายชื่อคณาจารย์และบุคลากร
            </p>
          {/if}
        </div>
        <div class="flex shrink-0 flex-wrap gap-3">
          <a
            href="/about"
            class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>เกี่ยวกับภาค & บุคลากร</span>
            <ArrowRight size={16} />
          </a>
          <a
            href="/contact"
            class="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--raised)]"
          >
            <span>ติดต่อภาควิชา</span>
          </a>
        </div>
      </div>
    </div>
  </section>
</main>
