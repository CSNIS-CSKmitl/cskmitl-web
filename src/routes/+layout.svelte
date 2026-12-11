<script lang="ts">
  import '../app.css';
  import { ModeWatcher, toggleMode, mode } from 'mode-watcher';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { version } from '$app/environment';
  import {
    Search,
    Sun,
    Moon,
    Menu,
    X,
    ShieldCheck,
    MapPin,
    Phone,
    Mail
  } from '@lucide/svelte';
  import SocialIcon from '$lib/components/SocialIcon.svelte';

  let { children, data } = $props();

  let searchInput = $state('');
  let mobileMenuOpen = $state(false);

  const navItems = [
    { href: '/', label: 'หน้าแรก' },
    { href: '/news', label: 'ข่าวสารและประชาสัมพันธ์' },
    { href: '/about', label: 'เกี่ยวกับภาควิชา' },
    { href: '/services', label: 'Services Portal' },
    { href: '/passion-group', label: 'Passion Group' },
    { href: '/contact', label: 'ติดต่อเรา' }
  ];

  let isAdminRoute = $derived(page.url.pathname.startsWith('/admin'));
  let settings = $derived(data.settings);

  function isActive(href: string) {
    if (href === '/') return page.url.pathname === '/';
    return page.url.pathname.startsWith(href);
  }

  function handleSearch(e: SubmitEvent) {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;
    mobileMenuOpen = false;
    goto(`/search?q=${encodeURIComponent(q)}`);
  }
</script>

<ModeWatcher />

