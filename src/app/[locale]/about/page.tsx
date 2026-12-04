import Image from "next/image";
import type { Metadata } from "next";
import { User, ExternalLink, MapPin } from "lucide-react";
import { languages, skillNamesFr } from "@/content/portfolio";
import { isLocale, pickLocalized, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getEducation, getExperiences, getProfile, getSkills } from "@/lib/data/public";
import { period } from "@/lib/data/mappers";
import { buildMetadata } from "@/lib/seo";
import { isPlaceholder, localizeName, safeUrl } from "@/lib/utils";
import { Container, PageHeader } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return buildMetadata({ locale, path: "/about", title: d.about.title, description: d.about.lead });
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section className="border-t border-line pt-8">
        <h2 className="eyebrow mb-5">{title}</h2>
        {children}
      </section>
    </Reveal>
  );
}

function Text({ value, fallback }: { value: string; fallback: string }) {
  if (isPlaceholder(value)) return <p className="text-muted italic">{fallback}</p>;
  return <p className="text-lg leading-relaxed whitespace-pre-line text-muted">{value}</p>;
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const [profile, education, skills, experiences] = await Promise.all([getProfile(), getEducation(), getSkills(), getExperiences()]);
  const leadership = experiences.filter((e) => e.kind === "leadership");
  const socials = (profile?.social_links ?? []).filter((s) => safeUrl(s.url));
  const skillGroups = skills.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.category] ??= []).push(s.name);
    return acc;
  }, {});

  return (
    <>
      <PageHeader eyebrow={dict.nav.about} title={dict.about.title} lead={dict.about.lead} />
      <Container className="grid gap-14 pb-24 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] border border-line bg-elevated">
            {profile?.portrait_url ? (
              <Image src={profile.portrait_url} alt={dict.hero.portrait} fill priority sizes="(min-width:1024px) 320px, 100vw" className="object-cover" />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-center text-muted">
                <div>
                  <User className="mx-auto size-10" aria-hidden />
                  <p className="mt-3 font-mono text-xs tracking-wider uppercase">{dict.hero.portraitPlaceholder}</p>
                </div>
              </div>
            )}
          </Reveal>
          {profile?.location && (
            <p className="mt-6 inline-flex items-center gap-2 text-muted">
              <MapPin className="size-4 text-accent" aria-hidden />
              <span className="sr-only">{dict.about.location}: </span>
              {localizeName(profile.location, locale)}
            </p>
          )}
          {socials.length > 0 && (
            <div className="mt-6">
              <h2 className="eyebrow mb-3">{dict.about.social}</h2>
              <ul className="space-y-2">
                {socials.map((s) => (
                  <li key={s.url}>
                    <a href={safeUrl(s.url)!} target="_blank" rel="noopener noreferrer me" className="inline-flex items-center gap-2 text-muted hover:text-fg">
                      {s.label} <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <div className="space-y-12">
          <Block title={dict.about.biography}>
            <Text value={pickLocalized(profile?.biography, locale)} fallback={dict.common.placeholder} />
          </Block>

          <Block title={dict.about.journey}>
            <Text value={pickLocalized(profile?.journey, locale)} fallback={dict.common.placeholder} />
          </Block>

          <Block title={dict.about.education}>
            {education.length ? (
              <ul className="space-y-6">
                {education.map((e) => (
                  <li key={e.id}>
                    <p className="font-mono text-xs tracking-wider text-muted uppercase">
                      {period(e.start_date, e.end_date, e.is_current, locale, dict.experience.present)}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">{pickLocalized(e.degree, locale) || e.institution}</h3>
                    <p className="text-muted">
                      {[localizeName(e.institution, locale), pickLocalized(e.field, locale)].filter((x) => x && !isPlaceholder(x)).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted italic">{dict.about.noEducation}</p>
            )}
          </Block>

          <Block title={dict.about.interests}>
            <Text value={pickLocalized(profile?.interests, locale)} fallback={dict.common.placeholder} />
          </Block>

          <Block title={dict.about.cybersecurity}>
            <Text value={pickLocalized(profile?.cybersecurity, locale)} fallback={dict.common.placeholder} />
          </Block>

          <Block title={dict.about.entrepreneurship}>
            <Text value={pickLocalized(profile?.entrepreneurship, locale)} fallback={dict.common.placeholder} />
          </Block>

          <Block title={dict.about.leadership}>
            {leadership.length ? (
              <ul className="space-y-4">
                {leadership.map((l) => (
                  <li key={l.id} className="panel p-5">
                    <h3 className="font-semibold">{pickLocalized(l.role, locale)}</h3>
                    <p className="text-muted">{localizeName(l.organization, locale)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted italic">{dict.common.placeholder}</p>
            )}
          </Block>

          <Block title={dict.about.objectives}>
            <Text value={pickLocalized(profile?.objectives, locale)} fallback={dict.common.placeholder} />
          </Block>

          {skills.length > 0 && (
            <Block title={dict.about.skills}>
              <div className="space-y-4">
                {Object.entries(skillGroups).map(([cat, names]) => (
                  <div key={cat}>
                    <h3 className="mb-2 font-mono text-xs tracking-wider text-muted uppercase">{dict.about.skillCategories[cat] ?? cat}</h3>
                    <ul className="flex flex-wrap gap-2">
                      {names.map((n) => (
                        <li key={n} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm">
                          {(locale === "fr" && skillNamesFr[n]) || n}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Block>
          )}

          <Block title={dict.about.languages}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {languages.map((l) => (
                <li key={l.code} className="panel flex items-center justify-between gap-4 p-4">
                  <span className="font-medium">{pickLocalized(l.name, locale)}</span>
                  <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted" title={dict.about.cefr}>
                    {l.level === "native" ? dict.about.native : l.level}
                  </span>
                </li>
              ))}
            </ul>
          </Block>
        </div>
      </Container>
    </>
  );
}
