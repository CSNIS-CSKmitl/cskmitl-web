import type { PageServerLoad } from "./$types";
import { mapAnnouncementPopup, mapHeroSlide, mapNewsArticle } from "$lib/server/cms";

export const load: PageServerLoad = async ({ locals }) => {
  const pb = locals.pb;

  const [slides, news, upcomingEvents, services, passionGroups, popup] = await Promise.all([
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
      .getList(1, 4, {
        filter: 'is_published = true && category = "กิจกรรม"',
        sort: "event_start,-published_at",
      })
      .then((res) => res.items.map(mapNewsArticle))
      .catch(() => []),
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
      .then((res) => ({ items: res.items, total: res.totalItems }))
      .catch(() => ({ items: [], total: 0 })),
    pb
      .collection("popups")
      .getList(1, 1, { filter: "is_active = true", sort: "-created" })
      .then((res) => (res.items[0] ? mapAnnouncementPopup(res.items[0]) : null))
      .catch(() => null),
  ]);

  return {
    slides,
    news,
    upcomingEvents,
    servicesCount: services.total,
    featuredServices: services.items,
    passionGroupsCount: passionGroups.total,
    featuredGroups: passionGroups.items,
    popup,
  };
};
