import Link from "next/link";
import { ArrowRight, Code2, ShieldCheck, Rocket, Users, Trophy } from "lucide-react";
import type { Metadata } from "next";
import { isLocale, pickLocalized, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getAchievements, getExperiences, getProfile, getProjects } from "@/lib/data/public";
import { toProjectCard, toTimelineItem } from "@/lib/data/mappers";
import { buildMetadata } from "@/lib/seo";
import { formatMonth, isPlaceholder, localizeName } from "@/lib/utils";
import { Hero } from "@/components/site/hero";
import { ProjectCard } from "@/components/site/project-card";
import { Timeline } from "@/components/site/timeline";
import { EmptyState, Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return { ...buildMetadata({ locale, path: "", title: d.meta.title, description: d.meta.description }), title: { absolute: d.meta.title } };
}

const icons = [Code2, ShieldCheck, Rocket, Users];

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const [profile, projects, experiences, achievements] = await Promise.all([
    getProfile(),
    getProjects(),
    getExperiences(),
    getAchievements(),
  ]);
  const intro = pickLocalized(profile?.intro, locale) || dict.meta.description;
  const bio = pickLocalized(profile?.biography, locale);
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const shown = (featured.length ? featured : projects.slice(0, 3)).map((p) => toProjectCard(p, locale));

  return (
    <>
      <Hero locale={locale} dict={dict} intro={intro} portraitUrl={profile?.portrait_url ?? null} location={localizeName(profile?.location, locale) || null} />

      <Section
        id="featured"
        eyebrow={dict.home.featured}
        title={dict.home.featuredTitle}
        action={
          <ButtonLink href={`/${locale}/projects`} variant="secondary">
            {dict.nav.projects} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        {shown.length === 0 ? (
          <EmptyState>{dict.projects.none}</EmptyState>
        ) : (
          <ul className="grid gap-6 lg:grid-cols-6">
            {shown.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 0.08} className={i === 0 ? "lg:col-span-6" : "lg:col-span-3"}>
                <ProjectCard project={p} locale={locale} dict={dict.projects} large={i === 0} />
              </Reveal>
            ))}
          </ul>
        )}
      </Section>

      <Section id="expertise" eyebrow={dict.home.expertise} title={dict.home.expertiseTitle} className="border-y border-line bg-surface/40">
        <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {dict.home.areas.map((a, i) => {
            const Icon = icons[i] ?? Code2;
            return (
              <Reveal as="li" key={a.title} delay={i * 0.06} className="group bg-surface p-7 transition-colors hover:bg-elevated">
                <Icon className="size-6 text-accent transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
                <h3 className="mt-6 font-semibold">{a.title}</h3>
                <p className="mt-2 text-sm text-muted">{a.body}</p>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      <Section id="about-preview" eyebrow={dict.home.about} title={dict.home.aboutTitle}>
        <Reveal className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <p className="text-xl leading-relaxed text-muted">{isPlaceholder(bio) ? intro : (bio.split(/\n{2,}/)[0] ?? bio)}</p>
          <div className="flex items-end lg:justify-end">
            <ButtonLink href={`/${locale}/about`} variant="secondary">
              {dict.home.aboutCta} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Reveal>
      </Section>

      <Section
        id="journey"
        eyebrow={dict.home.journey}
        title={dict.home.journeyTitle}
        action={
          <ButtonLink href={`/${locale}/experience`} variant="secondary">
            {dict.home.journeyCta} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        {experiences.length ? (
          <Timeline items={experiences.slice(0, 3).map((e) => toTimelineItem(e, locale, dict))} />
        ) : (
          <EmptyState>{dict.experience.empty}</EmptyState>
        )}
      </Section>

      <Section
        id="milestones"
        eyebrow={dict.home.achievements}
        title={dict.home.achievementsTitle}
        action={
          <ButtonLink href={`/${locale}/achievements`} variant="secondary">
            {dict.home.achievementsCta} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        }
      >
        {achievements.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {achievements.slice(0, 4).map((a, i) => (
              <Reveal as="li" key={a.id} delay={i * 0.06} className="panel card-hover flex items-start gap-4 p-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Trophy className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
                    {dict.achievements.kind[a.kind]}
                    {a.achieved_on ? ` · ${formatMonth(a.achieved_on, locale)}` : ""}
                  </p>
                  <h3 className="mt-1 font-semibold">{pickLocalized(a.title, locale)}</h3>
                  {a.issuer && <p className="text-sm text-muted">{localizeName(a.issuer, locale)}</p>}
                </div>
              </Reveal>
            ))}
          </ul>
        ) : (
          <EmptyState>{dict.achievements.empty}</EmptyState>
        )}
      </Section>

      <section aria-labelledby="final-cta" className="pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal className="relative overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-16 text-center sm:px-16 sm:py-24">
            <div aria-hidden className="grid-bg absolute inset-0" />
            <div aria-hidden className="absolute -top-24 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-accent/25 blur-[110px]" />
            <div className="relative">
              <h2 id="final-cta" className="text-3xl font-semibold tracking-tight sm:text-5xl">
                {dict.home.finalTitle}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{dict.home.finalBody}</p>
              <div className="mt-8 flex justify-center">
                <ButtonLink href={`/${locale}/contact`} size="lg">
                  {dict.home.finalCta} <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
              <p className="mt-6 text-sm text-muted">
                <Link href={`/${locale}/projects`} className="underline-offset-4 hover:text-fg hover:underline">
                  {dict.hero.explore}
                </Link>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
