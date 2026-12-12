<script lang="ts">
  import { onMount } from 'svelte';
  import AdminNav from '$lib/components/AdminNav.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';
  import AdminLoginCard from '$lib/components/admin/AdminLoginCard.svelte';
  import AdminPassionGroups from '$lib/components/admin/AdminPassionGroups.svelte';
  import AdminServices from '$lib/components/admin/AdminServices.svelte';
  import { Users, Layers, RefreshCw, X } from '@lucide/svelte';

  let loggedIn = $state(false);
  let authChecking = $state(true);
  let activeTab = $state<'passion-group' | 'services'>('passion-group');

  let services = $state<any[]>([]);
  let passionGroups = $state<any[]>([]);
  let loadingServices = $state(false);
  let loadingGroups = $state(false);

  let passionRef: AdminPassionGroups | undefined = $state();
  let servicesRef: AdminServices | undefined = $state();

  let notification = $state<{ type: 'success' | 'error'; text: string } | null>(null);
  let notificationTimer: ReturnType<typeof setTimeout> | null = null;

  function notify(type: 'success' | 'error', text: string) {
    if (notificationTimer) clearTimeout(notificationTimer);
    notification = { type, text };
    notificationTimer = setTimeout(() => {
      notification = null;
    }, 4000);
  }

  onMount(async () => {
    const tabParam = new URLSearchParams(window.location.search).get('tab');
    activeTab = tabParam === 'services' ? 'services' : 'passion-group';

    try {
      const response = await fetch('/api/auth');
      if (response.ok) {
        loggedIn = true;
        await refreshAll();
      }
    } catch {
      // not logged in
    } finally {
      authChecking = false;
    }
  });

  async function refreshAll() {
    await Promise.all([loadGroups(), loadServices()]);
  }

  async function loadGroups() {
    loadingGroups = true;
    try {
      const res = await fetch('/api/passion-group');
      if (res.ok) passionGroups = await res.json();
    } catch {
      notify('error', 'ไม่สามารถโหลดข้อมูล Passion Group ได้');
    } finally {
      loadingGroups = false;
    }
  }

  async function loadServices() {
    loadingServices = true;
    try {
      const res = await fetch('/api/services');
      if (res.ok) services = await res.json();
    } catch {
      notify('error', 'ไม่สามารถโหลดข้อมูล Services ได้');
    } finally {
      loadingServices = false;
    }
  }

  async function logout() {
    try {
      await fetch('/api/auth', { method: 'DELETE' });
      loggedIn = false;
      services = [];
      passionGroups = [];
      notify('success', 'ออกจากระบบแล้ว');
    } catch {
      notify('error', 'เกิดข้อผิดพลาดในการออกจากระบบ');
    }
  }
</script>

<svelte:head>
  <title>Admin — CS-KMITL Hub</title>
</svelte:head>

