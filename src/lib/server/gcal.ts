export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  location: string;
  description: string;
  url?: string;
  source: "google" | "news";
}

function parseIcsDate(raw: string): Date | null {
  const val = raw.trim();
  // YYYYMMDD
  if (/^\d{8}$/.test(val)) {
    const y = Number(val.slice(0, 4));
    const m = Number(val.slice(4, 6)) - 1;
    const d = Number(val.slice(6, 8));
    return new Date(Date.UTC(y, m, d, 0, 0, 0));
  }
  // YYYYMMDDTHHMMSSZ or YYYYMMDDTHHMMSS
  const match = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
  if (!match) return null;
  const [, y, m, d, hh, mm, ss, isUtc] = match;
  if (isUtc) {
    return new Date(Date.UTC(+y, +m - 1, +d, +hh, +mm, +ss));
  }
  // Treat floating/TZID=Asia/Bangkok as +07:00
  return new Date(`${y}-${m}-${d}T${hh}:${mm}:${ss}+07:00`);
}

function unescapeIcs(text: string): string {
  return text
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .trim();
}

export function parseIcsEvents(icsText: string): CalendarEvent[] {
  const unfolded = icsText.replace(/\r?\n[ \t]/g, "");
  const lines = unfolded.split(/\r?\n/);

  const events: CalendarEvent[] = [];
  let inEvent = false;
  let cur: Record<string, string> = {};

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      inEvent = true;
      cur = {};
      continue;
    }
    if (line === "END:VEVENT") {
      inEvent = false;
      const start = cur.DTSTART ? parseIcsDate(cur.DTSTART) : null;
      if (start && cur.SUMMARY) {
        const end = cur.DTEND ? parseIcsDate(cur.DTEND) : null;
        events.push({
          id: cur.UID || `${start.toISOString()}-${cur.SUMMARY}`,
          title: unescapeIcs(cur.SUMMARY),
          start: start.toISOString(),
          end: end ? end.toISOString() : "",
          location: unescapeIcs(cur.LOCATION || ""),
          description: unescapeIcs(cur.DESCRIPTION || ""),
          source: "google",
        });
      }
      continue;
    }
    if (!inEvent) continue;

    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const rawKey = line.slice(0, colonIdx);
    const key = rawKey.split(";")[0].toUpperCase();
    const val = line.slice(colonIdx + 1);
    cur[key] = val;
  }

  return events;
}

export async function fetchUpcomingGoogleCalendarEvents(
  embedUrl: string | undefined | null,
  limit = 5,
): Promise<CalendarEvent[]> {
  if (!embedUrl) return [];

  let sources: string[] = [];
  try {
    const parsed = new URL(embedUrl);
    sources = parsed.searchParams.getAll("src").filter(Boolean);
  } catch {
    return [];
  }

  if (sources.length === 0) return [];

  const now = Date.now();
  const allEvents: CalendarEvent[] = [];

  await Promise.all(
    sources.map(async (src) => {
      const icsUrl = `https://calendar.google.com/calendar/ical/${encodeURIComponent(src)}/public/basic.ics`;
      try {
        const res = await fetch(icsUrl, { signal: AbortSignal.timeout(3500) });
        if (!res.ok) return;
        const text = await res.text();
        allEvents.push(...parseIcsEvents(text));
      } catch {
        // ignore network/timeout errors gracefully
      }
    }),
  );

  return allEvents
    .filter((ev) => {
      const endMs = ev.end ? new Date(ev.end).getTime() : new Date(ev.start).getTime();
      return endMs >= now - 24 * 60 * 60 * 1000;
    })
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, limit);
}
