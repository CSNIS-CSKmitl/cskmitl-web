import type { RequestHandler } from "./$types";
import { env } from "$env/dynamic/private";
import { jsonErrorResponse } from "$lib/server/error";

const ALLOWED_COLLECTIONS = new Set(["hero_slides", "news", "staff", "popups", "passion_group", "users"]);

export const GET: RequestHandler = async ({ params, url, fetch, locals }) => {
  const { collection, id, filename } = params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return jsonErrorResponse({
      status: 404,
      code: "COLLECTION_NOT_ALLOWED",
      message: "Collection not found",
      requestId: locals.requestId,
    });
  }

  const base = (env.POCKETBASE_URL || "http://127.0.0.1:8090").replace(/\/$/, "");
  const thumb = url.searchParams.get("thumb");
  const target = new URL(
    `${base}/api/files/${encodeURIComponent(collection)}/${encodeURIComponent(id)}/${encodeURIComponent(filename)}`,
  );
  if (thumb) target.searchParams.set("thumb", thumb);

  try {
    const upstream = await fetch(target.toString());
    if (!upstream.ok) {
      return jsonErrorResponse({
        status: upstream.status,
        code: upstream.status === 404 ? "FILE_NOT_FOUND" : "FILE_UPSTREAM_ERROR",
        message: "File not found",
        requestId: locals.requestId,
      });
    }
    const headers = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    headers.set("cache-control", "public, max-age=3600");
    return new Response(upstream.body, { status: 200, headers });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/files GET",
      status: 503,
      code: "FILE_PROXY_UNAVAILABLE",
      message: "File service unavailable",
      requestId: locals.requestId,
    });
  }
};
