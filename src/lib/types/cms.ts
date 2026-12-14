export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  image_url?: string;
  cta_text: string;
  cta_url: string;
  order: number;
  is_active: boolean;
  created: string;
  updated: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  cover_image: string;
  cover_url?: string;
  category: string;
  is_pinned: boolean;
  is_published: boolean;
  published_at: string;
  event_start: string;
  event_end: string;
  event_location: string;
  created: string;
  updated: string;
}

export interface StaffMember {
  id: string;
  name: string;
  name_en: string;
  position: string;
  role_type: 'faculty' | 'staff';
  email: string;
  phone: string;
  research_interests: string;
  avatar: string;
  avatar_url?: string;
  order: number;
  is_active: boolean;
  created: string;
  updated: string;
}

export interface SiteSettings {
  id?: string;
  site_name: string;
  site_subtitle: string;
  hero_badge: string;
  about_title: string;
  about_description: string;
  about_vision: string;
  about_mission: string;
  contact_address: string;
  contact_phone: string;
  contact_email: string;
  contact_map_url: string;
  contact_hours: string;
  facebook_url: string;
  youtube_url: string;
  instagram_url: string;
  github_url: string;
  calendar_embed_url: string;
  footer_note: string;
}

export interface AnnouncementPopup {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  image_url?: string;
  countdown_target: string;
  countdown_label: string;
  cta_text: string;
  cta_url: string;
  is_active: boolean;
  created: string;
  updated: string;
}
