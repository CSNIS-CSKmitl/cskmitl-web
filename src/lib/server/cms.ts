import type PocketBase from "pocketbase";
import type { AnnouncementPopup, HeroSlide, NewsArticle, SiteSettings, StaffMember } from "$lib/types";
import { logError } from "$lib/server/error";

export function pbFileUrl(collection: string, recordId: string, filename?: string): string {
  if (!filename) return "";
  return `/api/files/${encodeURIComponent(collection)}/${encodeURIComponent(recordId)}/${encodeURIComponent(filename)}`;
}

export function mapHeroSlide(record: any): HeroSlide {
  return {
    id: record.id,
    title: record.title ?? "",
    subtitle: record.subtitle ?? "",
    image: record.image ?? "",
    image_url: pbFileUrl("hero_slides", record.id, record.image),
    cta_text: record.cta_text ?? "",
    cta_url: record.cta_url ?? "",
    order: Number(record.order ?? 0),
    is_active: Boolean(record.is_active),
    created: record.created ?? "",
    updated: record.updated ?? "",
  };
}

export function mapNewsArticle(record: any): NewsArticle {
  return {
    id: record.id,
    title: record.title ?? "",
    slug: record.slug ?? record.id,
    summary: record.summary ?? "",
    content: record.content ?? "",
    cover_image: record.cover_image ?? "",
    cover_url: pbFileUrl("news", record.id, record.cover_image),
    category: record.category ?? "",
    is_pinned: Boolean(record.is_pinned),
    is_published: Boolean(record.is_published),
    published_at: record.published_at || record.created || "",
    event_start: record.event_start ?? "",
    event_end: record.event_end ?? "",
    event_location: record.event_location ?? "",
    created: record.created ?? "",
    updated: record.updated ?? "",
  };
}

export function mapStaffMember(record: any): StaffMember {
  return {
    id: record.id,
    name: record.name ?? "",
    name_en: record.name_en ?? "",
    position: record.position ?? "",
    role_type: record.role_type === "staff" ? "staff" : "faculty",
    email: record.email ?? "",
    phone: record.phone ?? "",
    research_interests: record.research_interests ?? "",
    avatar: record.avatar ?? "",
    avatar_url: pbFileUrl("staff", record.id, record.avatar),
    order: Number(record.order ?? 0),
    is_active: Boolean(record.is_active),
    created: record.created ?? "",
    updated: record.updated ?? "",
  };
}

export async function getSiteSettings(
  pb: PocketBase,
  requestId?: string,
): Promise<SiteSettings | null> {
  try {
    const records = await pb.collection("site_settings").getList(1, 1);
    const r = records.items[0];
    if (!r) return null;
    return {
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
    };
  } catch (err) {
    logError(err, {
      context: "cms.getSiteSettings",
      requestId,
      status: 503,
      code: "SETTINGS_FETCH_FAILED",
    });
    return null;
  }
}

export function mapAnnouncementPopup(record: any): AnnouncementPopup {
  return {
    id: record.id,
    title: record.title ?? "",
    subtitle: record.subtitle ?? "",
    image: record.image ?? "",
    image_url: pbFileUrl("popups", record.id, record.image),
    countdown_target: record.countdown_target ?? "",
    countdown_label: record.countdown_label ?? "",
    cta_text: record.cta_text ?? "",
    cta_url: record.cta_url ?? "",
    is_active: Boolean(record.is_active),
    created: record.created ?? "",
    updated: record.updated ?? "",
  };
}

export function sanitizeFilterValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').trim();
}
