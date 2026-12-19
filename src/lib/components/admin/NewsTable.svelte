<script lang="ts">
  import { formatThaiDate } from '#lib/utils/sanitize';
  import { buildGoogleCalendarUrl } from '#lib/utils/calendar';
  import type { NewsArticle } from '#lib/types';
  import { Pencil, Trash2, Pin, CalendarPlus } from '@lucide/svelte';

  let {
    articles = [],
    onEdit,
    onDelete
  }: {
    articles: NewsArticle[];
    onEdit: (article: NewsArticle) => void;
    onDelete: (id: string) => void;
  } = $props();
</script>

{#if articles.length === 0}
  <div class="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-xs text-[var(--text-muted)]">
    ยังไม่มีข่าวสารในระบบ
  </div>
{:else}
  <div class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
    <table class="w-full text-left text-xs">
      <thead class="border-b border-[var(--border)] bg-[var(--raised)] text-[var(--text-muted)]">
        <tr>
          <th class="px-4 py-3 font-medium">หัวข้อข่าว</th>
          <th class="hidden px-4 py-3 font-medium sm:table-cell">หมวดหมู่</th>
          <th class="hidden px-4 py-3 font-medium md:table-cell">วันที่เผยแพร่</th>
          <th class="px-4 py-3 font-medium">สถานะ</th>
          <th class="px-4 py-3 text-right font-medium">จัดการ</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[var(--border)]">
        {#each articles as item (item.id)}
          <tr class="hover:bg-[var(--raised)]/50">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2 font-medium text-[var(--text)]">
                {#if item.is_pinned}<Pin size={12} class="text-[var(--accent)]" />{/if}
                <span class="line-clamp-1">{item.title}</span>
              </div>
            </td>
            <td class="hidden px-4 py-3 text-[var(--text-secondary)] sm:table-cell">
              {item.category || '-'}
            </td>
            <td class="hidden px-4 py-3 text-[var(--text-muted)] md:table-cell">
              {formatThaiDate(item.published_at)}
            </td>
            <td class="px-4 py-3">
              <span
                class="rounded px-2 py-0.5 font-medium {item.is_published
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                  : 'bg-[var(--raised)] text-[var(--text-muted)]'}"
              >
                {item.is_published ? 'เผยแพร่' : 'ฉบับร่าง'}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <div class="inline-flex gap-1.5">
                {#if item.category === 'กิจกรรม' && item.event_start}
                  <a
                    href={buildGoogleCalendarUrl({
                      title: item.title,
                      start: item.event_start,
                      end: item.event_end,
                      location: item.event_location,
                      details: item.summary
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rounded-md border border-[var(--border)] p-1.5 text-[var(--accent-ink)] hover:bg-[var(--raised)]"
                    title="เพิ่มลง Google Calendar"
                  >
                    <CalendarPlus size={13} />
                  </a>
                {/if}
                <button
                  type="button"
                  onclick={() => onEdit(item)}
                  class="rounded-md border border-[var(--border)] p-1.5 hover:bg-[var(--raised)]"
                  title="แก้ไข"
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  onclick={() => onDelete(item.id)}
                  class="rounded-md border border-[var(--border)] p-1.5 text-[var(--negative)] hover:bg-[var(--raised)]"
                  title="ลบ"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
