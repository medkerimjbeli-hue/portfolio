import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { resources } from "@/lib/admin/resources";

export const metadata = { title: "Overview" };

const tables = ["projects", "experiences", "achievements", "education", "skills", "certifications"] as const;

export default async function Overview() {
  const { supabase } = await requireAdminPage();
  const counts = await Promise.all(
    tables.map(async (t) => {
      const [all, pub, draft] = await Promise.all([
        supabase.from(t).select("id", { count: "exact", head: true }),
        supabase.from(t).select("id", { count: "exact", head: true }).eq("status", "published"),
        supabase.from(t).select("id", { count: "exact", head: true }).eq("status", "draft"),
      ]);
      return { t, all: all.count ?? 0, published: pub.count ?? 0, draft: draft.count ?? 0 };
    }),
  );
  const [{ count: newMessages }, { count: media }, { data: latest }] = await Promise.all([
    supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("media").select("id", { count: "exact", head: true }),
    supabase.from("contact_messages").select("id,name,subject,created_at,status").order("created_at", { ascending: false }).limit(5),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">Overview</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome back</h1>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li className="panel p-5">
          <p className="text-sm text-muted">New messages</p>
          <p className="mt-2 text-3xl font-semibold">{newMessages ?? 0}</p>
          <Link href="/admin/messages" className="mt-2 inline-block text-sm text-accent">
            Review →
          </Link>
        </li>
        <li className="panel p-5">
          <p className="text-sm text-muted">Media files</p>
          <p className="mt-2 text-3xl font-semibold">{media ?? 0}</p>
          <Link href="/admin/media" className="mt-2 inline-block text-sm text-accent">
            Library →
          </Link>
        </li>
        {counts.slice(0, 2).map((c) => (
          <li key={c.t} className="panel p-5">
            <p className="text-sm text-muted">{resources[c.t]!.label}</p>
            <p className="mt-2 text-3xl font-semibold">{c.all}</p>
            <p className="mt-2 text-xs text-muted">
              {c.published} published · {c.draft} draft
            </p>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel overflow-hidden">
          <h2 className="border-b border-line px-5 py-3 font-semibold">Content</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="px-5 py-2 font-medium">Module</th>
                <th className="px-5 py-2 font-medium">Published</th>
                <th className="px-5 py-2 font-medium">Draft</th>
                <th className="px-5 py-2 font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {counts.map((c) => (
                <tr key={c.t} className="border-t border-line">
                  <td className="px-5 py-2.5">
                    <Link href={`/admin/${c.t}`} className="hover:text-accent">
                      {resources[c.t]!.label}
                    </Link>
                  </td>
                  <td className="px-5 py-2.5">{c.published}</td>
                  <td className="px-5 py-2.5">{c.draft}</td>
                  <td className="px-5 py-2.5">{c.all}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel overflow-hidden">
          <h2 className="border-b border-line px-5 py-3 font-semibold">Latest messages</h2>
          {latest && latest.length ? (
            <ul>
              {latest.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 text-sm first:border-t-0">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{m.subject}</span>
                    <span className="text-muted">{m.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted">{new Date(m.created_at).toLocaleDateString("en-GB")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted">No messages yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
