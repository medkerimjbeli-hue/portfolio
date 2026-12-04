"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Trash2, Upload } from "lucide-react";
import type { MediaItem } from "@/lib/types";
import { deleteMedia, updateMedia, uploadMedia, type ActionResult } from "@/lib/admin/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./confirm";
import { cn } from "@/lib/utils";

const MAX = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

export function MediaLibrary({ media }: { media: MediaItem[] }) {
  const [folder, setFolder] = useState("all");
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [toDelete, setToDelete] = useState<MediaItem | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const uploadRef = useRef<HTMLFormElement>(null);
  const folders = useMemo(() => Array.from(new Set(media.map((m) => m.folder))).sort(), [media]);
  const shown = folder === "all" ? media : media.filter((m) => m.folder === folder);

  function run(p: Promise<ActionResult>, after?: () => void) {
    start(async () => {
      const r = await p;
      if (r.ok) {
        toast.success(r.message ?? "Done");
        after?.();
        router.refresh();
      } else toast.error(r.error);
    });
  }

  function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) return toast.error("Choose an image first.");
    if (file.size > MAX) return toast.error("Images must be 5 MB or smaller.");
    if (!ACCEPT.split(",").includes(file.type)) return toast.error("Unsupported file type.");
    run(uploadMedia(fd), () => uploadRef.current?.reset());
  }

  return (
    <div className="space-y-6">
      <form ref={uploadRef} onSubmit={onUpload} className="panel grid gap-4 p-5 md:grid-cols-[1fr_160px_1fr_1fr_auto] md:items-end">
        <div>
          <label htmlFor="file" className="mb-1.5 block text-sm font-medium">
            Image
          </label>
          <input id="file" name="file" type="file" accept={ACCEPT} required className="field file:mr-3 file:rounded-md file:border-0 file:bg-elevated file:px-2 file:py-1 file:text-sm" />
        </div>
        <div>
          <label htmlFor="folder" className="mb-1.5 block text-sm font-medium">
            Folder
          </label>
          <input id="folder" name="folder" defaultValue="general" pattern="[a-z0-9-]{1,40}" className="field" list="folders" />
          <datalist id="folders">
            {folders.map((f) => (
              <option key={f} value={f} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="alt-en" className="mb-1.5 block text-sm font-medium">
            Alt text (EN)
          </label>
          <input id="alt-en" name="alt.en" maxLength={300} className="field" />
        </div>
        <div>
          <label htmlFor="alt-fr" className="mb-1.5 block text-sm font-medium">
            Alt text (FR)
          </label>
          <input id="alt-fr" name="alt.fr" maxLength={300} className="field" />
        </div>
        <Button type="submit" disabled={pending}>
          <Upload className="size-4" aria-hidden /> {pending ? "Working…" : "Upload"}
        </Button>
      </form>

      <div role="group" aria-label="Folders" className="flex flex-wrap gap-2">
        {["all", ...folders].map((f) => (
          <button key={f} type="button" aria-pressed={folder === f} onClick={() => setFolder(f)} className={cn("rounded-full border px-3 py-1 text-sm", folder === f ? "border-accent-strong bg-accent-strong text-white" : "border-line text-muted hover:text-fg")}>
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="panel p-10 text-center text-muted">No images yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((m) => (
            <li key={m.id} className="panel group overflow-hidden">
              <button type="button" onClick={() => setEditing(m)} className="block w-full" aria-label={`Edit details for ${m.alt?.en || m.path}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.alt?.en || ""} loading="lazy" className="aspect-square w-full object-cover" />
              </button>
              <div className="flex items-center justify-between gap-1 p-2">
                <span className="truncate font-mono text-[11px] text-muted">
                  {m.folder} · {Math.round(m.size_bytes / 1024)} KB
                </span>
                <span className="flex">
                  <button
                    type="button"
                    aria-label="Copy URL"
                    title="Copy URL"
                    className="grid size-7 place-items-center rounded-md text-muted hover:bg-elevated hover:text-fg"
                    onClick={() => navigator.clipboard.writeText(m.url).then(() => toast.success("URL copied"))}
                  >
                    <Copy className="size-3.5" aria-hidden />
                  </button>
                  <button type="button" aria-label="Delete image" title="Delete" className="grid size-7 place-items-center rounded-md text-muted hover:bg-elevated hover:text-danger" onClick={() => setToDelete(m)}>
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <div role="dialog" aria-modal="true" aria-labelledby="media-edit-title" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
          <form
            className="panel w-full max-w-md space-y-4 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              run(updateMedia(editing.id, new FormData(e.currentTarget)), () => setEditing(null));
            }}
          >
            <h2 id="media-edit-title" className="font-semibold">
              Image details
            </h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={editing.url} alt="" className="max-h-48 w-full rounded-lg object-contain" />
            <label className="block text-sm font-medium">
              Folder
              <input name="folder" defaultValue={editing.folder} className="field mt-1.5" />
            </label>
            <label className="block text-sm font-medium">
              Alt text (EN)
              <input name="alt.en" defaultValue={editing.alt?.en} maxLength={300} className="field mt-1.5" />
            </label>
            <label className="block text-sm font-medium">
              Alt text (FR)
              <input name="alt.fr" defaultValue={editing.alt?.fr} maxLength={300} className="field mt-1.5" />
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                Save
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this image?"
        body="The file is removed from storage. Pages still referencing its URL will show a broken image."
        confirmLabel="Delete"
        danger
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const m = toDelete!;
          setToDelete(null);
          run(deleteMedia(m.id));
        }}
      />
    </div>
  );
}
