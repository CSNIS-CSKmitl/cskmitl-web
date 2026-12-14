import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "$lib/server/pocketbase";
import { jsonErrorResponse } from "$lib/server/error";
import { mapAnnouncementPopup } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb, locals.requestId));
    const records = await pb.collection("popups").getFullList({
      ...(all ? {} : { filter: "is_active = true" }),
    });
    return json(records.map(mapAnnouncementPopup));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/popups GET",
      status: 503,
      code: "POPUPS_FETCH_FAILED",
      message: "ไม่สามารถโหลดข้อมูล Popup ได้",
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
    const record = await pb.collection("popups").create(formData);
    return json(mapAnnouncementPopup(record));
  } catch (err: any) {
    return jsonErrorResponse({
      err,
      context: "api/popups POST",
      status: err?.status || 400,
      code: "POPUP_CREATE_FAILED",
      message: "สร้าง Popup ไม่สำเร็จ",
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
    const record = await pb.collection("popups").update(id, formData);
    return json(mapAnnouncementPopup(record));
  } catch (err: any) {
    return jsonErrorResponse({
      err,
      context: "api/popups PATCH",
      status: err?.status || 400,
      code: "POPUP_UPDATE_FAILED",
      message: "อัปเดต Popup ไม่สำเร็จ",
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
    await pb.collection("popups").delete(id);
    return json({ ok: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/popups DELETE",
      status: 400,
      code: "POPUP_DELETE_FAILED",
      message: "ลบ Popup ไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
