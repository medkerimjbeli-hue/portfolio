import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdminPage } from "@/lib/auth";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import type { Project } from "@/lib/types";
import { ProjectDetail } from "@/components/site/project-detail";

export const metadata = { title: "Preview" };

/** Renders any project (including drafts) with the public layout, for the admin only. */
export default async function PreviewProject({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ locale?: string }>;
}) {
  const { id } = await params;
  const { locale: l } = await searchParams;
  const locale = isLocale(l) ? l : "en";
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("projects").select("*, project_translations(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const project = data as Project;
  return (
    <div className="-mx-4 -my-8 sm:-mx-8 lg:-my-10">
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-accent-strong px-4 py-2 text-sm text-white">
        <span>
          Preview · status: <strong>{project.status}</strong>
        </span>
        <span className="flex gap-3">
          <a href={`?locale=en`} className="underline">
            EN
          </a>
          <a href={`?locale=fr`} className="underline">
            FR
          </a>
        </span>
      </div>
      <ProjectDetail project={project} locale={locale} dict={getDictionary(locale)} />
    </div>
  );
}
