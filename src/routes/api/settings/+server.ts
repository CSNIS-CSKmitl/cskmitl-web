import { json } from "@sveltejs/kit";
import { pbFromRequest, adminActorId } from "#lib/server/pocketbase";
import { jsonErrorResponse } from "#lib/server/error";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request, locals }) => {
  try {
    const pb = pbFromRequest(request);
    const records = await pb.collection("site_settings").getList(1, 1);
    const r = records.items[0];
    if (!r) return json(null);
    return json({
      id: r.id,
      site_name: r.site_name ?? "",
      site_subtitle: r.site_subtitle ?? "",
      hero_badge: r.hero_badge ?? "",
      about_title: r.about_title ?? "",
      about_description: r.about_description ?? "",
      about_vision: r.about_vision ?? "",
      about_mission: r.about_mission ?? "",
      contact_address: r.contact_address ?? "",
      contact_phone: r.contact_phone ?? "",
      contact_email: r.contact_email ?? "",
      contact_map_url: r.contact_map_url ?? "",
      contact_hours: r.contact_hours ?? "",
      facebook_url: r.facebook_url ?? "",
      youtube_url: r.youtube_url ?? "",
      instagram_url: r.instagram_url ?? "",
      github_url: r.github_url ?? "",
      calendar_embed_url: r.calendar_embed_url ?? "",
      footer_note: r.footer_note ?? "",
    });
  } catch (err) {
    return jsonErrorResponse({
      err,
      context: "api/settings GET",
      status: 503,
      code: "SETTINGS_FETCH_FAILED",
      message: "ไม่สามารถโหลดการตั้งค่าเว็บไซต์ได้",
      requestId: locals.requestId,
    });
  }
};

export const PUT: RequestHandler = async ({ request, locals }) => {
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
    return jsonErrorResponse({
      err,
      context: "api/settings PUT",
      status: 400,
      code: "SETTINGS_SAVE_FAILED",
      message: "บันทึกการตั้งค่าไม่สำเร็จ",
      requestId: locals.requestId,
    });
  }
};
