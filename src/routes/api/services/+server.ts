import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "#lib/server/pocketbase";
import { jsonErrorResponse } from "#lib/server/error";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const expand = (await adminActorId(pb, locals.requestId))
      ? "created_by,updated_by"
      : undefined;
    const records = await pb
      .collection("services")
      .getFullList({ sort: "-created", ...(expand ? { expand } : {}) });
    return json(records);
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/services GET",
      status: 503,
      code: "SERVICES_FETCH_FAILED",
      message: "ไม่สามารถโหลดข้อมูลบริการได้",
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
  try {
    const actorId = await adminActorId(pb, locals.requestId);
    if (!actorId) {
      return jsonErrorResponse({
        status: 403,
        code: "FORBIDDEN",
        message: "Admin role required",
        requestId: locals.requestId,
      });
    }
    const data = await request.json();
    return json(
      await pb
        .collection("services")
        .create({ ...data, created_by: actorId, updated_by: actorId }),
    );
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/services POST",
      status: 400,
      code: "SERVICE_CREATE_FAILED",
      message: "สร้างบริการไม่สำเร็จ",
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
  try {
    const actorId = await adminActorId(pb, locals.requestId);
    if (!actorId) {
      return jsonErrorResponse({
        status: 403,
        code: "FORBIDDEN",
        message: "Admin role required",
        requestId: locals.requestId,
      });
    }

    const { id, ...data } = await request.json();
    if (!id) {
      return jsonErrorResponse({
        status: 400,
        code: "MISSING_ID",
        message: "Missing id",
        requestId: locals.requestId,
      });
    }
    return json(
      await pb
        .collection("services")
        .update(id, { ...data, updated_by: actorId }),
    );
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/services PATCH",
      status: 400,
      code: "SERVICE_UPDATE_FAILED",
      message: "อัปเดตบริการไม่สำเร็จ",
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
  try {
    const actorId = await adminActorId(pb, locals.requestId);
    if (!actorId) {
      return jsonErrorResponse({
        status: 403,
        code: "FORBIDDEN",
        message: "Admin role required",
        requestId: locals.requestId,
      });
    }

    const { id } = await request.json();
    if (!id) {
      return jsonErrorResponse({
        status: 400,
        code: "MISSING_ID",
        message: "Missing id",
        requestId: locals.requestId,
      });
    }
    await pb.collection("services").delete(id);
    return json({ ok: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/services DELETE",
      status: 400,
      code: "SERVICE_DELETE_FAILED",
      message: "ลบบริการไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
