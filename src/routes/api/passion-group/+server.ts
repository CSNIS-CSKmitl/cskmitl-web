import { json } from "@sveltejs/kit";
import { adminActorId, pbFromRequest } from "$lib/server/pocketbase";
import { jsonErrorResponse } from "$lib/server/error";
import { pbFileUrl } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

function mapPassionGroup(record: any) {
  const fileUrl = record.image
    ? pbFileUrl("passion_group", record.id, record.image)
    : "";
  return {
    ...record,
    image_url: fileUrl || record.image_url || "",
  };
}

export const GET: RequestHandler = async ({ request, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const expand = (await adminActorId(pb, locals.requestId))
      ? "created_by,updated_by"
      : undefined;
    const records = await pb
      .collection("passion_group")
      .getFullList({ sort: "-created", ...(expand ? { expand } : {}) });
    return json(records.map(mapPassionGroup));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/passion-group GET",
      status: 503,
      code: "PASSION_GROUP_FETCH_FAILED",
      message: "ไม่สามารถโหลดข้อมูล Passion Group ได้",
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

    const contentType = request.headers.get("content-type") || "";
    let record: any;
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      formData.set("created_by", actorId);
      formData.set("updated_by", actorId);
      record = await pb.collection("passion_group").create(formData);
    } else {
      const data = await request.json();
      record = await pb
        .collection("passion_group")
        .create({ ...data, created_by: actorId, updated_by: actorId });
    }
    return json(mapPassionGroup(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/passion-group POST",
      status: 400,
      code: "PASSION_GROUP_CREATE_FAILED",
      message: "สร้าง Passion Group ไม่สำเร็จ",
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

    const contentType = request.headers.get("content-type") || "";
    let record: any;
    if (contentType.includes("multipart/form-data")) {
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
      formData.set("updated_by", actorId);
      record = await pb.collection("passion_group").update(id, formData);
    } else {
      const { id, ...data } = await request.json();
      if (!id) {
        return jsonErrorResponse({
          status: 400,
          code: "MISSING_ID",
          message: "Missing id",
          requestId: locals.requestId,
        });
      }
      record = await pb
        .collection("passion_group")
        .update(id, { ...data, updated_by: actorId });
    }
    return json(mapPassionGroup(record));
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/passion-group PATCH",
      status: 400,
      code: "PASSION_GROUP_UPDATE_FAILED",
      message: "อัปเดต Passion Group ไม่สำเร็จ",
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
    await pb.collection("passion_group").delete(id);
    return json({ ok: true });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/passion-group DELETE",
      status: 400,
      code: "PASSION_GROUP_DELETE_FAILED",
      message: "ลบ Passion Group ไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
