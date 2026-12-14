import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "$lib/server/pocketbase";
import { jsonErrorResponse } from "$lib/server/error";
import { mapNewsArticle, sanitizeFilterValue } from "$lib/server/cms";
import { insertGoogleCalendarEvent } from "$lib/server/gcal";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb, locals.requestId));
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
    return jsonErrorResponse({
      err,
      context: "api/news GET",
      status: 503,
      code: "NEWS_FETCH_FAILED",
      message: "ไม่สามารถโหลดข้อมูลข่าวสารได้",
      requestId: locals.requestId,
    });
  }
};

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const POST: RequestHandler = async ({ request, locals }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) {
    return jsonErrorResponse({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
      requestId: locals.requestId,
    });
  }
  const actorId = await adminActorId(pb, locals.requestId);
  if (!actorId) {
    return jsonErrorResponse({
      status: 403,
      code: "FORBIDDEN",
      message: "Admin role required",
      requestId: locals.requestId,
    });
  }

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
    return jsonErrorResponse({
      err,
      context: "api/news POST",
      status: 400,
      code: "NEWS_CREATE_FAILED",
      message: "สร้างข่าวสารไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};

export const PATCH: RequestHandler = async ({ request, locals }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) {
    return jsonErrorResponse({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
      requestId: locals.requestId,
    });
  }
  const actorId = await adminActorId(pb, locals.requestId);
  if (!actorId) {
    return jsonErrorResponse({
      status: 403,
      code: "FORBIDDEN",
      message: "Admin role required",
      requestId: locals.requestId,
    });
  }

  try {
    const formData = await request.formData();
    const id = String(formData.get("id") || "");
    if (!id) {
      return jsonErrorResponse({
        status: 400,
        code: "MISSING_ID",
        message: "Missing id",
        requestId: locals.requestId,
      });
    }
    formData.delete("id");
    const rawSlug = String(formData.get("slug") || "").trim();
    if (rawSlug) {
      formData.set("slug", sanitizeSlug(rawSlug) || id);
    }
    const record = await pb.collection("news").update(id, formData);
    return json(mapNewsArticle(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/news PATCH",
      status: 400,
      code: "NEWS_UPDATE_FAILED",
      message: "อัปเดตข่าวสารไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};

export const DELETE: RequestHandler = async ({ request, locals }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) {
    return jsonErrorResponse({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
      requestId: locals.requestId,
    });
  }
  const actorId = await adminActorId(pb, locals.requestId);
  if (!actorId) {
    return jsonErrorResponse({
      status: 403,
      code: "FORBIDDEN",
      message: "Admin role required",
      requestId: locals.requestId,
    });
  }

  try {
    const { id } = await request.json();
    if (!id) {
      return jsonErrorResponse({
        status: 400,
        code: "MISSING_ID",
        message: "Missing id",
        requestId: locals.requestId,
      });
    }
    await pb.collection("news").delete(id);
    return json({ ok: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/news DELETE",
      status: 400,
      code: "NEWS_DELETE_FAILED",
      message: "ลบข่าวสารไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
