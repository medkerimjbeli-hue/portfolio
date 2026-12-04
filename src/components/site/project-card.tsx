import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, GitBranch } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProjectStatus } from "@/lib/types";
import { cn, safeUrl } from "@/lib/utils";

export interface ProjectCardData {
  slug: string;
  title: string;
  summary: string;
  category: string;
  projectStatus: ProjectStatus;
  featured: boolean;
  technologies: string[];
  coverUrl: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;
}

const statusTone: Record<ProjectStatus, string> = {
  completed: "text-success border-success/30 bg-success/10",
  in_development: "text-accent-2-text border-accent-2/30 bg-accent-2/10",
  archived: "text-muted border-line bg-elevated",
  pending_verification: "text-muted border-dashed border-line bg-transparent",
};

/** A GitHub release page is a download, not a website. */
export function isRelease(url: string | null | undefined) {
  return !!url && /^https:\/\/github\.com\/.+\/releases/.test(url);
}

export function StatusBadge({ status, label }: { status: ProjectStatus; label: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase", statusTone[status])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function ProjectCard({
  project,
  locale,
  dict,
  large = false,
  headingLevel = 3,
}: {
  project: ProjectCardData;
  locale: Locale;
  dict: Dictionary["projects"];
  large?: boolean;
  /** 2 where the cards sit directly under the page h1. */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="panel card-hover group relative flex h-full flex-col overflow-hidden">
      <div className={cn("relative overflow-hidden border-b border-line bg-elevated", large ? "aspect-[16/9]" : "aspect-[16/10]")}>
        {project.coverUrl ? (
          <Image
            src={project.coverUrl}
            alt=""
            fill
            sizes={large ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 grid place-items-center overflow-hidden">
            <div className="grid-bg absolute inset-0" />
            <span className="relative font-mono text-5xl font-semibold tracking-tighter text-fg/10 transition-colors duration-500 group-hover:text-accent/30">
              {project.title
                .split(/\s+/)
                .map((w) => w[0])
                .join("")
                .slice(0, 3)
                .toUpperCase()}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <StatusBadge status={project.projectStatus} label={dict.status[project.projectStatus]} />
          {project.featured && (
            <span className="glass rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wider text-fg uppercase">{dict.featured}</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] tracking-wider text-muted uppercase">{dict.categories[project.category] ?? project.category}</p>
        <Heading className={cn("mt-2 font-semibold tracking-tight", large ? "text-2xl" : "text-xl")}>
          <Link href={`/${locale}/projects/${project.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
        </Heading>
        <p className="mt-3 line-clamp-3 text-muted">{project.summary}</p>
        {project.technologies.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={dict.technologies}>
            {project.technologies.slice(0, 5).map((t) => (
              <li key={t} className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[11px] text-muted">
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6 text-sm">
          <span className="inline-flex items-center gap-1 font-medium text-accent-text">
            {dict.view}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </span>
          {/* Sit above the card-wide link overlay so they stay independently clickable. */}
          {safeUrl(project.githubUrl) && (
            <a
              href={safeUrl(project.githubUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1 text-muted hover:text-fg"
              aria-label={`${project.title}: ${dict.github}`}
            >
              <GitBranch className="size-4" aria-hidden /> GitHub
            </a>
          )}
          {safeUrl(project.websiteUrl) && (
            <a
              href={safeUrl(project.websiteUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1 text-muted hover:text-fg"
              aria-label={`${project.title}: ${isRelease(project.websiteUrl) ? dict.releases : dict.live}`}
            >
              <ExternalLink className="size-4" aria-hidden /> {isRelease(project.websiteUrl) ? dict.releases : dict.live}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
