import type { Locale } from "@/i18n/config";
import { pickLocalized } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Experience, Project } from "@/lib/types";
import type { ProjectCardData } from "@/components/site/project-card";
import type { TimelineItem } from "@/components/site/timeline";
import { formatMonth, isPlaceholder, localizeName } from "@/lib/utils";

export function toProjectCard(p: Project, locale: Locale): ProjectCardData {
  const t = p.project_translations.find((x) => x.locale === locale) ?? p.project_translations[0];
  return {
    slug: p.slug,
    title: t?.title ?? p.slug,
    summary: t?.summary ?? "",
    category: p.category,
    projectStatus: p.project_status,
    featured: p.featured,
    technologies: p.technologies ?? [],
    coverUrl: p.cover_url,
    githubUrl: p.github_url,
    websiteUrl: p.website_url,
  };
}

export function period(start: string | null, end: string | null, current: boolean, locale: Locale, present: string) {
  const s = formatMonth(start, locale);
  const e = current ? present : formatMonth(end, locale);
  if (s && e) return `${s} — ${e}`;
  return s || e || "";
}

export function toTimelineItem(x: Experience, locale: Locale, dict: Dictionary): TimelineItem {
  const desc = pickLocalized(x.description, locale);
  return {
    id: x.id,
    period: period(x.start_date, x.end_date, x.is_current, locale, dict.experience.present) || dict.experience.kind[x.kind],
    title: pickLocalized(x.role, locale) || x.organization,
    subtitle: [localizeName(x.organization, locale), localizeName(x.location, locale)].filter(Boolean).join(" · "),
    tag: dict.experience.kind[x.kind],
    body: isPlaceholder(desc) ? undefined : desc,
  };
}
