import { json } from "@sveltejs/kit";
import { adminActorId, pbFromRequest, apiError } from "$lib/server/pocketbase";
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

export const GET: RequestHandler = async ({ request }) => {
  try {
    const pb = pbFromRequest(request);
    const expand = (await adminActorId(pb))
      ? "created_by,updated_by"
      : undefined;
    const records = await pb
      .collection("passion_group")
      .getFullList({ sort: "-created", ...(expand ? { expand } : {}) });
    return json(records.map(mapPassionGroup));
  } catch (err) {
    return apiError("api/passion-group GET", err, "Passion Group unavailable", 503);
  }
};

export const POST: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid)
    return json({ error: "Admin role required" }, { status: 403 });
  try {
    const actorId = await adminActorId(pb);
    if (!actorId)
      return json({ error: "Admin role required" }, { status: 403 });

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
    return apiError("api/passion-group POST", err, "Create failed");
  }
};

export const PATCH: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid)
    return json({ error: "Unauthorized" }, { status: 401 });
  try {
    const actorId = await adminActorId(pb);
    if (!actorId)
      return json({ error: "Admin role required" }, { status: 403 });

    const contentType = request.headers.get("content-type") || "";
    let record: any;
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const id = String(formData.get("id") || "");
      if (!id) return json({ error: "Missing id" }, { status: 400 });
      formData.delete("id");
      formData.set("updated_by", actorId);
      record = await pb.collection("passion_group").update(id, formData);
    } else {
      const { id, ...data } = await request.json();
      record = await pb
        .collection("passion_group")
        .update(id, { ...data, updated_by: actorId });
    }
    return json(mapPassionGroup(record));
  } catch (err) {
    return apiError("api/passion-group PATCH", err, "Update failed");
  }
};

export const DELETE: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid)
    return json({ error: "Unauthorized" }, { status: 401 });
  try {
    const actorId = await adminActorId(pb);
    if (!actorId)
      return json({ error: "Admin role required" }, { status: 403 });

    const { id } = await request.json();
    await pb.collection("passion_group").delete(id);
    return json({ ok: true });
  } catch (err) {
    return apiError("api/passion-group DELETE", err, "Delete failed");
  }
};
