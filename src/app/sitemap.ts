import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { siteUrl } from "@/lib/env";
import { getProjects } from "@/lib/data/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/about", "/projects", "/experience", "/achievements", "/contact"];
  const projects = await getProjects();
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number][] =>
    locales.map((l) => ({
      url: `${siteUrl}/${l}${path}`,
      lastModified: lastModified ? new Date(lastModified) : undefined,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${siteUrl}/${x}${path}`])) },
    }));
  return [...paths.flatMap((p) => entry(p)), ...projects.flatMap((p) => entry(`/projects/${p.slug}`, p.updated_at))];
}
