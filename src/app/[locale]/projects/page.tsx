import type { Metadata } from "next";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProjects } from "@/lib/data/public";
import { toProjectCard } from "@/lib/data/mappers";
import { buildMetadata } from "@/lib/seo";
import { Container, PageHeader } from "@/components/ui/section";
import { ProjectsExplorer } from "@/components/site/projects-explorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return buildMetadata({ locale, path: "/projects", title: d.projects.title, description: d.projects.lead });
}

export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const projects = (await getProjects()).map((p) => toProjectCard(p, locale));
  return (
    <>
      <PageHeader eyebrow={`${projects.length.toString().padStart(2, "0")} · ${dict.nav.projects}`} title={dict.projects.title} lead={dict.projects.lead} />
      <Container className="pb-24">
        <ProjectsExplorer projects={projects} locale={locale} dict={dict.projects} />
      </Container>
    </>
  );
}
