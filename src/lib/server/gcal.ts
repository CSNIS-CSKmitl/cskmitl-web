import { createSign } from "node:crypto";
import { env } from "$env/dynamic/private";
import { logError } from "$lib/server/error";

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
  } catch (err) {
    logError(err, {
      context: "gcal.parseEmbedUrl",
      status: 400,
      code: "INVALID_GCAL_EMBED_URL",
    });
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
      } catch (err) {
        logError(err, {
          context: "gcal.fetchIcsFeed",
          status: 503,
          code: "GCAL_ICS_FETCH_FAILED",
          extra: { source: src },
        });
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

interface ServiceAccountCreds {
  client_email: string;
  private_key: string;
}

async function getGoogleAccessToken(creds: ServiceAccountCreds): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: creds.client_email,
      scope: "https://www.googleapis.com/auth/calendar.events",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  ).toString("base64url");

  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${payload}`);
  const signature = signer.sign(creds.private_key, "base64url");
  const jwt = `${header}.${payload}.${signature}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    console.error("[gcal] OAuth token request failed:", tokenRes.status, await tokenRes.text());
    return null;
  }
  const tokenData = await tokenRes.json();
  return tokenData.access_token || null;
}

export async function insertGoogleCalendarEvent(params: {
  title: string;
  start: string;
  end?: string;
  location?: string;
  description?: string;
}): Promise<boolean> {
  const calendarId = env.GOOGLE_CALENDAR_ID?.trim();
  const rawJson = env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!calendarId || !rawJson || !params.start) return false;

  try {
    const creds = JSON.parse(rawJson) as ServiceAccountCreds;
    if (!creds.client_email || !creds.private_key) {
      console.error("[gcal] GOOGLE_SERVICE_ACCOUNT_JSON missing client_email or private_key");
      return false;
    }

    const accessToken = await getGoogleAccessToken(creds);
    if (!accessToken) return false;

    const startDate = new Date(params.start);
    if (Number.isNaN(startDate.getTime())) {
      console.error("[gcal] Invalid event start date:", params.start);
      return false;
    }
    const endDate = params.end
      ? new Date(params.end)
      : new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
    const validEnd = !Number.isNaN(endDate.getTime())
      ? endDate
      : new Date(startDate.getTime() + 2 * 60 * 60 * 1000);

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summary: params.title,
          location: params.location || undefined,
          description: params.description || undefined,
          start: { dateTime: startDate.toISOString(), timeZone: "Asia/Bangkok" },
          end: { dateTime: validEnd.toISOString(), timeZone: "Asia/Bangkok" },
        }),
      },
    );

    if (!res.ok) {
      console.error("[gcal] Calendar event insert failed:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[gcal] insertGoogleCalendarEvent error:", err);
    return false;
  }
}
