import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId, apiError } from "$lib/server/pocketbase";
import { getSiteSettings } from "$lib/server/cms";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  const settings = await getSiteSettings(pb);
  return json(settings);
};

export const PUT: RequestHandler = async ({ request }) => {
  const pb = pbFromRequest(request);
  if (!pb.authStore.isValid) return json({ error: "Unauthorized" }, { status: 401 });
  const actorId = await adminActorId(pb);
  if (!actorId) return json({ error: "Admin role required" }, { status: 403 });

  try {
    const payload = await request.json();
    const { id, ...data } = payload;
    if (id) {
      const updated = await pb.collection("site_settings").update(id, data);
      return json(updated);
    }
    const existing = await pb.collection("site_settings").getList(1, 1);
    if (existing.items[0]) {
      const updated = await pb.collection("site_settings").update(existing.items[0].id, data);
      return json(updated);
    }
    const created = await pb.collection("site_settings").create(data);
    return json(created);
  } catch (err) {
    return apiError("api/settings PUT", err, "Save settings failed");
  }
};
