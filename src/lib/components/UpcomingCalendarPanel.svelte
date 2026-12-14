<script lang="ts">
  import { buildGoogleCalendarUrl } from '$lib/utils/calendar';
  import type { CalendarEvent } from '$lib/server/gcal';
  import {
    CalendarDays,
    Calendar,
    MapPin,
    CalendarPlus,
    ChevronLeft,
    ChevronRight,
    X
  } from '@lucide/svelte';

  let { events = [] }: { events: CalendarEvent[] } = $props();

  const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

  const now = new Date();
  let viewYear = $state(now.getFullYear());
  let viewMonth = $state(now.getMonth());
  let selectedDateKey = $state<string | null>(null);

  function toDateKey(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  const todayKey = toDateKey(now);

  let isCurrentMonth = $derived(viewYear === now.getFullYear() && viewMonth === now.getMonth());

  let monthLabel = $derived(
    new Date(viewYear, viewMonth, 1).toLocaleDateString('th-TH', {
      month: 'long',
      year: 'numeric'
    })
  );

  // Map YYYY-MM-DD -> events starting on that day
  let eventsByDay = $derived.by(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of events) {
      const d = new Date(ev.start);
      if (Number.isNaN(d.getTime())) continue;
      const key = toDateKey(d);
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  });

  interface CalendarCell {
    day: number;
    key: string;
    inMonth: boolean;
  }

  let calendarCells = $derived.by((): CalendarCell[] => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: CalendarCell[] = [];

    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({ day: d.getDate(), key: toDateKey(d), inMonth: false });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ day, key: toDateKey(d), inMonth: true });
    }

    const trailing = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= trailing; day++) {
      const d = new Date(viewYear, viewMonth + 1, day);
      cells.push({ day, key: toDateKey(d), inMonth: false });
    }

    return cells;
  });

  let displayedEvents = $derived.by(() => {
    if (selectedDateKey) {
      return eventsByDay.get(selectedDateKey) ?? [];
    }
    return events.slice(0, 3);
  });

  function prevMonth() {
    if (viewMonth === 0) {
      viewMonth = 11;
      viewYear -= 1;
    } else {
      viewMonth -= 1;
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      viewMonth = 0;
      viewYear += 1;
    } else {
      viewMonth += 1;
    }
  }

  function resetToToday() {
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    selectedDateKey = null;
  }

  function toggleDate(key: string) {
    selectedDateKey = selectedDateKey === key ? null : key;
  }

  function formatSelectedDate(key: string): string {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function daysUntilLabel(iso: string): string {
    const target = new Date(iso);
    if (Number.isNaN(target.getTime())) return '';
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
    const diffDays = Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'วันนี้';
    if (diffDays === 1) return 'พรุ่งนี้';
    if (diffDays > 1) return `อีก ${diffDays} วัน`;
    return 'กำลังจัด';
  }
</script>

<aside class="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
  <!-- Header -->
  <div class="mb-3 flex items-center justify-between">
    <div class="flex items-center gap-2">
      <div class="flex size-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
        <CalendarDays size={16} />
      </div>
      <div>
        <p class="font-mono text-[10px] font-medium text-[var(--accent-ink)]">CALENDAR</p>
        <h3 class="text-sm font-semibold text-[var(--text)]">ปฏิทินกิจกรรม</h3>
      </div>
    </div>
    <a href="/calendar" class="text-xs font-medium text-[var(--accent-ink)] hover:underline">
      ทั้งหมด &rarr;
    </a>
  </div>

  <!-- Mini Calendar -->
  <div class="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
    <div class="mb-2.5 flex items-center justify-between">
      <span class="text-xs font-semibold text-[var(--text)]">{monthLabel}</span>
      <div class="flex items-center gap-1">
        {#if !isCurrentMonth || selectedDateKey}
          <button
            type="button"
            onclick={resetToToday}
            class="mr-1 rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-ink)] transition hover:opacity-80"
          >
            วันนี้
          </button>
        {/if}
        <button
          type="button"
          onclick={prevMonth}
          aria-label="เดือนก่อนหน้า"
          class="inline-flex size-6 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/40 hover:text-[var(--text)]"
        >
          <ChevronLeft size={13} />
        </button>
        <button
          type="button"
          onclick={nextMonth}
          aria-label="เดือนถัดไป"
          class="inline-flex size-6 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/40 hover:text-[var(--text)]"
        >
          <ChevronRight size={13} />
        </button>
      </div>
    </div>

    <div class="grid grid-cols-7 gap-0.5 text-center">
      {#each WEEKDAYS as wd (wd)}
        <div class="py-1 text-[10px] font-medium text-[var(--text-muted)]">{wd}</div>
      {/each}

      {#each calendarCells as cell (cell.key)}
        {@const dayEvents = eventsByDay.get(cell.key) ?? []}
        {@const hasEvents = dayEvents.length > 0}
        {@const isToday = cell.key === todayKey}
        {@const isSelected = cell.key === selectedDateKey}
        <button
          type="button"
          onclick={() => toggleDate(cell.key)}
          title={hasEvents ? dayEvents.map((e) => e.title).join(', ') : undefined}
          class="relative flex h-7 flex-col items-center justify-center rounded-lg text-[11px] tabular-nums transition {isSelected
            ? 'bg-[var(--accent)] font-semibold text-white shadow-sm'
            : isToday
              ? 'border border-[var(--accent)] font-semibold text-[var(--accent-ink)]'
              : hasEvents && cell.inMonth
                ? 'bg-[var(--accent-soft)]/70 font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-soft)]'
                : cell.inMonth
                  ? 'text-[var(--text)] hover:bg-[var(--surface)]'
                  : 'text-[var(--text-muted)]/45 hover:bg-[var(--surface)]/60'}"
        >
          <span>{cell.day}</span>
          {#if hasEvents}
            <span
              class="absolute bottom-0.5 size-1 rounded-full {isSelected ? 'bg-white' : 'bg-[var(--accent)]'}"
            ></span>
          {/if}
        </button>
      {/each}
    </div>
  </div>

  <!-- Coming Soon Section Below -->
  <div class="mt-4 border-t border-[var(--border)] pt-3.5">
    <div class="mb-2.5 flex items-center justify-between gap-2">
      <p class="font-mono text-[10px] font-semibold tracking-wide text-[var(--accent-ink)]">
        COMING SOON · กิจกรรมที่กำลังจะมาถึง
      </p>
      {#if selectedDateKey}
        <button
          type="button"
          onclick={() => (selectedDateKey = null)}
          class="inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-ink)] hover:opacity-80"
        >
          <span>{formatSelectedDate(selectedDateKey)}</span>
          <X size={10} />
        </button>
      {/if}
    </div>

    {#if displayedEvents.length === 0}
      <div class="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-4 text-center">
        <p class="text-xs font-medium text-[var(--text)]">
          {selectedDateKey ? 'ไม่มีกิจกรรมในวันที่เลือก' : 'Coming Soon'}
        </p>
        <p class="mt-0.5 text-[11px] text-[var(--text-muted)]">
          {selectedDateKey ? 'ลองกดเลือกวันอื่นที่มีจุดสีส้มบนปฏิทิน' : 'ยังไม่มีกำหนดการกิจกรรมเร็ว ๆ นี้'}
        </p>
      </div>
    {:else}
      <div class="space-y-2.5">
        {#each displayedEvents as ev (ev.id)}
          {@const dayLabel = daysUntilLabel(ev.start)}
          <div class="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition hover:border-[var(--accent)]/35">
            <div class="flex items-start justify-between gap-2">
              {#if ev.url}
                <a
                  href={ev.url}
                  class="line-clamp-1 text-xs font-semibold text-[var(--text)] hover:text-[var(--accent)]"
                >
                  {ev.title}
                </a>
              {:else}
                <p class="line-clamp-1 text-xs font-semibold text-[var(--text)]">
                  {ev.title}
                </p>
              {/if}
              {#if dayLabel}
                <span class="shrink-0 rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-ink)]">
                  {dayLabel}
                </span>
              {/if}
            </div>

            <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]">
              <span class="inline-flex items-center gap-1">
                <Calendar size={11} class="shrink-0 text-[var(--accent)]" />
                {new Date(ev.start).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}
              </span>
              {#if ev.location}
                <span class="inline-flex items-center gap-1 truncate">
                  <MapPin size={11} class="shrink-0 text-[var(--accent)]" />
                  <span class="truncate">{ev.location}</span>
                </span>
              {/if}
            </div>

            <a
              href={buildGoogleCalendarUrl({
                title: ev.title,
                start: ev.start,
                end: ev.end,
                location: ev.location,
                details: ev.description
              })}
              target="_blank"
              rel="noopener noreferrer"
              class="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-ink)] hover:underline"
            >
              <CalendarPlus size={11} />
              <span>เพิ่มลง Google Calendar</span>
            </a>
          </div>
        {/each}
      </div>
    {/if}
  </div>

  <a
    href="/calendar"
    class="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
  >
    <CalendarDays size={14} />
    <span>ดูปฏิทินกิจกรรมทั้งหมด</span>
  </a>
</aside>
