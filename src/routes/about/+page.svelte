<script lang="ts">
  import { sanitizeHtml } from '$lib/utils/sanitize';
  import { Users, Mail, Phone, Building2, UserRound } from '@lucide/svelte';

  let { data } = $props();
  let settings = $derived(data.settings);
  let roleFilter = $state<'all' | 'faculty' | 'staff'>('all');

  let filteredStaff = $derived(
    data.staff.filter((m) => roleFilter === 'all' || m.role_type === roleFilter)
  );
</script>

<svelte:head>
  <title>เกี่ยวกับภาควิชาและบุคลากร — CS KMITL</title>
</svelte:head>

<main class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
  <!-- About Department -->
  <section class="mb-14 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
    <div class="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
      <Building2 size={15} />
      <span>ABOUT DEPARTMENT</span>
    </div>
    <h1 class="mt-2 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
      {settings?.about_title || settings?.site_name || 'เกี่ยวกับภาควิชาวิทยาการคอมพิวเตอร์'}
    </h1>

    {#if settings?.about_description}
      <div class="prose-cs mt-5">
        {@html sanitizeHtml(settings.about_description)}
      </div>
    {:else}
      <p class="mt-4 text-sm text-[var(--text-muted)]">
        ยังไม่ได้ตั้งค่าเนื้อหาเกี่ยวกับภาควิชา (สามารถเพิ่มได้ที่หน้า Admin &rarr; ตั้งค่าเว็บไซต์)
      </p>
    {/if}

    {#if settings?.about_vision || settings?.about_mission}
      <div class="mt-8 grid gap-6 border-t border-[var(--border)] pt-8 md:grid-cols-2">
        {#if settings?.about_vision}
          <div class="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
            <h2 class="text-sm font-semibold text-[var(--accent-ink)]">วิสัยทัศน์ (Vision)</h2>
            <p class="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {settings.about_vision}
            </p>
          </div>
        {/if}
        {#if settings?.about_mission}
          <div class="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
            <h2 class="text-sm font-semibold text-[var(--accent-ink)]">พันธกิจ (Mission)</h2>
            <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
              {settings.about_mission}
            </p>
          </div>
        {/if}
      </div>
    {/if}
  </section>

  <!-- Faculty & Staff -->
  <section>
    <div class="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="font-mono text-xs text-[var(--accent-ink)]">FACULTY & STAFF</p>
        <h2 class="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
          คณาจารย์และบุคลากร
        </h2>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          type="button"
          onclick={() => (roleFilter = 'all')}
          class="h-9 rounded-lg px-3.5 text-xs font-medium transition-colors {roleFilter === 'all'
            ? 'bg-[var(--accent)] text-white'
            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        >
          ทั้งหมด ({data.staff.length})
        </button>
        <button
          type="button"
          onclick={() => (roleFilter = 'faculty')}
          class="h-9 rounded-lg px-3.5 text-xs font-medium transition-colors {roleFilter === 'faculty'
            ? 'bg-[var(--accent)] text-white'
            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        >
          คณาจารย์
        </button>
        <button
          type="button"
          onclick={() => (roleFilter = 'staff')}
          class="h-9 rounded-lg px-3.5 text-xs font-medium transition-colors {roleFilter === 'staff'
            ? 'bg-[var(--accent)] text-white'
            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--raised)]'}"
        >
          บุคลากรสายสนับสนุน
        </button>
      </div>
    </div>

    {#if filteredStaff.length === 0}
      <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
        <Users size={28} class="mx-auto mb-3 text-[var(--text-muted)]" />
        <p class="text-sm font-medium text-[var(--text)]">ยังไม่มีข้อมูลบุคลากรในหมวดนี้</p>
      </div>
    {:else}
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {#each filteredStaff as person (person.id)}
          <article class="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent)]/40">
            <div class="flex items-start gap-4">
              <div class="size-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--raised)]">
                {#if person.avatar_url}
                  <img
                    src={person.avatar_url}
                    alt={person.name}
                    loading="lazy"
                    decoding="async"
                    class="h-full w-full object-cover"
                  />
                {:else}
                  <div class="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                    <UserRound size={26} />
                  </div>
                {/if}
              </div>
              <div class="min-w-0 flex-1">
                <span class="inline-block rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-ink)]">
                  {person.role_type === 'faculty' ? 'คณาจารย์' : 'บุคลากร'}
                </span>
                <h3 class="mt-1 truncate text-base font-semibold text-[var(--text)]">
                  {person.name}
                </h3>
                {#if person.name_en}
                  <p class="truncate text-xs text-[var(--text-muted)]">{person.name_en}</p>
                {/if}
                {#if person.position}
                  <p class="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    {person.position}
                  </p>
                {/if}
              </div>
            </div>

            {#if person.research_interests}
              <p class="mt-4 border-t border-[var(--border)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                <span class="font-medium text-[var(--text)]">ความเชี่ยวชาญ:</span>
                {person.research_interests}
              </p>
            {/if}

            {#if person.email || person.phone}
              <div class="mt-auto space-y-1.5 pt-4 text-xs text-[var(--text-muted)]">
                {#if person.email}
                  <p class="flex items-center gap-2 truncate">
                    <Mail size={13} class="shrink-0 text-[var(--accent)]" />
                    <a href={`mailto:${person.email}`} class="truncate hover:text-[var(--accent)]">
                      {person.email}
                    </a>
                  </p>
                {/if}
                {#if person.phone}
                  <p class="flex items-center gap-2">
                    <Phone size={13} class="shrink-0 text-[var(--accent)]" />
                    <span>{person.phone}</span>
                  </p>
                {/if}
              </div>
            {/if}
          </article>
        {/each}
      </div>
    {/if}
  </section>
</main>
