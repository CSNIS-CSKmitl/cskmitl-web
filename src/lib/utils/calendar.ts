export function buildGoogleCalendarUrl(params: {
  title: string;
  start?: string | null;
  end?: string | null;
  location?: string | null;
  details?: string | null;
}): string {
  const url = new URL("https://calendar.google.com/calendar/render");
  url.searchParams.set("action", "TEMPLATE");
  url.searchParams.set("text", params.title);

  if (params.start) {
    const startDate = new Date(params.start);
    if (!Number.isNaN(startDate.getTime())) {
      const endDate = params.end ? new Date(params.end) : new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
      const validEnd = !Number.isNaN(endDate.getTime()) ? endDate : new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
      const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
      url.searchParams.set("dates", `${fmt(startDate)}/${fmt(validEnd)}`);
    }
  }

  if (params.location) url.searchParams.set("location", params.location);
  if (params.details) url.searchParams.set("details", params.details);

  return url.toString();
}
