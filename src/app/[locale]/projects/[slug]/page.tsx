import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProjectBySlug, getProjects, projectText } from "@/lib/data/public";
import { buildMetadata, jsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/env";
import { ProjectDetail } from "@/components/site/project-detail";

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.flatMap((p) => [{ slug: p.slug }]);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  const t = projectText(project, locale);
  return buildMetadata({
    locale,
    path: `/projects/${slug}`,
    title: t?.seo_title || t?.title || slug,
    description: t?.seo_description || t?.summary || "",
    image: project.cover_url,
  });
}

export default async function ProjectPage({ params }: Params) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const t = projectText(project, locale);
  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: t?.title,
    description: t?.summary,
    url: `${siteUrl}/${locale}/projects/${slug}`,
    author: { "@type": "Person", name: "Mohamed Kerim Jbeli" },
    keywords: project.technologies.join(", "),
    inLanguage: locale,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <ProjectDetail project={project} locale={locale} dict={getDictionary(locale)} />
    </>
  );
}
