import type { RequestHandler } from "./$types";
import { logError } from "$lib/server/error";

export const GET: RequestHandler = async ({ locals, url }) => {
  const origin = url.origin;
  const staticPaths = ["/", "/news", "/calendar", "/about", "/services", "/passion-group", "/contact"];

  let newsSlugs: { slug: string; updated?: string }[] = [];
  try {
    const records = await locals.pb.collection("news").getFullList({
      filter: "is_published = true",
      fields: "slug,id,updated",
    });
    newsSlugs = records.map((r) => ({
      slug: r.slug || r.id,
      updated: r.updated,
    }));
  } catch (err) {
    logError(err, {
      context: "sitemap.xml.news",
      requestId: locals.requestId,
      status: 503,
      code: "SITEMAP_NEWS_FETCH_FAILED",
    });
    newsSlugs = [];
  }

  const urls = [
    ...staticPaths.map(
      (path) => `  <url><loc>${origin}${path}</loc><changefreq>daily</changefreq></url>`,
    ),
    ...newsSlugs.map(
      (n) =>
        `  <url><loc>${origin}/news/${encodeURIComponent(n.slug)}</loc>${
          n.updated ? `<lastmod>${new Date(n.updated).toISOString()}</lastmod>` : ""
        }</url>`,
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
