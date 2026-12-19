import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "#lib/server/pocketbase";
import { jsonErrorResponse } from "#lib/server/error";
import { mapHeroSlide } from "#lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb, locals.requestId));
    const records = await pb.collection("hero_slides").getFullList({
      sort: "order",
      ...(all ? {} : { filter: "is_active = true" }),
    });
    return json(records.map(mapHeroSlide));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/hero GET",
      status: 503,
      code: "HERO_FETCH_FAILED",
      message: "ไม่สามารถโหลดข้อมูล Hero Slider ได้",
      requestId: locals.requestId,
    });
  }
};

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
    const record = await pb.collection("hero_slides").create(formData);
    return json(mapHeroSlide(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/hero POST",
      status: 400,
      code: "HERO_CREATE_FAILED",
      message: "สร้าง Hero Slide ไม่สำเร็จ",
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
    const record = await pb.collection("hero_slides").update(id, formData);
    return json(mapHeroSlide(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/hero PATCH",
      status: 400,
      code: "HERO_UPDATE_FAILED",
      message: "อัปเดต Hero Slide ไม่สำเร็จ",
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
    await pb.collection("hero_slides").delete(id);
    return json({ ok: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/hero DELETE",
      status: 400,
      code: "HERO_DELETE_FAILED",
      message: "ลบ Hero Slide ไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
