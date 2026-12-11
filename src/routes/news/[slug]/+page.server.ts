import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { mapNewsArticle, sanitizeFilterValue } from "$lib/server/cms";

export const load: PageServerLoad = async ({ locals, params }) => {
  const slug = sanitizeFilterValue(params.slug);
  try {
    const record = await locals.pb
      .collection("news")
      .getFirstListItem(`(slug = "${slug}" || id = "${slug}") && is_published = true`);
    return {
      article: mapNewsArticle(record),
    };
  } catch {
    throw error(404, "ไม่พบข่าวสารที่ต้องการ");
  }
};
