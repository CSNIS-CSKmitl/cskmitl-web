<script lang="ts">
  import { Skeleton } from '$lib/components/ui';
  import { Trash2, Pencil, Search, ArrowUpRight } from '@lucide/svelte';

  let {
    groups = [],
    totalCount = 0,
    loading = false,
    searchTerm = $bindable(''),
    onEdit,
    onDelete
  }: {
    groups: any[];
    totalCount: number;
    loading: boolean;
    searchTerm: string;
    onEdit: (group: any) => void;
    onDelete: (id: string, groupName: string) => void;
  } = $props();
</script>

<section>
  <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative w-full max-w-xs">
      <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        bind:value={searchTerm}
        type="text"
        placeholder="ค้นหากลุ่ม..."
        class="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>

    <span class="text-xs font-semibold text-muted-foreground">
      {totalCount} กลุ่ม
    </span>
  </div>

  {#if loading}
    <Skeleton count={4} variant="card" />
  {:else if groups.length === 0}
    <div class="rounded-2xl border border-dashed border-border bg-card py-12 text-center">
      <p class="text-sm text-muted-foreground">
        {searchTerm ? 'ไม่พบข้อมูลที่ตรงกับคำค้นหา' : 'ยังไม่มี Passion Group ในระบบ'}
      </p>
    </div>
  {:else}
    <div class="grid gap-4 sm:grid-cols-2">
      {#each groups as group (group.id)}
        <div class="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40">
          <div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-bold text-card-foreground">
                  {group.name || group.title || 'Passion Group'}
                </h3>
                {#if group.owner_name}
                  <p class="mt-0.5 text-xs text-muted-foreground">
                    ผู้ดูแล: <span class="font-medium text-secondary-foreground">{group.owner_name}</span>
                  </p>
                {/if}
              </div>

              <div class="flex items-center gap-1">
                <button
                  onclick={() => onEdit(group)}
                  title="แก้ไขกลุ่มนี้"
                  class="p-1 text-muted-foreground transition hover:text-primary"
                  aria-label="แก้ไขกลุ่มนี้"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onclick={() => onDelete(group.id, group.name || group.title || 'กลุ่มนี้')}
                  title="ลบกลุ่มนี้"
                  class="p-1 text-muted-foreground transition hover:text-destructive"
                  aria-label="ลบกลุ่มนี้"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <p class="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {group.description || group.detail || 'ไม่มีรายละเอียด'}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
            {#if group.url || group.link}
              <a
                href={group.url || group.link}
                target="_blank"
                rel="noreferrer"
                class="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                เข้ากลุ่ม
                <ArrowUpRight size={13} />
              </a>
            {:else}
              <span class="text-muted-foreground">ไม่มีลิงก์</span>
            {/if}

            <span class="font-mono text-[10px] text-muted-foreground">
              {group.id ? group.id.slice(0, 6) : ''}
            </span>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</section>
