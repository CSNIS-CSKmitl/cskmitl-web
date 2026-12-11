import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "$lib/server/pocketbase";
import { mapAnnouncementPopup } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb));
    const records = await pb.collection("popups").getFullList({
      ...(all ? {} : { filter: "is_active = true" }),
    });
    return json(records.map(mapAnnouncementPopup));
  } catch {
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
    const record = await pb.collection("popups").create(formData);
    return json(mapAnnouncementPopup(record));
  } catch (err: any) {
    const detail = err?.response?.message || err?.message || "Create failed";
    return json({ error: detail }, { status: err?.status || 400 });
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
    const record = await pb.collection("popups").update(id, formData);
    return json(mapAnnouncementPopup(record));
  } catch (err: any) {
    const detail = err?.response?.message || err?.message || "Update failed";
    return json({ error: detail }, { status: err?.status || 400 });
  }
};

export const DELETE: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const { id } = await request.json();
    await pb.collection("popups").delete(id);
    return json({ ok: true });
  } catch {
    return json({ error: "Delete failed" }, { status: 400 });
  }
};
