"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ProjectCard, type ProjectCardData } from "./project-card";
import { cn } from "@/lib/utils";

export function filterProjects(projects: ProjectCardData[], query: string, category: string | null) {
  const q = query.trim().toLowerCase();
  return projects.filter((p) => {
    if (category && p.category !== category) return false;
    if (!q) return true;
    return [p.title, p.summary, p.category, ...p.technologies].some((s) => s.toLowerCase().includes(q));
  });
}

export function ProjectsExplorer({
  projects,
  locale,
  dict,
}: {
  projects: ProjectCardData[];
  locale: Locale;
  dict: Dictionary["projects"];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const categories = useMemo(() => Array.from(new Set(projects.map((p) => p.category))).sort(), [projects]);
  const visible = filterProjects(projects, query, category);

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Categories" className="flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition",
                category === c ? "border-accent-strong bg-accent-strong text-white" : "border-line text-muted hover:border-accent/50 hover:text-fg",
              )}
            >
              {c === null ? dict.all : (dict.categories[c] ?? c)}
            </button>
          ))}
        </div>
        <label className="relative w-full lg:w-72">
          <span className="sr-only">{dict.search}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.search}
            className="field pl-9"
          />
        </label>
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} / {projects.length}
      </p>

      {visible.length === 0 ? (
        <p className="panel border-dashed p-10 text-center text-muted">{projects.length ? dict.empty : dict.none}</p>
      ) : (
        <motion.ul layout={!reduce} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.li
                key={p.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3 }}
              >
                <ProjectCard project={p} locale={locale} dict={dict} headingLevel={2} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
