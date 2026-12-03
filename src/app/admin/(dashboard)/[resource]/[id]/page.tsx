import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { requireAdminPage } from "@/lib/auth";
import { getResource } from "@/lib/admin/resources";
import { getRow, listMedia, rowTitle } from "@/lib/admin/queries";
import { ResourceForm } from "@/components/admin/resource-form";

type Params = { params: Promise<{ resource: string; id: string }> };

export async function generateMetadata({ params }: Params) {
  const { resource, id } = await params;
  const r = getResource(resource);
  return { title: r ? `${id === "new" ? "New" : "Edit"} ${r.singular.toLowerCase()}` : "Not found" };
}

/** Handles both /admin/[resource]/new and /admin/[resource]/[uuid]. */
export default async function ResourceEditPage({ params }: Params) {
  const { resource, id } = await params;
  const r = getResource(resource);
  if (!r || r.singleton) notFound();
  const isNew = id === "new";
  if (!isNew && !z.string().uuid().safeParse(id).success) notFound();
  const { supabase } = await requireAdminPage();
  const [row, media] = await Promise.all([isNew ? null : getRow(supabase, r, id), listMedia(supabase)]);
  if (!isNew && !row) notFound();

  const initial: Record<string, unknown> = row ?? { status: "draft", sort_order: 0 };
  const { previewPath, ...clientResource } = r;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href={`/admin/${r.key}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> {r.label}
      </Link>
      <header>
        <p className="eyebrow">{isNew ? "Create" : "Edit"}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{row ? rowTitle(r, row) : `New ${r.singular.toLowerCase()}`}</h1>
      </header>
      <ResourceForm
        resource={clientResource}
        id={isNew ? null : id}
        initial={initial}
        media={media}
        previewHref={row && previewPath ? previewPath(row) : null}
      />
    </div>
  );
}
