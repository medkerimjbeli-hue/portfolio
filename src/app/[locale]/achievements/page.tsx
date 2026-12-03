import Image from "next/image";
import type { Metadata } from "next";
import { Award, BadgeCheck, ExternalLink, GraduationCap } from "lucide-react";
import { isLocale, pickLocalized, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAchievements, getCertifications, getEducation } from "@/lib/data/public";
import { period } from "@/lib/data/mappers";
import { buildMetadata } from "@/lib/seo";
import { formatMonth, isPlaceholder, safeUrl } from "@/lib/utils";
import { EmptyState, PageHeader, Section } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return buildMetadata({ locale, path: "/achievements", title: d.achievements.title, description: d.achievements.lead });
}

export default async function AchievementsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const d = dict.achievements;
  const [achievements, certifications, education] = await Promise.all([getAchievements(), getCertifications(), getEducation()]);

  return (
    <>
      <PageHeader eyebrow={dict.nav.achievements} title={d.title} lead={d.lead} />
      <Section className="!pt-0">
        {achievements.length ? (
          <ul className="grid gap-5 md:grid-cols-2">
            {achievements.map((a, i) => {
              const desc = pickLocalized(a.description, locale);
              const evidence = safeUrl(a.evidence_url);
              return (
                <Reveal as="li" key={a.id} delay={i * 0.05} className="panel card-hover overflow-hidden">
                  {a.image_url && (
                    <div className="relative aspect-[16/8] border-b border-line">
                      <Image src={a.image_url} alt={pickLocalized(a.title, locale)} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-muted uppercase">
                      <Award className="size-4 text-accent" aria-hidden />
                      {d.kind[a.kind]}
                      {a.achieved_on && ` · ${formatMonth(a.achieved_on, locale)}`}
                    </div>
                    <h2 className="mt-3 text-xl font-semibold">{pickLocalized(a.title, locale)}</h2>
                    {a.issuer && <p className="text-muted">{a.issuer}</p>}
                    {!isPlaceholder(desc) && <p className="mt-3 text-muted">{desc}</p>}
                    {evidence && (
                      <a href={evidence} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm text-accent">
                        {d.evidence} <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </ul>
        ) : (
          <EmptyState>{d.empty}</EmptyState>
        )}
      </Section>

      {certifications.length > 0 && (
        <Section eyebrow={d.certifications} title={d.certifications} className="border-t border-line">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((c) => {
              const url = safeUrl(c.credential_url);
              return (
                <li key={c.id} className="panel p-5">
                  <BadgeCheck className="size-5 text-accent-2" aria-hidden />
                  <h3 className="mt-3 font-semibold">{pickLocalized(c.name, locale)}</h3>
                  <p className="text-sm text-muted">
                    {c.issuer}
                    {c.issued_on && ` · ${formatMonth(c.issued_on, locale)}`}
                  </p>
                  {url && (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-accent">
                      {d.credential} <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {education.length > 0 && (
        <Section eyebrow={d.education} title={d.education} className="border-t border-line">
          <ul className="space-y-4">
            {education.map((e) => (
              <li key={e.id} className="panel flex gap-4 p-5">
                <GraduationCap className="size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <h3 className="font-semibold">{pickLocalized(e.degree, locale) || e.institution}</h3>
                  <p className="text-sm text-muted">
                    {e.institution} · {period(e.start_date, e.end_date, e.is_current, locale, dict.experience.present)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
