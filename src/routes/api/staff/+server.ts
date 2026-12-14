import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "$lib/server/pocketbase";
import { jsonErrorResponse } from "$lib/server/error";
import { mapStaffMember } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb, locals.requestId));
    const records = await pb.collection("staff").getFullList({
      sort: "order,name",
      ...(all ? {} : { filter: "is_active = true" }),
    });
    return json(records.map(mapStaffMember));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/staff GET",
      status: 503,
      code: "STAFF_FETCH_FAILED",
      message: "ไม่สามารถโหลดข้อมูลบุคลากรได้",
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
    const record = await pb.collection("staff").create(formData);
    return json(mapStaffMember(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/staff POST",
      status: 400,
      code: "STAFF_CREATE_FAILED",
      message: "เพิ่มข้อมูลบุคลากรไม่สำเร็จ",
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
    const record = await pb.collection("staff").update(id, formData);
    return json(mapStaffMember(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/staff PATCH",
      status: 400,
      code: "STAFF_UPDATE_FAILED",
      message: "อัปเดตข้อมูลบุคลากรไม่สำเร็จ",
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
    await pb.collection("staff").delete(id);
    return json({ ok: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/staff DELETE",
      status: 400,
      code: "STAFF_DELETE_FAILED",
      message: "ลบข้อมูลบุคลากรไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
