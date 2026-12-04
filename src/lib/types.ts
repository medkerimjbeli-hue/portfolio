import type { Localized } from "@/i18n/config";

export type ContentStatus = "draft" | "published" | "archived";
export type ProjectStatus = "completed" | "in_development" | "archived" | "pending_verification";
export type ExperienceKind = "employment" | "volunteering" | "leadership" | "other";
export type AchievementKind = "competition" | "award" | "academic" | "milestone" | "other";
export type MessageStatus = "new" | "read" | "archived";

export interface SocialLink {
  label: string;
  url: string;
}

export interface Profile {
  id: string;
  full_name: string;
  headline: Localized;
  intro: Localized;
  biography: Localized;
  objectives: Localized;
  interests: Localized;
  journey: Localized;
  cybersecurity: Localized;
  entrepreneurship: Localized;
  location: string | null;
  email: string | null;
  portrait_url: string | null;
  social_links: SocialLink[];
  status: ContentStatus;
}

export interface ProjectTranslation {
  id?: string;
  project_id?: string;
  locale: "en" | "fr";
  title: string;
  summary: string;
  description: string;
  objectives: string;
  challenges: string;
  solutions: string;
  results: string;
  seo_title: string | null;
  seo_description: string | null;
}

export interface Project {
  id: string;
  slug: string;
  category: string;
  project_status: ProjectStatus;
  status: ContentStatus;
  featured: boolean;
  sort_order: number;
  technologies: string[];
  cover_url: string | null;
  gallery: string[];
  website_url: string | null;
  github_url: string | null;
  started_on: string | null;
  completed_on: string | null;
  updated_at: string;
  project_translations: ProjectTranslation[];
}

export interface Experience {
  id: string;
  organization: string;
  kind: ExperienceKind;
  role: Localized;
  description: Localized;
  responsibilities: Localized<string[]>;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  media_url: string | null;
  link_url: string | null;
  status: ContentStatus;
}

export interface Achievement {
  id: string;
  kind: AchievementKind;
  title: Localized;
  description: Localized;
  issuer: string | null;
  achieved_on: string | null;
  evidence_url: string | null;
  image_url: string | null;
  status: ContentStatus;
}

export interface Education {
  id: string;
  institution: string;
  degree: Localized;
  field: Localized;
  description: Localized;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  status: ContentStatus;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: number | null;
  status: ContentStatus;
}

export interface Certification {
  id: string;
  name: Localized;
  issuer: string;
  issued_on: string | null;
  expires_on: string | null;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
  status: ContentStatus;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  locale: string;
  status: MessageStatus;
  created_at: string;
}

export interface MediaItem {
  id: string;
  path: string;
  url: string;
  folder: string;
  alt: Localized;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}
