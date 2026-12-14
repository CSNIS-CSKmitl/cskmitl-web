import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId, apiError } from "$lib/server/pocketbase";
import { mapStaffMember } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb));
    const records = await pb.collection("staff").getFullList({
      sort: "order,name",
      ...(all ? {} : { filter: "is_active = true" }),
    });
    return json(records.map(mapStaffMember));
  } catch (err) {
    console.error("[api/staff GET]", err);
    return json([]);
  }
};

export const POST: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const formData = await request.formData();
    const record = await pb.collection("staff").create(formData);
    return json(mapStaffMember(record));
  } catch (err) {
    return apiError("api/staff POST", err, "Create failed");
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
    const record = await pb.collection("staff").update(id, formData);
    return json(mapStaffMember(record));
  } catch (err) {
    return apiError("api/staff PATCH", err, "Update failed");
  }
};

export const DELETE: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const { id } = await request.json();
    await pb.collection("staff").delete(id);
    return json({ ok: true });
  } catch (err) {
    return apiError("api/staff DELETE", err, "Delete failed");
  }
};
