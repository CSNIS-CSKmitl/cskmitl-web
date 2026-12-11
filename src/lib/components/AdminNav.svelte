<script lang="ts">
  import { page } from '$app/state';
  import { toggleMode, mode } from 'mode-watcher';
  import {
    Layers,
    Image,
    Newspaper,
    Users,
    Bell,
    Settings,
    ArrowLeft,
    Sun,
    Moon,
    LogOut
  } from '@lucide/svelte';

  let {
    loggedIn = false,
    onLogout
  }: { loggedIn?: boolean; onLogout?: () => void } = $props();

  let showLogout = $derived(loggedIn || Boolean(page.data?.user));

  async function handleLogout() {
    if (onLogout) {
      onLogout();
      return;
    }
    await fetch('/api/auth', { method: 'DELETE' });
    window.location.href = '/admin';
  }

  const links = [
    { href: '/admin', label: 'Services & Groups', icon: Layers },
    { href: '/admin/hero', label: 'Hero Slider', icon: Image },
    { href: '/admin/news', label: 'ข่าวสาร', icon: Newspaper },
    { href: '/admin/staff', label: 'บุคลากร', icon: Users },
    { href: '/admin/popup', label: 'Popup', icon: Bell },
    { href: '/admin/settings', label: 'ตั้งค่าเว็บไซต์', icon: Settings }
  ];

  function isActive(href: string) {
    if (href === '/admin') return page.url.pathname === '/admin';
    return page.url.pathname.startsWith(href);
  }
</script>

<header class="border-b border-[var(--border)] bg-[var(--surface)]">
  <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
    <div class="flex items-center gap-3">
      <a href="/" class="flex items-center gap-2 font-semibold text-[var(--text)]">
        <img src="/logocs.png" alt="CS KMITL" class="size-8 object-contain" />
        <span class="text-sm">CS KMITL</span>
        <span class="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-ink)]">
          Admin CMS
        </span>
      </a>
    </div>

    <nav class="flex flex-wrap items-center gap-1">
      {#each links as item}
        <a
          href={item.href}
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors {isActive(item.href)
            ? 'bg-[var(--accent)] text-white'
            : 'text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]'}"
        >
          <item.icon size={14} />
          <span>{item.label}</span>
        </a>
      {/each}
    </nav>

    <div class="flex items-center gap-2">
      <button
        type="button"
        onclick={toggleMode}
        aria-label="สลับโหมดสี"
        class="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:bg-[var(--raised)]"
      >
        {#if mode.current === 'dark'}
          <Sun size={14} />
        {:else}
          <Moon size={14} />
        {/if}
      </button>
      <a
        href="/"
        class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]"
      >
        <ArrowLeft size={13} />
        <span>หน้าเว็บหลัก</span>
      </a>
      {#if showLogout}
        <button
          type="button"
          onclick={handleLogout}
          class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--negative)] hover:bg-[var(--raised)]"
        >
          <LogOut size={13} />
          <span>ออกจากระบบ</span>
        </button>
      {/if}
    </div>
  </div>
</header>
