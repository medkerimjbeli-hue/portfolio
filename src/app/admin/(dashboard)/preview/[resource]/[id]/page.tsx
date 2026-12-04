import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Award, BadgeCheck, GraduationCap, Wrench } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { getResource } from "@/lib/admin/resources";
import { getDictionary } from "@/i18n/dictionaries";
import { isLocale, pickLocalized, type Locale } from "@/i18n/config";
import { period, toTimelineItem } from "@/lib/data/mappers";
import { formatMonth, isPlaceholder } from "@/lib/utils";
import type { Achievement, Certification, Education, Experience, Skill } from "@/lib/types";
import { Timeline } from "@/components/site/timeline";

export const metadata = { title: "Preview" };

type Params = { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ locale?: string }> };

/**
 * Admin-only preview of a single record (including drafts) rendered with the same
 * components and copy as the public pages. Projects have their own full-page preview.
 */
export default async function PreviewRecord({ params, searchParams }: Params) {
  const { resource, id } = await params;
  const { locale: l } = await searchParams;
  const locale: Locale = isLocale(l) ? l : "en";
  const r = getResource(resource);
  if (!r || r.singleton || r.key === "projects" || !z.string().uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from(r.table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const dict = getDictionary(locale);
  const card = "panel mx-auto max-w-2xl p-6";

  let body: React.ReactNode;
  if (r.key === "experiences") {
    const e = data as Experience;
    const resp = (pickLocalized<string[]>(e.responsibilities, locale) || []) as string[];
    const item = toTimelineItem(e, locale, dict);
    body = (
      <Timeline
        items={[
          {
            ...item,
            body: (
              <>
                {item.body && <p className="whitespace-pre-line">{item.body}</p>}
                {resp.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-5">
                    {resp.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                )}
              </>
            ),
          },
        ]}
      />
    );
  } else if (r.key === "achievements") {
    const a = data as Achievement;
    const desc = pickLocalized(a.description, locale);
    body = (
      <article className={card}>
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-muted uppercase">
          <Award className="size-4 text-accent" aria-hidden /> {dict.achievements.kind[a.kind]}
          {a.achieved_on && ` · ${formatMonth(a.achieved_on, locale)}`}
        </p>
        <h2 className="mt-3 text-xl font-semibold">{pickLocalized(a.title, locale)}</h2>
        {a.issuer && <p className="text-muted">{a.issuer}</p>}
        <p className="mt-3 text-muted">{isPlaceholder(desc) ? <em>{dict.common.placeholder}</em> : desc}</p>
      </article>
    );
  } else if (r.key === "certifications") {
    const c = data as Certification;
    body = (
      <article className={card}>
        <BadgeCheck className="size-5 text-accent-2" aria-hidden />
        <h2 className="mt-3 font-semibold">{pickLocalized(c.name, locale)}</h2>
        <p className="text-sm text-muted">
          {c.issuer}
          {c.issued_on && ` · ${formatMonth(c.issued_on, locale)}`}
        </p>
      </article>
    );
  } else if (r.key === "education") {
    const e = data as Education;
    body = (
      <article className={`${card} flex gap-4`}>
        <GraduationCap className="size-5 shrink-0 text-accent" aria-hidden />
        <div>
          <h2 className="font-semibold">{pickLocalized(e.degree, locale) || e.institution}</h2>
          <p className="text-sm text-muted">
            {e.institution} · {period(e.start_date, e.end_date, e.is_current, locale, dict.experience.present)}
          </p>
          {pickLocalized(e.description, locale) && <p className="mt-3 text-muted">{pickLocalized(e.description, locale)}</p>}
        </div>
      </article>
    );
  } else {
    const s = data as Skill;
    body = (
      <article className={`${card} flex items-center gap-3`}>
        <Wrench className="size-5 text-accent" aria-hidden />
        <span className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm">{s.name}</span>
        <span className="font-mono text-xs text-muted uppercase">{s.category}</span>
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-strong px-4 py-2 text-sm text-white">
        <span>
          Preview · {r.singular} · status: <strong>{(data as { status: string }).status}</strong>
        </span>
        <span className="flex gap-3">
          <Link href="?locale=en" className="underline">
            EN
          </Link>
          <Link href="?locale=fr" className="underline">
            FR
          </Link>
          <Link href={`/admin/${r.key}/${id}`} className="underline">
            Back to editor
          </Link>
        </span>
      </div>
      <div lang={locale}>{body}</div>
    </div>
  );
}
