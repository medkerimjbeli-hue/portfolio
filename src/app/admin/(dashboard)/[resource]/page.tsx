import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { getResource } from "@/lib/admin/resources";
import { listRows, rowTitle } from "@/lib/admin/queries";
import { ResourceTable } from "@/components/admin/resource-table";
import { buttonClass } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ resource: string }> }) {
  return { title: getResource((await params).resource)?.label ?? "Not found" };
}

export default async function ResourceListPage({ params }: { params: Promise<{ resource: string }> }) {
  const r = getResource((await params).resource);
  if (!r || r.singleton) notFound();
  const { supabase } = await requireAdminPage();
  const { rows, error } = await listRows(supabase, r);
  const items = rows.map((row) => ({
    id: row.id,
    title: rowTitle(r, row),
    subtitle: r.searchFields.map((f) => row[f]).filter(Boolean).join(" · "),
    status: (row.status as string) ?? "published",
    featured: r.key === "projects" ? Boolean(row.featured) : undefined,
    updatedAt: String(row.updated_at ?? ""),
    previewHref: r.previewPath?.(row) ?? null,
  }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Content</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{r.label}</h1>
        </div>
        <Link href={`/admin/${r.key}/new`} className={buttonClass("primary")}>
          <Plus className="size-4" aria-hidden /> New {r.singular.toLowerCase()}
        </Link>
      </header>
      {error ? (
        <p role="alert" className="panel border-danger/40 p-6 text-danger">
          Could not load {r.label.toLowerCase()}. Check the database connection and try again.
        </p>
      ) : (
        <ResourceTable resourceKey={r.key} singular={r.singular} items={items} />
      )}
    </div>
  );
}
