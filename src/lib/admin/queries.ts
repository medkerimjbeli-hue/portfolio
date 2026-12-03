import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ResourceDef } from "./resources";
import type { MediaItem } from "@/lib/types";

export type Row = Record<string, unknown> & { id: string };

export async function listRows(db: SupabaseClient, r: ResourceDef): Promise<{ rows: Row[]; error: boolean }> {
  const select = r.key === "projects" ? "*, project_translations(locale,title)" : "*";
  const { data, error } = await db.from(r.table).select(select).order(r.orderBy.column, { ascending: r.orderBy.ascending });
  if (error) console.error("[admin-list]", error.message);
  return { rows: (data as unknown as Row[] | null) ?? [], error: !!error };
}

export async function getRow(db: SupabaseClient, r: ResourceDef, id: string): Promise<Row | null> {
  const select = r.key === "projects" ? "*, project_translations(*)" : "*";
  const { data, error } = await db.from(r.table).select(select).eq("id", id).maybeSingle();
  if (error) console.error("[admin-get]", error.message);
  if (!data) return null;
  const row = data as unknown as Row;
  if (r.key === "projects") {
    // Fold translation rows back into localized form values.
    const tr = (row.project_translations as Record<string, unknown>[] | undefined) ?? [];
    for (const f of r.fields.filter((x) => x.translation)) {
      const val = (loc: string) => (tr.find((t) => t.locale === loc)?.[f.name] as string | null) ?? "";
      row[f.name] = { en: val("en"), fr: val("fr") };
    }
  }
  return row;
}

export async function listMedia(db: SupabaseClient): Promise<MediaItem[]> {
  const { data } = await db.from("media").select("*").order("created_at", { ascending: false }).limit(500);
  return (data as MediaItem[] | null) ?? [];
}

export function rowTitle(r: ResourceDef, row: Row): string {
  if (r.key === "projects") {
    const tr = (row.project_translations as { locale: string; title: string }[] | undefined) ?? [];
    return tr.find((t) => t.locale === "en")?.title || tr[0]?.title || String(row.slug);
  }
  const v = row[r.titleField];
  if (v && typeof v === "object") {
    const o = v as { en?: string; fr?: string };
    return o.en || o.fr || "(untitled)";
  }
  return String(v ?? "(untitled)");
}
