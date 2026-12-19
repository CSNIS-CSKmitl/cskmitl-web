import { json } from "@sveltejs/kit";
import { pbFromRequest } from "#lib/server/pocketbase";
import { jsonErrorResponse, logError } from "#lib/server/error";
import { mapNewsArticle, mapStaffMember, sanitizeFilterValue } from "#lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url, locals }) => {
  const q = url.searchParams.get("q")?.trim() || "";
  if (!q) {
    return json({ news: [], services: [], staff: [], passionGroups: [] });
  }

  const pb = pbFromRequest(request);
  const safeQ = sanitizeFilterValue(q);
  let failures = 0;

  const [news, services, staff, passionGroups] = await Promise.all([
    pb
      .collection("news")
      .getList(1, 20, {
        filter: `is_published = true && (title ~ "${safeQ}" || summary ~ "${safeQ}" || category ~ "${safeQ}")`,
        sort: "-published_at",
      })
      .then((res) => res.items.map(mapNewsArticle))
      .catch((err) => {
        failures++;
        logError(err, {
          context: "api/search.news",
          requestId: locals.requestId,
          status: 503,
          code: "SEARCH_NEWS_FAILED",
        });
        return [];
      }),
    pb
      .collection("services")
      .getList(1, 20, {
        filter: `name ~ "${safeQ}" || description ~ "${safeQ}" || type ~ "${safeQ}"`,
        sort: "-created",
      })
      .then((res) => res.items)
      .catch((err) => {
        failures++;
        logError(err, {
          context: "api/search.services",
          requestId: locals.requestId,
          status: 503,
          code: "SEARCH_SERVICES_FAILED",
        });
        return [];
      }),
    pb
      .collection("staff")
      .getList(1, 20, {
        filter: `is_active = true && (name ~ "${safeQ}" || name_en ~ "${safeQ}" || position ~ "${safeQ}" || research_interests ~ "${safeQ}")`,
        sort: "order,name",
      })
      .then((res) => res.items.map(mapStaffMember))
      .catch((err) => {
        failures++;
        logError(err, {
          context: "api/search.staff",
          requestId: locals.requestId,
          status: 503,
          code: "SEARCH_STAFF_FAILED",
        });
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
        failures++;
        logError(err, {
          context: "api/search.passion_group",
          requestId: locals.requestId,
          status: 503,
          code: "SEARCH_PASSION_GROUPS_FAILED",
        });
        return [];
      }),
  ]);

  if (failures === 4) {
    return jsonErrorResponse({
      status: 503,
      code: "SEARCH_UNAVAILABLE",
      message: "ไม่สามารถค้นหาข้อมูลได้ในขณะนี้",
      requestId: locals.requestId,
    });
  }

  return json({ news, services, staff, passionGroups });
};
