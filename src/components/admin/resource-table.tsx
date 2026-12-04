"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, Pencil, Search, Star, Trash2, Archive, Upload, Undo2 } from "lucide-react";
import { deleteResource, setResourceStatus, toggleFeatured, type ActionResult } from "@/lib/admin/actions";
import { ConfirmDialog } from "./confirm";
import { cn } from "@/lib/utils";

export interface TableItem {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  featured?: boolean;
  updatedAt: string;
  previewHref: string | null;
}

export const statusStyles: Record<string, string> = {
  published: "bg-success/12 text-success",
  draft: "bg-elevated text-muted",
  archived: "bg-danger/10 text-danger",
  new: "bg-accent/15 text-accent",
  read: "bg-elevated text-muted",
};

export function StatusPill({ status }: { status: string }) {
  return <span className={cn("rounded-full px-2 py-0.5 font-mono text-[11px] uppercase", statusStyles[status])}>{status}</span>;
}

const iconBtn = "grid size-8 place-items-center rounded-lg text-muted transition hover:bg-elevated hover:text-fg disabled:opacity-40";

export type SortKey = "order" | "title" | "updated" | "status";
export const PAGE_SIZE = 15;

/** Pure filter/sort/paginate step, shared by the table and its tests. */
export function queryItems(items: TableItem[], opts: { query: string; status: string; sort: SortKey; page: number }) {
  const q = opts.query.trim().toLowerCase();
  const filtered = items.filter(
    (i) => (opts.status === "all" || i.status === opts.status) && (!q || `${i.title} ${i.subtitle}`.toLowerCase().includes(q)),
  );
  const sorted =
    opts.sort === "order"
      ? filtered
      : [...filtered].sort((a, b) =>
          opts.sort === "title"
            ? a.title.localeCompare(b.title)
            : opts.sort === "status"
              ? a.status.localeCompare(b.status) || a.title.localeCompare(b.title)
              : b.updatedAt.localeCompare(a.updatedAt),
        );
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, opts.page), pages);
  return { total: sorted.length, pages, page, rows: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between border-t border-line px-4 py-3 text-sm">
      <button type="button" className="rounded-lg px-3 py-1.5 text-muted hover:bg-elevated disabled:opacity-40" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        ← Previous
      </button>
      <span className="text-muted" aria-live="polite">
        Page {page} of {pages}
      </span>
      <button type="button" className="rounded-lg px-3 py-1.5 text-muted hover:bg-elevated disabled:opacity-40" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next →
      </button>
    </nav>
  );
}

export function ResourceTable({ resourceKey, singular, items }: { resourceKey: string; singular: string; items: TableItem[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("order");
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const result = useMemo(() => queryItems(items, { query, status, sort, page }), [items, query, status, sort, page]);
  const filtered = result.rows;

  function run(p: Promise<ActionResult>) {
    start(async () => {
      const res = await p;
      if (res.ok) {
        toast.success(res.message ?? "Done");
        router.refresh();
      } else toast.error(res.error);
    });
  }

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={query} onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }} placeholder="Search…" className="field pl-9" />
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select value={status} onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }} className="field sm:w-44">
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="field sm:w-48">
            <option value="order">Sort: display order</option>
            <option value="title">Sort: title A–Z</option>
            <option value="updated">Sort: recently updated</option>
            <option value="status">Sort: status</option>
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="p-10 text-center text-muted">{items.length ? "No results match your filters." : `No ${singular.toLowerCase()} entries yet.`}</p>
      ) : (
        <ul className={cn("divide-y divide-line", pending && "opacity-60")} aria-busy={pending}>
          {filtered.map((i) => (
            <li key={i.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link href={`/admin/${resourceKey}/${i.id}`} className="truncate font-medium hover:text-accent">
                    {i.title}
                  </Link>
                  <StatusPill status={i.status} />
                  {i.featured && <Star className="size-3.5 fill-accent text-accent" aria-label="Featured" />}
                </div>
                <p className="truncate text-sm text-muted">{i.subtitle}</p>
              </div>
              <div className="flex items-center gap-1">
                {i.featured !== undefined && (
                  <button type="button" className={iconBtn} disabled={pending} title={i.featured ? "Unfeature" : "Feature"} aria-label={i.featured ? `Unfeature ${i.title}` : `Feature ${i.title}`} onClick={() => run(toggleFeatured(i.id, !i.featured))}>
                    <Star className={cn("size-4", i.featured && "fill-accent text-accent")} aria-hidden />
                  </button>
                )}
                {i.status !== "published" ? (
                  <button type="button" className={iconBtn} disabled={pending} title="Publish" aria-label={`Publish ${i.title}`} onClick={() => run(setResourceStatus(resourceKey, i.id, "published"))}>
                    <Upload className="size-4" aria-hidden />
                  </button>
                ) : (
                  <button type="button" className={iconBtn} disabled={pending} title="Unpublish (back to draft)" aria-label={`Unpublish ${i.title}`} onClick={() => run(setResourceStatus(resourceKey, i.id, "draft"))}>
                    <Undo2 className="size-4" aria-hidden />
                  </button>
                )}
                {i.status !== "archived" && (
                  <button type="button" className={iconBtn} disabled={pending} title="Archive" aria-label={`Archive ${i.title}`} onClick={() => run(setResourceStatus(resourceKey, i.id, "archived"))}>
                    <Archive className="size-4" aria-hidden />
                  </button>
                )}
                {i.previewHref && (
                  <Link href={i.previewHref} className={iconBtn} title="Preview" aria-label={`Preview ${i.title}`} target="_blank">
                    <Eye className="size-4" aria-hidden />
                  </Link>
                )}
                <Link href={`/admin/${resourceKey}/${i.id}`} className={iconBtn} title="Edit" aria-label={`Edit ${i.title}`}>
                  <Pencil className="size-4" aria-hidden />
                </Link>
                <button type="button" className={cn(iconBtn, "hover:text-danger")} disabled={pending} title="Delete" aria-label={`Delete ${i.title}`} onClick={() => setConfirmId(i.id)}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={result.page} pages={result.pages} onPage={setPage} />
      <ConfirmDialog
        open={confirmId !== null}
        title={`Delete this ${singular.toLowerCase()}?`}
        body="This permanently removes it and cannot be undone. Consider archiving instead."
        confirmLabel="Delete permanently"
        danger
        onCancel={() => setConfirmId(null)}
        onConfirm={() => {
          const id = confirmId!;
          setConfirmId(null);
          run(deleteResource(resourceKey, id));
        }}
      />
    </div>
  );
}
