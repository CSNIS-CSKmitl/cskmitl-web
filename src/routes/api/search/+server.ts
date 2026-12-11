import { json } from "@sveltejs/kit";
import { pbFromRequest } from "$lib/server/pocketbase";
import { mapNewsArticle, mapStaffMember, sanitizeFilterValue } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url }) => {
  const q = url.searchParams.get("q")?.trim() || "";
  if (!q) {
    return json({ news: [], services: [], staff: [], passionGroups: [] });
  }

  const pb = pbFromRequest(request);
  const safeQ = sanitizeFilterValue(q);

  const [news, services, staff, passionGroups] = await Promise.all([
    pb
      .collection("news")
      .getList(1, 20, {
        filter: `is_published = true && (title ~ "${safeQ}" || summary ~ "${safeQ}" || category ~ "${safeQ}")`,
        sort: "-published_at",
      })
      .then((res) => res.items.map(mapNewsArticle))
      .catch(() => []),
    pb
      .collection("services")
      .getList(1, 20, {
        filter: `name ~ "${safeQ}" || description ~ "${safeQ}" || type ~ "${safeQ}"`,
        sort: "-created",
      })
      .then((res) => res.items)
      .catch(() => []),
    pb
      .collection("staff")
      .getList(1, 20, {
        filter: `is_active = true && (name ~ "${safeQ}" || name_en ~ "${safeQ}" || position ~ "${safeQ}" || research_interests ~ "${safeQ}")`,
        sort: "order,name",
      })
      .then((res) => res.items.map(mapStaffMember))
      .catch(() => []),
    pb
      .collection("passion_group")
      .getList(1, 20, {
        filter: `id != "7uhcfkj5an632r8" && id != "000000000000006" && (name ~ "${safeQ}" || description ~ "${safeQ}")`,
        sort: "-created",
      })
      .then((res) => res.items)
      .catch(() => []),
  ]);

  return json({ news, services, staff, passionGroups });
};
