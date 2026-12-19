import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { mapNewsArticle } from "$lib/server/cms";
import { logError } from "$lib/server/error";

export const load: PageServerLoad = async ({ locals, params }) => {
  const slug = String(params.slug || "").trim();
  try {
    const record = await locals.pb
      .collection("news")
      .getFirstListItem(
        locals.pb.filter("(slug = {:slug} || id = {:slug}) && is_published = true", { slug }),
      );
    return {
      article: mapNewsArticle(record),
    };
  } catch (err) {
    const pbStatus = (err as { status?: number })?.status;
    if (pbStatus === 0 || (typeof pbStatus === "number" && pbStatus >= 500)) {
      logError(err, {
        context: "news.detail",
        requestId: locals.requestId,
        status: 503,
        code: "NEWS_FETCH_FAILED",
        extra: { slug: params.slug },
      });
      throw error(503, {
        message: "ไม่สามารถโหลดข่าวสารได้ในขณะนี้",
        code: "NEWS_FETCH_FAILED",
        requestId: locals.requestId,
      });
    }
    throw error(404, {
      message: "ไม่พบข่าวสารที่ต้องการ",
      code: "NEWS_NOT_FOUND",
      requestId: locals.requestId,
    });
  }
};
