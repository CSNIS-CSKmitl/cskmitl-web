import type { PageServerLoad } from "./$types";
import { mapNewsArticle, mapStaffMember, sanitizeFilterValue } from "#lib/server/cms";
import { logError } from "#lib/server/error";

export const load: PageServerLoad = async ({ locals, url }) => {
  const q = url.searchParams.get("q")?.trim() || "";
  if (!q) {
    return { q: "", news: [], services: [], staff: [], passionGroups: [] };
  }

  const pb = locals.pb;
  const safeQ = sanitizeFilterValue(q);

  const [news, services, staff, passionGroups] = await Promise.all([
    pb
      .collection("news")
      .getList(1, 20, {
        filter: `is_published = true && (title ~ "${safeQ}" || summary ~ "${safeQ}" || category ~ "${safeQ}")`,
        sort: "-published_at",
      })
      .then((res) => res.items.map(mapNewsArticle))
      .catch((err) => {
        logError(err, { context: "search.news", requestId: locals.requestId, status: 503, code: "SEARCH_NEWS_FAILED" });
        return [];
      }),
    pb
      .collection("services")
      .getList(1, 20, {
        filter: `name ~ "${safeQ}" || description ~ "${safeQ}" || type ~ "${safeQ}"`,
        sort: "-created",
      })
      .then((res) => res.items as unknown as any[])
      .catch((err) => {
        logError(err, { context: "search.services", requestId: locals.requestId, status: 503, code: "SEARCH_SERVICES_FAILED" });
        return [] as any[];
      }),
    pb
      .collection("staff")
      .getList(1, 20, {
        filter: `is_active = true && (name ~ "${safeQ}" || name_en ~ "${safeQ}" || position ~ "${safeQ}" || research_interests ~ "${safeQ}")`,
        sort: "order,name",
      })
      .then((res) => res.items.map(mapStaffMember))
      .catch((err) => {
        logError(err, { context: "search.staff", requestId: locals.requestId, status: 503, code: "SEARCH_STAFF_FAILED" });
        return [];
      }),
    pb
      .collection("passion_group")
      .getList(1, 20, {
        filter: `id != "7uhcfkj5an632r8" && id != "000000000000006" && (name ~ "${safeQ}" || description ~ "${safeQ}")`,
        sort: "-created",
      })
      .then((res) => res.items)
      .catch((err) => {
        logError(err, { context: "search.passion_group", requestId: locals.requestId, status: 503, code: "SEARCH_PASSION_GROUPS_FAILED" });
        return [];
      }),
  ]);

  return { q, news, services, staff, passionGroups };
};
