import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { Achievement, Certification, Education, Experience, Profile, Project, Skill } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import * as content from "@/content/portfolio";

/**
 * Public data access. Every query filters on status = 'published' in addition to RLS
 * (defence in depth). Errors are logged server-side.
 *
 * When Supabase isn't configured, errors, or has no published rows for a section, the
 * bundled, verified content in `src/content/portfolio.ts` is used instead, so the public
 * site is never empty. Once the database has content, it always wins.
 */

function orFallback<T>(rows: T[] | null | undefined, fallback: T[]): T[] {
  return rows && rows.length ? rows : fallback;
}

function log(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error instanceof Error ? error.message : error);
}

export const getProfile = cache(async (): Promise<Profile | null> => {
  const db = createPublicClient();
  if (!db) return content.profile;
  const { data, error } = await db.from("profiles").select("*").eq("status", "published").limit(1).maybeSingle();
  if (error) log("profile", error);
  return (data as Profile | null) ?? content.profile;
});

const PROJECT_SELECT = "*, project_translations(*)";

export const getProjects = cache(async (): Promise<Project[]> => {
  const db = createPublicClient();
  if (!db) return content.projects;
  const { data, error } = await db
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true });
  if (error) log("projects", error);
  return orFallback(data as Project[] | null, content.projects);
});

export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const db = createPublicClient();
  const bundled = content.projects.find((p) => p.slug === slug) ?? null;
  if (!db) return bundled;
  const { data, error } = await db.from("projects").select(PROJECT_SELECT).eq("status", "published").eq("slug", slug).maybeSingle();
  if (error) log("project", error);
  if (data) return data as Project;
  // Only fall back to bundled projects while the database has none of its own.
  return (await getProjects()) === content.projects ? bundled : null;
});

async function listPublished<T>(table: string, order: { column: string; ascending: boolean }[], fallback: T[]): Promise<T[]> {
  const db = createPublicClient();
  if (!db) return fallback;
  let q = db.from(table).select("*").eq("status", "published");
  for (const o of order) q = q.order(o.column, { ascending: o.ascending, nullsFirst: false });
  const { data, error } = await q;
  if (error) log(table, error);
  return orFallback(data as T[] | null, fallback);
}

export const getExperiences = cache(() =>
  listPublished<Experience>("experiences", [{ column: "sort_order", ascending: true }, { column: "start_date", ascending: false }], content.experiences),
);
export const getAchievements = cache(() =>
  listPublished<Achievement>("achievements", [{ column: "sort_order", ascending: true }, { column: "achieved_on", ascending: false }], content.achievements),
);
export const getEducation = cache(() =>
  listPublished<Education>("education", [{ column: "sort_order", ascending: true }, { column: "start_date", ascending: false }], content.education),
);
export const getSkills = cache(() => listPublished<Skill>("skills", [{ column: "sort_order", ascending: true }], content.skills));
export const getCertifications = cache(() =>
  listPublished<Certification>("certifications", [{ column: "sort_order", ascending: true }, { column: "issued_on", ascending: false }], content.certifications),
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
