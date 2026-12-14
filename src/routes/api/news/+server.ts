import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId, apiError } from "$lib/server/pocketbase";
import { mapNewsArticle, sanitizeFilterValue } from "$lib/server/cms";
import { insertGoogleCalendarEvent } from "$lib/server/gcal";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb));
    const category = url.searchParams.get("category")?.trim() || "";

    const filters: string[] = [];
    if (!all) filters.push("is_published = true");
    if (category && category !== "ทั้งหมด") {
      filters.push(`category = "${sanitizeFilterValue(category)}"`);
    }

    const records = await pb.collection("news").getFullList({
      sort: "-is_pinned,-published_at",
      ...(filters.length ? { filter: filters.join(" && ") } : {}),
    });
    return json(records.map(mapNewsArticle));
  } catch (err) {
    console.error("[api/news GET]", err);
    return json([]);
  }
};

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const POST: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const formData = await request.formData();
    const rawSlug = String(formData.get("slug") || "").trim();
    if (rawSlug) {
      formData.set("slug", sanitizeSlug(rawSlug) || `news-${Date.now().toString(36)}`);
    } else {
      const title = String(formData.get("title") || "news");
      const slug = `${sanitizeSlug(title).slice(0, 48)}-${Date.now().toString(36)}`;
      formData.set("slug", slug || `news-${Date.now().toString(36)}`);
    }
    const record = await pb.collection("news").create(formData);
    const mapped = mapNewsArticle(record);
    let gcal_synced = false;
    if (mapped.category === "กิจกรรม" && mapped.is_published && mapped.event_start) {
      gcal_synced = await insertGoogleCalendarEvent({
        title: mapped.title,
        start: mapped.event_start,
        end: mapped.event_end,
        location: mapped.event_location,
        description: mapped.summary,
      });
    }
    return json({ ...mapped, gcal_synced });
  } catch (err) {
    return apiError("api/news POST", err, "Create failed");
  }
};

export const PATCH: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const formData = await request.formData();
    const id = String(formData.get("id") || "");
    if (!id) return json({ error: "Missing id" }, { status: 400 });
    formData.delete("id");
    const rawSlug = String(formData.get("slug") || "").trim();
    if (rawSlug) {
      formData.set("slug", sanitizeSlug(rawSlug) || id);
    }
    const record = await pb.collection("news").update(id, formData);
    return json(mapNewsArticle(record));
  } catch (err) {
    return apiError("api/news PATCH", err, "Update failed");
  }
};

export const DELETE: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const { id } = await request.json();
    await pb.collection("news").delete(id);
    return json({ ok: true });
  } catch (err) {
    return apiError("api/news DELETE", err, "Delete failed");
  }
};
