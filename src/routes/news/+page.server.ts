import type { PageServerLoad } from "./$types";
import { mapNewsArticle } from "$lib/server/cms";

export const load: PageServerLoad = async ({ locals }) => {
  const articles = await locals.pb
    .collection("news")
    .getFullList({
      filter: "is_published = true",
      sort: "-is_pinned,-published_at,-created",
    })
    .then((res) => res.map(mapNewsArticle))
    .catch(() => []);

  return { articles };
};
