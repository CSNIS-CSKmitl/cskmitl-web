import type { PageServerLoad } from "./$types";
import { mapNewsArticle } from "#lib/server/cms";
import { logError } from "#lib/server/error";

export const load: PageServerLoad = async ({ locals }) => {
  const articles = await locals.pb
    .collection("news")
    .getFullList({
      filter: "is_published = true",
      sort: "-is_pinned,-published_at",
    })
    .then((res) => res.map(mapNewsArticle))
    .catch((err) => {
      logError(err, {
        context: "news.list",
        requestId: locals.requestId,
        status: 503,
        code: "NEWS_FETCH_FAILED",
      });
      return [];
    });

  return { articles };
};
