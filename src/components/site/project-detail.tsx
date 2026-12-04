import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, GitBranch } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Project } from "@/lib/types";
import { isPlaceholder, safeUrl } from "@/lib/utils";
import { Container } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { StatusBadge, isRelease } from "./project-card";

function Prose({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-lg leading-relaxed text-muted">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i} className="whitespace-pre-line">
          {para}
        </p>
      ))}
    </div>
  );
}

/** Case study layout, shared by the public page and the admin preview. */
export function ProjectDetail({ project, locale, dict }: { project: Project; locale: Locale; dict: Dictionary }) {
  const t = project.project_translations.find((x) => x.locale === locale) ?? project.project_translations[0];
  const d = dict.projects;
  const sections = (
    [
      ["overview", d.overview, t?.description],
      ["objectives", d.objectives, t?.objectives],
      ["challenges", d.challenges, t?.challenges],
      ["solutions", d.solutions, t?.solutions],
      ["results", d.results, t?.results],
    ] as const
  ).filter(([, , text]) => text && text.trim());
  const website = safeUrl(project.website_url);
  const github = safeUrl(project.github_url);
  const isDownload = isRelease(website);
  const title = t?.title ?? project.slug;

  return (
    <article>
      <header className="relative overflow-hidden pt-32 pb-14 sm:pt-40">
        <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute -top-32 right-0 size-[480px] rounded-full bg-accent/15 blur-[120px]" />
        <Container className="relative">
          <Link href={`/${locale}/projects`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> {d.back}
          </Link>
          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={project.project_status} label={d.status[project.project_status]} />
              <span className="font-mono text-xs tracking-wider text-muted uppercase">{d.categories[project.category] ?? project.category}</span>
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
            {t?.summary && <p className="mt-5 max-w-3xl text-xl text-muted">{t.summary}</p>}
            {(website || github) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {website && (
                  <ButtonLink href={website} external>
                    {isDownload ? d.releases : d.website} <ExternalLink className="size-4" aria-hidden />
                  </ButtonLink>
                )}
                {github && (
                  <ButtonLink href={github} external variant="secondary">
                    <GitBranch className="size-4" aria-hidden /> {d.github}
                  </ButtonLink>
                )}
              </div>
            )}
          </div>
        </Container>
      </header>

      {project.cover_url && (
        <Container>
          <Reveal className="relative aspect-[16/8] overflow-hidden rounded-[var(--radius-card)] border border-line">
            <Image src={project.cover_url} alt={title} fill priority sizes="(min-width:1152px) 1152px, 100vw" className="object-cover" />
          </Reveal>
        </Container>
      )}

      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr_280px]">
        <div className="space-y-14">
          {sections.length === 0 && <p className="text-muted">{dict.common.placeholder}</p>}
          {sections.map(([key, label, text]) => (
            <Reveal key={key} as="div">
              <section aria-labelledby={`s-${key}`}>
                <h2 id={`s-${key}`} className="eyebrow mb-4">
                  {label}
                </h2>
                {isPlaceholder(text) ? <p className="text-muted italic">{dict.common.placeholder}</p> : <Prose text={text!} />}
              </section>
            </Reveal>
          ))}
          {project.gallery.length > 0 && (
            <section aria-labelledby="s-gallery">
              <h2 id="s-gallery" className="eyebrow mb-4">
                {d.gallery}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {project.gallery.map((src, i) => (
                  <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line">
                    <Image src={src} alt={`${title} — ${i + 1}`} fill sizes="(min-width:640px) 50vw, 100vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          {project.technologies.length > 0 && (
            <div className="panel p-6">
              <h2 className="eyebrow mb-4">{d.technologies}</h2>
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <li key={tech} className="rounded-lg border border-line bg-elevated px-2.5 py-1 font-mono text-xs">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>
    </article>
  );
}
