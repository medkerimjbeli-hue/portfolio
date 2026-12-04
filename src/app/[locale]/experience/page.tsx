import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { isLocale, pickLocalized, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getExperiences } from "@/lib/data/public";
import { toTimelineItem } from "@/lib/data/mappers";
import { buildMetadata } from "@/lib/seo";
import { safeUrl } from "@/lib/utils";
import { Container, EmptyState, PageHeader } from "@/components/ui/section";
import { Timeline } from "@/components/site/timeline";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return buildMetadata({ locale, path: "/experience", title: d.experience.title, description: d.experience.lead });
}

export default async function ExperiencePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const experiences = await getExperiences();
  const items = experiences.map((e) => {
    const base = toTimelineItem(e, locale, dict);
    const resp = (pickLocalized<string[]>(e.responsibilities, locale) || []) as string[];
    const link = safeUrl(e.link_url);
    return {
      ...base,
      body: (
        <>
          {base.body && <p className="whitespace-pre-line">{base.body}</p>}
          {resp.length > 0 && (
            <>
              <h3 className="mt-4 mb-2 text-sm font-medium text-fg">{dict.experience.responsibilities}</h3>
              <ul className="list-disc space-y-1 pl-5">
                {resp.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </>
          )}
          {link && (
            <a href={link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-accent">
              {e.organization} <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </>
      ),
    };
  });
  return (
    <>
      <PageHeader eyebrow={dict.nav.experience} title={dict.experience.title} lead={dict.experience.lead} />
      <Container className="pb-24">{items.length ? <Timeline items={items} headingLevel={2} /> : <EmptyState>{dict.experience.empty}</EmptyState>}</Container>
    </>
  );
}
