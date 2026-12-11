<script lang="ts">
  import { MapPin, Phone, Mail, Clock, ExternalLink } from '@lucide/svelte';
  import SocialIcon from '$lib/components/SocialIcon.svelte';

  let { data } = $props();
  let settings = $derived(data.settings);
</script>

<svelte:head>
  <title>ติดต่อภาควิชา — CS KMITL</title>
</svelte:head>

<main class="mx-auto max-w-5xl px-4 py-10 sm:px-6">
  <div class="mb-8">
    <p class="font-mono text-xs text-[var(--accent-ink)]">CONTACT US</p>
    <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
      ติดต่อภาควิชาวิทยาการคอมพิวเตอร์
    </h1>
    <p class="mt-1 text-sm text-[var(--text-secondary)]">
      ช่องทางติดต่อสอบถามข้อมูลและที่ตั้งภาควิชา
    </p>
  </div>

  <div class="grid gap-6 md:grid-cols-2">
    <div class="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 class="text-base font-semibold text-[var(--text)]">ข้อมูลติดต่อ</h2>

      <div class="space-y-4 text-sm">
        {#if settings?.contact_address}
          <div class="flex items-start gap-3">
            <MapPin size={18} class="mt-0.5 shrink-0 text-[var(--accent)]" />
            <div>
              <p class="text-xs font-medium text-[var(--text-muted)]">ที่อยู่</p>
              <p class="mt-0.5 whitespace-pre-line text-[var(--text-secondary)]">
                {settings.contact_address}
              </p>
            </div>
          </div>
        {/if}

        {#if settings?.contact_phone}
          <div class="flex items-start gap-3">
            <Phone size={18} class="mt-0.5 shrink-0 text-[var(--accent)]" />
            <div>
              <p class="text-xs font-medium text-[var(--text-muted)]">โทรศัพท์</p>
              <p class="mt-0.5 text-[var(--text-secondary)]">{settings.contact_phone}</p>
            </div>
          </div>
        {/if}

        {#if settings?.contact_email}
          <div class="flex items-start gap-3">
            <Mail size={18} class="mt-0.5 shrink-0 text-[var(--accent)]" />
            <div>
              <p class="text-xs font-medium text-[var(--text-muted)]">อีเมล</p>
              <a
                href={`mailto:${settings.contact_email}`}
                class="mt-0.5 block text-[var(--accent-ink)] hover:underline"
              >
                {settings.contact_email}
              </a>
            </div>
          </div>
        {/if}

        {#if settings?.contact_hours}
          <div class="flex items-start gap-3">
            <Clock size={18} class="mt-0.5 shrink-0 text-[var(--accent)]" />
            <div>
              <p class="text-xs font-medium text-[var(--text-muted)]">เวลาทำการ</p>
              <p class="mt-0.5 text-[var(--text-secondary)]">{settings.contact_hours}</p>
            </div>
          </div>
        {/if}

        {#if !settings?.contact_address && !settings?.contact_phone && !settings?.contact_email}
          <p class="text-xs text-[var(--text-muted)]">
            ยังไม่ได้ตั้งค่าข้อมูลติดต่อในระบบ (ตั้งค่าได้ที่หน้า Admin &rarr; ตั้งค่าเว็บไซต์)
          </p>
        {/if}
      </div>

      {#if settings?.facebook_url || settings?.youtube_url || settings?.instagram_url || settings?.github_url}
        <div class="border-t border-[var(--border)] pt-4">
          <p class="mb-3 text-xs font-medium text-[var(--text-muted)]">Social Media</p>
          <div class="flex flex-wrap gap-2">
            {#if settings?.facebook_url}
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="facebook" size={14} /> Facebook
              </a>
            {/if}
            {#if settings?.youtube_url}
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="youtube" size={14} /> YouTube
              </a>
            {/if}
            {#if settings?.instagram_url}
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="instagram" size={14} /> Instagram
              </a>
            {/if}
            {#if settings?.github_url}
              <a
                href={settings.github_url}
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="github" size={14} /> GitHub
              </a>
            {/if}
          </div>
        </div>
      {/if}
    </div>

    <div class="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <h2 class="text-base font-semibold text-[var(--text)]">แผนที่และการเดินทาง</h2>
        <p class="mt-1 text-xs text-[var(--text-secondary)]">
          เปิดดูตำแหน่งที่ตั้งภาควิชาบนแผนที่
        </p>
      </div>

      {#if settings?.contact_map_url}
        <div class="mt-5 flex flex-1 flex-col justify-between gap-4">
          {#if settings.contact_map_url.includes('google.com/maps/embed')}
            <iframe
              src={settings.contact_map_url}
              title="แผนที่ภาควิชา"
              class="h-64 w-full rounded-xl border border-[var(--border)]"
              loading="lazy"
            ></iframe>
          {:else}
            <div class="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-8 text-center">
              <div class="mb-3 grid size-12 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <MapPin size={22} />
              </div>
              <p class="text-sm font-medium text-[var(--text)]">ดูตำแหน่งที่ตั้งบน Google Maps</p>
              {#if settings?.contact_address}
                <p class="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
                  {settings.contact_address}
                </p>
              {/if}
            </div>
          {/if}
          <a
            href={settings.contact_map_url}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <span>เปิดใน Google Maps</span>
            <ExternalLink size={15} />
          </a>
        </div>
      {:else}
        <div class="my-auto rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-10 text-center text-xs text-[var(--text-muted)]">
          ยังไม่ได้ตั้งค่าลิงก์แผนที่
        </div>
      {/if}
    </div>
  </div>
</main>
