import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "$lib/server/pocketbase";
import { mapHeroSlide } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, url }) => {
  try {
    const pb = pbFromRequest(request);
    const all = url.searchParams.get("all") === "1" && Boolean(await adminActorId(pb));
    const records = await pb.collection("hero_slides").getFullList({
      sort: "order,-created",
      ...(all ? {} : { filter: "is_active = true" }),
    });
    return json(records.map(mapHeroSlide));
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
    const record = await pb.collection("hero_slides").create(formData);
    return json(mapHeroSlide(record));
  } catch {
    return json({ error: "Create failed" }, { status: 400 });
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
    const record = await pb.collection("hero_slides").update(id, formData);
    return json(mapHeroSlide(record));
  } catch {
    return json({ error: "Update failed" }, { status: 400 });
  }
};

export const DELETE: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const { id } = await request.json();
    await pb.collection("hero_slides").delete(id);
    return json({ ok: true });
  } catch {
    return json({ error: "Delete failed" }, { status: 400 });
  }
};