{#if isAdminRoute}
  {@render children()}
{:else}
  <div class="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)] antialiased">
    <!-- Top Utility Bar -->
    <div class="border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
      <div class="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6">
        <div class="hidden items-center gap-3 text-[var(--text-muted)] sm:flex">
          {#if settings?.site_subtitle}
            <span>{settings.site_subtitle}</span>
          {/if}
        </div>

        <div class="flex flex-1 items-center justify-end gap-2 sm:flex-initial">
          <!-- Search Form -->
          <form onsubmit={handleSearch} class="relative flex items-center">
            <Search
              size={13}
              class="pointer-events-none absolute left-2.5 text-[var(--text-muted)]"
            />
            <input
              type="search"
              bind:value={searchInput}
              placeholder="ค้นหาข่าว, บริการ..."
              aria-label="ค้นหา"
              class="h-7 w-40 rounded-md border border-[var(--border)] bg-[var(--bg)] pl-7 pr-2.5 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] transition-all focus:w-56 focus:border-[var(--accent)] focus:outline-none sm:w-48"
            />
          </form>

          <!-- Social Links (from site_settings) -->
          <div class="hidden items-center gap-1 md:flex">
            {#if settings?.facebook_url}
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                class="inline-flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="facebook" size={14} />
              </a>
            {/if}
            {#if settings?.youtube_url}
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                class="inline-flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="youtube" size={14} />
              </a>
            {/if}
            {#if settings?.instagram_url}
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                class="inline-flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="instagram" size={14} />
              </a>
            {/if}
            {#if settings?.github_url}
              <a
                href={settings.github_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                class="inline-flex size-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--accent)]"
              >
                <SocialIcon name="github" size={14} />
              </a>
            {/if}
          </div>

          <span class="h-4 w-px bg-[var(--border)]"></span>

          <!-- Light/Dark Toggle -->
          <button
            type="button"
            onclick={toggleMode}
            aria-label="สลับโหมดสี"
            class="inline-flex size-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--text)]"
          >
            {#if mode.current === 'dark'}
              <Sun size={14} />
            {:else}
              <Moon size={14} />
            {/if}
          </button>

          <!-- Admin Link -->
          <a
            href="/admin"
            class="inline-flex h-7 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
          >
            <ShieldCheck size={13} />
            <span class="hidden sm:inline">{data.user?.isAdmin ? 'Admin' : 'จัดการระบบ'}</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Main Navbar -->
    <header class="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md">
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="/" class="flex items-center gap-3">
          <img src="/logocs.png" alt="CS KMITL Logo" class="size-10 shrink-0 object-contain" />
          <div class="flex flex-col">
            <span class="text-base font-semibold tracking-tight text-[var(--text)]">
              {settings?.site_name || 'CS KMITL'}
            </span>
            <span class="text-[11px] text-[var(--text-muted)]">
              {settings?.site_subtitle || 'ภาควิชาวิทยาการคอมพิวเตอร์ สจล.'}
            </span>
          </div>
        </a>

        <!-- Desktop Navigation -->
        <nav class="hidden items-center gap-1 lg:flex">
          {#each navItems as item}
            <a
              href={item.href}
              class="rounded-lg px-3 py-2 text-sm font-medium transition-colors {isActive(item.href)
                ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]'}"
            >
              {item.label}
            </a>
          {/each}
        </nav>

        <!-- Mobile Menu Button -->
        <button
          type="button"
          onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
          aria-label="เมนูนำทาง"
          class="inline-flex size-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--raised)] lg:hidden"
        >
          {#if mobileMenuOpen}
            <X size={18} />
          {:else}
            <Menu size={18} />
          {/if}
        </button>
      </div>

      <!-- Mobile Navigation Drawer -->
      {#if mobileMenuOpen}
        <nav class="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden">
          <div class="flex flex-col gap-1">
            {#each navItems as item}
              <a
                href={item.href}
                onclick={() => (mobileMenuOpen = false)}
                class="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors {isActive(item.href)
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]'}"
              >
                {item.label}
              </a>
            {/each}
          </div>
        </nav>
      {/if}
    </header>

    <!-- Main Page Content -->
    <div class="flex-1">
      {@render children()}
    </div>

    <!-- Footer -->
    <footer class="border-t border-[var(--border)] bg-[var(--surface)]">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div class="grid gap-8 md:grid-cols-3">
          <div class="space-y-3">
            <div class="flex items-center gap-3">
              <img src="/logocs.png" alt="CS KMITL Logo" class="size-9 object-contain" />
              <div>
                <p class="text-sm font-semibold text-[var(--text)]">
                  {settings?.site_name || 'CS KMITL'}
                </p>
                <p class="text-xs text-[var(--text-muted)]">
                  {settings?.site_subtitle || 'ภาควิชาวิทยาการคอมพิวเตอร์ สจล.'}
                </p>
              </div>
            </div>
            {#if settings?.footer_note}
              <p class="text-xs leading-relaxed text-[var(--text-secondary)]">
                {settings.footer_note}
              </p>
            {/if}
          </div>

          <div class="space-y-2.5">
            <p class="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              เมนูหลัก
            </p>
            <div class="grid grid-cols-2 gap-2 text-xs">
              {#each navItems as item}
                <a
                  href={item.href}
                  class="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </a>
              {/each}
            </div>
          </div>

          <div class="space-y-2.5">
            <p class="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              ติดต่อภาควิชา
            </p>
            <div class="space-y-2 text-xs text-[var(--text-secondary)]">
              {#if settings?.contact_address}
                <p class="flex items-start gap-2">
                  <MapPin size={14} class="mt-0.5 shrink-0 text-[var(--accent)]" />
                  <span>{settings.contact_address}</span>
                </p>
              {/if}
              {#if settings?.contact_phone}
                <p class="flex items-center gap-2">
                  <Phone size={14} class="shrink-0 text-[var(--accent)]" />
                  <span>{settings.contact_phone}</span>
                </p>
              {/if}
              {#if settings?.contact_email}
                <p class="flex items-center gap-2">
                  <Mail size={14} class="shrink-0 text-[var(--accent)]" />
                  <a href={`mailto:${settings.contact_email}`} class="hover:text-[var(--accent)]">
                    {settings.contact_email}
                  </a>
                </p>
              {/if}
              {#if !settings?.contact_address && !settings?.contact_phone && !settings?.contact_email}
                <p class="text-[var(--text-muted)]">
                  ยังไม่ได้ตั้งค่าข้อมูลติดต่อ (ตั้งค่าได้ที่หน้า Admin)
                </p>
              {/if}
            </div>
          </div>
        </div>

        <div
          class="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center"
        >
          <span>
            © {new Date().getFullYear()} {settings?.site_name || 'CS KMITL'} ·
            <a
              href="https://github.com/techasit5415"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-[var(--text)] hover:underline"
            >
              นาย เตชสิทธิ์ วาณิชภัทรกุล
            </a>
          </span>
          <span class="font-mono">v{version}</span>
        </div>
      </div>
    </footer>
  </div>
{/if}
