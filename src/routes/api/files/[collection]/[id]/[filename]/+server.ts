import type { RequestHandler } from "./$types";
import { env } from "$env/dynamic/private";

const ALLOWED_COLLECTIONS = new Set(["hero_slides", "news", "staff", "popups", "passion_group", "users"]);

export const GET: RequestHandler = async ({ params, url, fetch }) => {
  const { collection, id, filename } = params;
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return new Response("Not found", { status: 404 });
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
      return new Response("File not found", { status: upstream.status });
    }
    const headers = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);
    headers.set("cache-control", "public, max-age=3600");
    return new Response(upstream.body, { status: 200, headers });
  } catch {
    return new Response("Upstream unavailable", { status: 503 });
  }
};
