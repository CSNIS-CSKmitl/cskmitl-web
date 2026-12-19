<script lang="ts">
  import { onMount } from "svelte";
  import { Search } from "@lucide/svelte";
  import { ServiceCard } from "#lib/components/cards";
  import { Skeleton } from "#lib/components/ui";
  import { extractErrorMessage } from "#lib/error";

  let services = $state<any[]>([]);
  let loading = $state(true);
  let errorMessage = $state("");
  let query = $state("");
  let filter = $state("ทั้งหมด");

  onMount(async () => {
    try {
      const response = await fetch("/api/services");
      if (response.ok) {
        services = await response.json();
      } else {
        const errData = await response.json().catch(() => ({}));
        errorMessage = extractErrorMessage(errData, "ไม่สามารถโหลดรายการบริการได้");
      }
    } catch (err) {
      console.error("[services] fetch failed:", err);
      errorMessage = "ไม่สามารถเชื่อมต่อระบบเพื่อโหลดรายการบริการได้";
    } finally {
      loading = false;
    }
  });

  const categories = ["ทั้งหมด", "Web app", "Backend", "Mobile", "Infrastructure"];

  let shown = $derived(
    services.filter(
      (service) =>
        (filter === "ทั้งหมด" || service.type === filter) &&
        `${service.name} ${service.description}`.toLowerCase().includes(query.toLowerCase()),
    )
  );
</script>

<svelte:head>
  <title>Services Portal — ภาควิชาวิทยาการคอมพิวเตอร์ สจล.</title>
</svelte:head>

<main class="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
  <div class="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div>
      <p class="font-mono text-xs text-[var(--accent-ink)]">Services Portal</p>
      <h1 class="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
        สารบบบริการดิจิทัลและโครงสร้างพื้นฐาน
      </h1>
      <p class="mt-1 text-sm text-[var(--text-secondary)]">
        ศูนย์กลางการเข้าถึงบริการ เว็บแอปพลิเคชัน และระบบคอมพิวเตอร์สำหรับนักศึกษาและคณาจารย์
      </p>
    </div>

    <div class="flex items-center gap-2 font-mono text-xs tabular-nums text-[var(--text-muted)]">
      <span class="size-2 rounded-full bg-[var(--positive)]"></span>
      <span>{services.length} บริการในสารบบ</span>
    </div>
  </div>

  <!-- Filter & Search Toolbar -->
  <div class="mb-6 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative flex-1">
      <Search
        size={16}
        strokeWidth={1.5}
        class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
      />
      <input
        type="search"
        bind:value={query}
        placeholder="ค้นหาบริการ..."
        class="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--raised)] pl-9 pr-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:outline-none"
      />
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      {#each categories as item}
        <button
          type="button"
          onclick={() => (filter = item)}
          class="h-9 rounded-lg px-3 text-xs font-medium transition-colors {filter === item
            ? 'bg-[var(--accent)] text-white'
            : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--raised)] hover:text-[var(--text)]'}"
        >
          {item}
        </button>
      {/each}
    </div>
  </div>

  <!-- Services Grid -->
  <section aria-label="รายการบริการ">
    {#if loading}
      <Skeleton count={6} variant="card" />
    {:else if errorMessage}
      <div class="rounded-xl border border-destructive/30 bg-destructive/10 p-8 text-center text-sm text-destructive">
        {errorMessage}
      </div>
    {:else if shown.length === 0}
      <div class="rounded-xl border border-dashed border-[var(--border)] p-12 text-center text-xs text-[var(--text-muted)]">
        ไม่พบบริการที่ตรงกับเงื่อนไขการค้นหา
      </div>
    {:else}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each shown as service (service.id || service.name)}
          <ServiceCard {service} />
        {/each}
      </div>
    {/if}
  </section>
</main>
