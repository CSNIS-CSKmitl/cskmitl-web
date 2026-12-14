import type { PageServerLoad } from "./$types";
import { mapNewsArticle } from "$lib/server/cms";

export const load: PageServerLoad = async ({ locals }) => {
  const events = await locals.pb
    .collection("news")
    .getList(1, 20, {
      filter: 'is_published = true && category = "กิจกรรม"',
      sort: "event_start,-published_at",
    })
    .then((res) => res.items.map(mapNewsArticle))
    .catch(() => []);

  return { events };
};
