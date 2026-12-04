"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive, Mail, MailOpen, Search, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/lib/types";
import { deleteMessage, setMessageStatus, type ActionResult } from "@/lib/admin/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./confirm";
import { PAGE_SIZE, Pagination, StatusPill } from "./resource-table";
import { cn } from "@/lib/utils";

export function MessagesInbox({ messages }: { messages: ContactMessage[] }) {
  const [filter, setFilter] = useState<"all" | "new" | "read" | "archived">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(messages[0]?.id ?? null);
  const [confirm, setConfirm] = useState(false);
  const [page, setPage] = useState(1);
  const [pending, start] = useTransition();
  const router = useRouter();

  const list = useMemo(() => {
    const q = query.toLowerCase().trim();
    return messages.filter(
      (m) => (filter === "all" || m.status === filter) && (!q || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q)),
    );
  }, [messages, filter, query]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const visible = list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const current = messages.find((m) => m.id === selected) ?? null;

  function run(p: Promise<ActionResult>) {
    start(async () => {
      const r = await p;
      if (r.ok) {
        toast.success(r.message ?? "Done");
        router.refresh();
      } else toast.error(r.error);
    });
  }

  function open(m: ContactMessage) {
    setSelected(m.id);
    if (m.status === "new") run(setMessageStatus(m.id, "read"));
  }

  if (messages.length === 0) return <p className="panel p-10 text-center text-muted">No messages yet. Submissions from the contact form will appear here.</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(280px,380px)_1fr]">
      <div className="panel overflow-hidden">
        <div className="space-y-3 border-b border-line p-3">
          <label className="relative block">
            <span className="sr-only">Search messages</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={query} onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }} placeholder="Search…" className="field pl-9" />
          </label>
          <div role="group" aria-label="Filter" className="flex gap-1">
            {(["all", "new", "read", "archived"] as const).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => {
                setFilter(f);
                setPage(1);
              }} className={cn("rounded-lg px-2.5 py-1 text-xs capitalize", filter === f ? "bg-accent-strong text-white" : "text-muted hover:bg-elevated")}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <ul className="max-h-[65vh] divide-y divide-line overflow-auto">
          {list.length === 0 && <li className="p-6 text-center text-sm text-muted">No messages match.</li>}
          {visible.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => open(m)} aria-current={selected === m.id} className={cn("block w-full px-4 py-3 text-left transition hover:bg-elevated", selected === m.id && "bg-elevated")}>
                <span className="flex items-center justify-between gap-2">
                  <span className={cn("truncate text-sm", m.status === "new" && "font-semibold")}>{m.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-muted">{new Date(m.created_at).toLocaleDateString("en-GB")}</span>
                </span>
                <span className="block truncate text-sm text-muted">{m.subject}</span>
              </button>
            </li>
          ))}
        </ul>
        <Pagination page={safePage} pages={pages} onPage={setPage} />
      </div>

      <div className="panel p-6" aria-busy={pending}>
        {current ? (
          <article>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{current.subject}</h2>
                <p className="mt-1 text-sm text-muted">
                  {current.name} · <a href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject}`)}`} className="text-accent">{current.email}</a> · {current.locale.toUpperCase()} ·{" "}
                  {new Date(current.created_at).toLocaleString("en-GB")}
                </p>
              </div>
              <StatusPill status={current.status} />
            </div>
            {/* Rendered as text: React escapes it, so submitted HTML cannot execute. */}
            <p className="mt-6 whitespace-pre-wrap break-words leading-relaxed">{current.message}</p>
            <div className="mt-8 flex flex-wrap gap-2 border-t border-line pt-4">
              {current.status !== "read" && (
                <Button variant="secondary" size="sm" disabled={pending} onClick={() => run(setMessageStatus(current.id, "read"))}>
                  <MailOpen className="size-4" aria-hidden /> Mark read
                </Button>
              )}
              {current.status !== "new" && (
                <Button variant="secondary" size="sm" disabled={pending} onClick={() => run(setMessageStatus(current.id, "new"))}>
                  <Mail className="size-4" aria-hidden /> Mark unread
                </Button>
              )}
              {current.status !== "archived" && (
                <Button variant="secondary" size="sm" disabled={pending} onClick={() => run(setMessageStatus(current.id, "archived"))}>
                  <Archive className="size-4" aria-hidden /> Archive
                </Button>
              )}
              <Button variant="ghost" size="sm" className="ml-auto hover:text-danger" disabled={pending} onClick={() => setConfirm(true)}>
                <Trash2 className="size-4" aria-hidden /> Delete
              </Button>
            </div>
          </article>
        ) : (
          <p className="text-muted">Select a message.</p>
        )}
      </div>
      <ConfirmDialog
        open={confirm}
        title="Delete this message?"
        body="The message will be permanently removed. This cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          if (current) {
            setSelected(null);
            run(deleteMessage(current.id));
          }
        }}
      />
    </div>
  );
}
