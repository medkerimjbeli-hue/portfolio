import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { Achievement, Certification, Education, Experience, Profile, Project, Skill } from "@/lib/types";
import type { Locale } from "@/i18n/config";

/**
 * Public data access. Every query filters on status = 'published' in addition to RLS
 * (defence in depth). Errors are logged server-side and degrade to empty results.
 */

function log(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error instanceof Error ? error.message : error);
}

export const getProfile = cache(async (): Promise<Profile | null> => {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("profiles").select("*").eq("status", "published").limit(1).maybeSingle();
  if (error) log("profile", error);
  return (data as Profile | null) ?? null;
});

const PROJECT_SELECT = "*, project_translations(*)";

export const getProjects = cache(async (): Promise<Project[]> => {
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true });
  if (error) log("projects", error);
  return (data as Project[] | null) ?? [];
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("projects").select(PROJECT_SELECT).eq("status", "published").eq("slug", slug).maybeSingle();
  if (error) log("project", error);
  return (data as Project | null) ?? null;
});

async function listPublished<T>(table: string, order: { column: string; ascending: boolean }[]): Promise<T[]> {
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from(table).select("*").eq("status", "published");
  for (const o of order) q = q.order(o.column, { ascending: o.ascending, nullsFirst: false });
  const { data, error } = await q;
  if (error) log(table, error);
  return (data as T[] | null) ?? [];
}

export const getExperiences = cache(() =>
  listPublished<Experience>("experiences", [{ column: "sort_order", ascending: true }, { column: "start_date", ascending: false }]),
);
export const getAchievements = cache(() =>
  listPublished<Achievement>("achievements", [{ column: "sort_order", ascending: true }, { column: "achieved_on", ascending: false }]),
);
export const getEducation = cache(() =>
  listPublished<Education>("education", [{ column: "sort_order", ascending: true }, { column: "start_date", ascending: false }]),
);
export const getSkills = cache(() => listPublished<Skill>("skills", [{ column: "sort_order", ascending: true }]));
export const getCertifications = cache(() =>
  listPublished<Certification>("certifications", [{ column: "sort_order", ascending: true }, { column: "issued_on", ascending: false }]),
);

export const getSetting = cache(async <T,>(key: string): Promise<T | null> => {
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db.from("site_settings").select("value").eq("key", key).maybeSingle();
  if (error) log("settings", error);
  return (data?.value as T | undefined) ?? null;
});

export function projectText(project: Project, locale: Locale) {
  const t = project.project_translations;
  return t.find((x) => x.locale === locale) ?? t.find((x) => x.locale !== locale) ?? null;
}
