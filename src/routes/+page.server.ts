import type { PageServerLoad } from "./$types";
import { getSiteSettings, mapAnnouncementPopup, mapHeroSlide, mapNewsArticle, pbFileUrl } from "$lib/server/cms";
import { fetchUpcomingGoogleCalendarEvents, type CalendarEvent } from "$lib/server/gcal";

export const load: PageServerLoad = async ({ locals }) => {
  const pb = locals.pb;
  const settings = await getSiteSettings(pb);

  const [slides, news, newsEvents, gcalEvents, services, passionGroups, popup] = await Promise.all([
    pb
      .collection("hero_slides")
      .getFullList({ filter: "is_active = true", sort: "order" })
      .then((res) => res.map(mapHeroSlide))
      .catch(() => []),
    pb
      .collection("news")
      .getList(1, 4, {
        filter: "is_published = true",
        sort: "-is_pinned,-published_at",
      })
      .then((res) => res.items.map(mapNewsArticle))
      .catch(() => []),
    pb
      .collection("news")
      .getList(1, 8, {
        filter: 'is_published = true && category = "กิจกรรม"',
        sort: "event_start,-published_at",
      })
      .then((res) => res.items.map(mapNewsArticle))
      .catch(() => []),
    fetchUpcomingGoogleCalendarEvents(settings?.calendar_embed_url, 12),
    pb
      .collection("services")
      .getList(1, 4, { sort: "-created" })
      .then((res) => ({ items: res.items as unknown as any[], total: res.totalItems }))
      .catch(() => ({ items: [] as any[], total: 0 })),
    pb
      .collection("passion_group")
      .getList(1, 4, {
        filter: 'id != "7uhcfkj5an632r8" && id != "000000000000006"',
        sort: "-created",
      })
      .then((res) => ({
        items: res.items.map((record: any) => {
          const fileUrl = record.image
            ? pbFileUrl("passion_group", record.id, record.image)
            : "";
          return {
            ...record,
            image_url: fileUrl || record.image_url || "",
          };
        }),
        total: res.totalItems,
      }))
      .catch(() => ({ items: [], total: 0 })),
    pb
      .collection("popups")
      .getList(1, 1, { filter: "is_active = true", sort: "-created" })
      .then((res) => (res.items[0] ? mapAnnouncementPopup(res.items[0]) : null))
      .catch(() => null),
  ]);

  const mergedEvents: CalendarEvent[] = [
    ...gcalEvents,
    ...newsEvents.map((n) => ({
      id: n.id,
      title: n.title,
      start: n.event_start || n.published_at,
      end: n.event_end,
      location: n.event_location,
      description: n.summary,
      url: `/news/${encodeURIComponent(n.slug.includes("/") ? n.id : n.slug)}`,
      source: "news" as const,
    })),
  ]
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 12);

  return {
    slides,
    news,
    upcomingEvents: mergedEvents,
    servicesCount: services.total,
    featuredServices: services.items,
    passionGroupsCount: passionGroups.total,
    featuredGroups: passionGroups.items,
    popup,
  };
};
