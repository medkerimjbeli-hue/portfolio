import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ProjectCardData {
  slug: string;
  title: string;
  summary: string;
  category: string;
  projectStatus: ProjectStatus;
  featured: boolean;
  technologies: string[];
  coverUrl: string | null;
}

const statusTone: Record<ProjectStatus, string> = {
  completed: "text-success border-success/30 bg-success/10",
  in_development: "text-accent-2-text border-accent-2/30 bg-accent-2/10",
  archived: "text-muted border-line bg-elevated",
  pending_verification: "text-muted border-dashed border-line bg-transparent",
};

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
}: {
  project: ProjectCardData;
  locale: Locale;
  dict: Dictionary["projects"];
  large?: boolean;
}) {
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
        <p className="font-mono text-[11px] tracking-wider text-muted uppercase">{project.category}</p>
        <h3 className={cn("mt-2 font-semibold tracking-tight", large ? "text-2xl" : "text-xl")}>
          <Link href={`/${locale}/projects/${project.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {project.title}
          </Link>
        </h3>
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
        <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-medium text-accent">
          {dict.view}
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}
