<script lang="ts">
  import { stripHtml } from '$lib/utils/sanitize';
  import { Pencil, Trash2, ArrowUpRight } from '@lucide/svelte';

  let {
    group,
    onEdit,
    onDelete
  }: {
    group: any;
    onEdit: (group: any) => void;
    onDelete: (id: string, groupName: string) => void;
  } = $props();

  function actor(record: any, field: 'created_by' | 'updated_by') {
    const expanded = record.expand?.[field];
    return expanded?.name || expanded?.email || record[field] || '-';
  }
</script>

<div class="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
  {#if group.image_url}
    <div class="aspect-video w-full overflow-hidden border-b border-[var(--border)] bg-[var(--raised)]">
      <img
        src={group.image_url}
        alt={group.name || group.title || 'Passion Group'}
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover object-center"
      />
    </div>
  {/if}
  <div class="flex flex-1 flex-col justify-between p-5">
    <div>
      <div class="flex items-start justify-between gap-2">
        <div>
          <h3 class="font-bold text-[var(--text)]">
            {group.name || group.title || 'Passion Group'}
          </h3>
          {#if group.owner_name}
            <p class="mt-0.5 text-xs text-[var(--text-muted)]">
              ผู้ดูแล: <span class="font-medium text-[var(--text-secondary)]">{group.owner_name}</span>
            </p>
          {/if}
        </div>

        <div class="flex items-center gap-1">
          <button
            type="button"
            onclick={() => onEdit(group)}
            title="แก้ไขกลุ่มนี้"
            aria-label="แก้ไขกลุ่มนี้"
            class="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--raised)] hover:text-[var(--text-secondary)]"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onclick={() => onDelete(group.id, group.name || group.title || 'กลุ่มนี้')}
            title="ลบกลุ่ม"
            aria-label="ลบกลุ่ม"
            class="rounded-lg p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <p class="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
        {stripHtml(group.description || group.detail) || 'ไม่มีรายละเอียดเพิ่มเติม'}
      </p>
      <p class="mt-2 text-[10px] text-[var(--text-muted)]">
        เพิ่มโดย {actor(group, 'created_by')} · แก้ไขโดย {actor(group, 'updated_by')}
      </p>
    </div>

    <div class="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
      {#if group.url || group.link}
        <a
          href={group.url || group.link}
          target="_blank"
          rel="noreferrer"
          class="inline-flex items-center gap-1 font-semibold text-[var(--accent-ink)] hover:underline"
        >
          เข้ากลุ่ม
          <ArrowUpRight size={13} />
        </a>
      {:else}
        <span class="text-[var(--text-muted)]">ไม่มีลิงก์</span>
      {/if}

      <span class="font-mono text-[10px] text-[var(--text-muted)]">
        {group.id ? group.id.slice(0, 6) : ''}
      </span>
    </div>
  </div>
</div>