<div class="min-h-screen bg-[var(--bg)] text-[var(--text)] antialiased">
  {#if notification}
    <aside
      aria-label="Notification"
      class="animate-modal-in fixed bottom-6 right-6 z-50 flex max-w-sm items-center gap-3 rounded-xl border bg-[var(--surface)] px-4 py-3 shadow-md {notification.type === 'success'
        ? 'border-[var(--border)] text-[var(--text)]'
        : 'border-red-500/30 text-[var(--negative)]'}"
    >
      <span
        class="size-2 rounded-full {notification.type === 'success'
          ? 'bg-[var(--accent)]'
          : 'bg-[var(--negative)]'}"
      ></span>
      <p class="flex-1 text-xs font-medium">{notification.text}</p>
      <button
        type="button"
        onclick={() => (notification = null)}
        class="text-[var(--text-muted)] hover:text-[var(--text)]"
        aria-label="ปิดแจ้งเตือน"
      >
        <X size={14} />
      </button>
    </aside>
  {/if}

  <AdminNav {loggedIn} onLogout={logout} />

  <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
    {#if authChecking}
      <Skeleton count={3} variant="card" />
    {:else if !loggedIn}
      <AdminLoginCard
        onSuccess={async () => {
          loggedIn = true;
          await refreshAll();
        }}
        onNotify={notify}
      />
    {:else}
      <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
            จัดการระบบ Hub
          </h1>
          <p class="mt-1 text-sm text-[var(--text-muted)]">
            เพิ่ม แก้ไข และลบข้อมูลบริการและ Passion Group
          </p>
        </div>

        <button
          type="button"
          onclick={refreshAll}
          title="รีเฟรชข้อมูล"
          class="inline-flex items-center gap-1.5 self-start rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] shadow-sm transition hover:bg-[var(--bg)] sm:self-auto"
        >
          <RefreshCw size={13} class={loadingGroups || loadingServices ? 'animate-spin' : ''} />
          รีเฟรช
        </button>
      </div>

      <!-- Overview Tabs -->
      <div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div
          class="cursor-pointer rounded-2xl border p-5 shadow-sm transition {activeTab === 'passion-group'
            ? 'border-[var(--accent)] bg-[var(--surface)]'
            : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40'}"
          onclick={() => (activeTab = 'passion-group')}
          role="button"
          tabindex="0"
          onkeydown={(e) => { if (e.key === 'Enter') activeTab = 'passion-group'; }}
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[var(--accent-ink)]">Community</span>
            <Users size={18} strokeWidth={1.5} class="text-[var(--text-muted)]" />
          </div>
          <div class="mt-2 flex items-baseline justify-between">
            <div>
              <h2 class="text-base font-medium text-[var(--text)]">Passion Groups</h2>
              <p class="mt-1 text-2xl font-medium tabular-nums text-[var(--text)]">
                {passionGroups.length} <span class="text-xs font-normal text-[var(--text-muted)]">กลุ่ม</span>
              </p>
            </div>
            <button
              type="button"
              onclick={(e) => {
                e.stopPropagation();
                activeTab = 'passion-group';
                passionRef?.openAdd();
              }}
              class="rounded-lg bg-[var(--raised)] px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--border)]"
            >
              + เพิ่มกลุ่ม
            </button>
          </div>
        </div>

        <div
          class="cursor-pointer rounded-2xl border p-5 shadow-sm transition {activeTab === 'services'
            ? 'border-[var(--accent)] bg-[var(--surface)]'
            : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40'}"
          onclick={() => (activeTab = 'services')}
          role="button"
          tabindex="0"
          onkeydown={(e) => { if (e.key === 'Enter') activeTab = 'services'; }}
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-[var(--text-muted)]">Services</span>
            <Layers size={18} strokeWidth={1.5} class="text-[var(--text-muted)]" />
          </div>
          <div class="mt-2 flex items-baseline justify-between">
            <div>
              <h2 class="text-base font-medium text-[var(--text)]">บริการในระบบ</h2>
              <p class="mt-1 text-2xl font-medium tabular-nums text-[var(--text)]">
                {services.length} <span class="text-xs font-normal text-[var(--text-muted)]">บริการ</span>
              </p>
            </div>
            <button
              type="button"
              onclick={(e) => {
                e.stopPropagation();
                activeTab = 'services';
                servicesRef?.openAdd();
              }}
              class="rounded-lg bg-[var(--raised)] px-3 py-1.5 text-xs font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--border)]"
            >
              + เพิ่มบริการ
            </button>
          </div>
        </div>
      </div>

      {#if activeTab === 'passion-group'}
        <AdminPassionGroups
          bind:this={passionRef}
          bind:groups={passionGroups}
          loading={loadingGroups}
          onReload={loadGroups}
          onNotify={notify}
        />
      {:else}
        <AdminServices
          bind:this={servicesRef}
          bind:services={services}
          loading={loadingServices}
          onReload={loadServices}
          onNotify={notify}
        />
      {/if}
    {/if}
  </main>
</div>
