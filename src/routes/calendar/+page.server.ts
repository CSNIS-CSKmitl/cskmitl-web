import type { PageServerLoad } from "./$types";
import { mapNewsArticle } from "#lib/server/cms";
import { logError } from "#lib/server/error";

export const load: PageServerLoad = async ({ locals }) => {
  const events = await locals.pb
    .collection("news")
    .getList(1, 20, {
      filter: 'is_published = true && category = "กิจกรรม"',
      sort: "event_start,-published_at",
    })
    .then((res) => res.items.map(mapNewsArticle))
    .catch((err) => {
      logError(err, {
        context: "calendar.events",
        requestId: locals.requestId,
        status: 503,
        code: "EVENTS_FETCH_FAILED",
      });
      return [];
    });

  return { events };
};
