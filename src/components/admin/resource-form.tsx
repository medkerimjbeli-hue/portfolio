"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Eye, ImagePlus, X } from "lucide-react";
import type { FieldDef, ResourceDef } from "@/lib/admin/resources";
import { saveResource } from "@/lib/admin/actions";
import type { MediaItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { slugify, cn } from "@/lib/utils";

type Values = Record<string, unknown>;
type Loc<T = string> = { en?: T; fr?: T };

function toText(f: FieldDef, v: unknown): string {
  if (v === null || v === undefined) return "";
  switch (f.type) {
    case "tags":
      return Array.isArray(v) ? v.join(", ") : "";
    case "images":
      return Array.isArray(v) ? v.join("\n") : "";
    case "links":
      return Array.isArray(v) ? (v as { label: string; url: string }[]).map((l) => `${l.label} | ${l.url}`).join("\n") : "";
    case "date":
      return String(v).slice(0, 10);
    default:
      return String(v);
  }
}

function MediaPicker({ media, onPick, onClose }: { media: MediaItem[]; onPick: (url: string) => void; onClose: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Media library" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="panel max-h-[80vh] w-full max-w-3xl overflow-auto p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Choose an image</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-lg hover:bg-elevated">
            <X className="size-4" aria-hidden />
          </button>
        </div>
        {media.length === 0 ? (
          <p className="text-sm text-muted">
            No images yet. Upload some in the{" "}
            <Link href="/admin/media" className="text-accent">
              media library
            </Link>
            .
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {media.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onPick(m.url)} className="group block w-full overflow-hidden rounded-lg border border-line focus-visible:ring-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.alt?.en || ""} className="aspect-square w-full object-cover transition group-hover:scale-105" loading="lazy" />
                  <span className="block truncate px-2 py-1 text-left text-[11px] text-muted">{m.folder}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Field({
  f,
  value,
  error,
  media,
}: {
  f: FieldDef;
  value: unknown;
  error?: string;
  media: MediaItem[];
}) {
  const id = `f-${f.name}`;
  const [picker, setPicker] = useState<null | "single" | "multi">(null);
  const [text, setText] = useState(() => toText(f, value));
  const describedBy = [f.help ? `${id}-help` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const common = { id, name: f.name, "aria-invalid": !!error, "aria-describedby": describedBy, className: "field" };

  const label = (
    <label htmlFor={f.type.startsWith("localized") ? `${id}-en` : id} className="mb-1.5 block text-sm font-medium">
      {f.label} {f.required && <span className="text-danger">*</span>}
    </label>
  );
  const foot = (
    <>
      {f.help && (
        <p id={`${id}-help`} className="mt-1 text-xs text-muted">
          {f.help}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </>
  );

  if (f.type === "boolean")
    return (
      <div className="flex items-center gap-3">
        <input id={id} name={f.name} type="checkbox" defaultChecked={Boolean(value)} className="size-4 accent-[var(--accent)]" />
        <label htmlFor={id} className="text-sm font-medium">
          {f.label}
        </label>
      </div>
    );

  if (f.type === "localizedText" || f.type === "localizedTextarea" || f.type === "localizedList") {
    const v = (value as Loc<string | string[]>) ?? {};
    const show = (x: string | string[] | undefined) => (Array.isArray(x) ? x.join("\n") : (x ?? ""));
    const multiline = f.type !== "localizedText";
    return (
      <fieldset className="md:col-span-2">
        {label}
        <div className="grid gap-3 md:grid-cols-2">
          {(["en", "fr"] as const).map((loc) => (
            <div key={loc}>
              <span className="mb-1 block font-mono text-[10px] tracking-wider text-muted uppercase">{loc === "en" ? "English" : "Français"}</span>
              {multiline ? (
                <textarea id={`${id}-${loc}`} name={`${f.name}.${loc}`} defaultValue={show(v[loc])} rows={f.max && f.max <= 600 ? 3 : 6} maxLength={f.max} lang={loc} aria-invalid={!!error} aria-describedby={describedBy} className="field" />
              ) : (
                <input id={`${id}-${loc}`} name={`${f.name}.${loc}`} defaultValue={show(v[loc])} maxLength={f.max} lang={loc} aria-invalid={!!error} aria-describedby={describedBy} className="field" />
              )}
            </div>
          ))}
        </div>
        {foot}
      </fieldset>
    );
  }

  if (f.type === "select")
    return (
      <div>
        {label}
        <select {...common} defaultValue={String(value ?? f.options?.[0]?.value ?? "")}>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {foot}
      </div>
    );

  if (f.type === "image" || f.type === "images") {
    const urls = f.type === "image" ? (text ? [text] : []) : text.split("\n").filter(Boolean);
    return (
      <div className="md:col-span-2">
        {label}
        <div className="flex gap-2">
          {f.type === "image" ? (
            <input {...common} type="url" value={text} onChange={(e) => setText(e.target.value)} placeholder="https://…" />
          ) : (
            <textarea {...common} rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="One image URL per line" />
          )}
          <Button type="button" variant="secondary" onClick={() => setPicker(f.type === "image" ? "single" : "multi")} aria-label={`Choose ${f.label} from media library`}>
            <ImagePlus className="size-4" aria-hidden />
          </Button>
        </div>
        {urls.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {urls.map((u) => (
              <li key={u} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="size-20 rounded-lg border border-line object-cover" />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setText(f.type === "image" ? "" : urls.filter((x) => x !== u).join("\n"))}
                  className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-danger text-white"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {foot}
        {picker && (
          <MediaPicker
            media={media}
            onClose={() => setPicker(null)}
            onPick={(url) => {
              setText(picker === "single" ? url : [...urls, url].join("\n"));
              setPicker(null);
            }}
          />
        )}
      </div>
    );
  }

  const textarea = f.type === "textarea" || f.type === "links";
  const inputType = f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "url" ? "url" : f.type === "email" ? "email" : "text";
  return (
    <div className={cn(textarea && "md:col-span-2")}>
      {label}
      {textarea ? (
        <textarea {...common} rows={4} defaultValue={text} placeholder={f.type === "links" ? "LinkedIn | https://linkedin.com/in/…" : undefined} />
      ) : (
        <input {...common} type={inputType} defaultValue={text} maxLength={f.max} />
      )}
      {foot}
    </div>
  );
}

export function ResourceForm({
  resource,
  id,
  initial,
  media,
  previewHref,
}: {
  resource: Pick<ResourceDef, "key" | "fields" | "singular" | "hasStatus" | "singleton">;
  id: string | null;
  initial: Values;
  media: MediaItem[];
  previewHref: string | null;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const router = useRouter();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const intent = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (resource.hasStatus && (intent === "draft" || intent === "published")) fd.set("status", intent);
    if (resource.key === "projects" && !String(fd.get("slug") ?? "").trim()) fd.set("slug", slugify(String(fd.get("title.en") ?? "")));
    start(async () => {
      const res = await saveResource(resource.key, id, fd);
      if (res.ok) {
        setErrors({});
        toast.success(res.message ?? "Saved");
        if (!id && res.id && !resource.singleton) router.replace(`/admin/${resource.key}/${res.id}`);
        else router.refresh();
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
        const first = Object.keys(res.fieldErrors ?? {})[0];
        if (first) (document.getElementById(`f-${first}`) ?? document.getElementById(`f-${first}-en`))?.focus();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" aria-busy={pending}>
      <div className="panel grid gap-5 p-6 md:grid-cols-2">
        {resource.fields.map((f) => (
          <Field key={f.name} f={f} value={initial[f.name]} error={errors[f.name]} media={media} />
        ))}
      </div>
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-line bg-surface/90 p-3 backdrop-blur">
        {previewHref && (
          <Link href={previewHref} target="_blank" className="mr-auto inline-flex items-center gap-2 px-3 text-sm text-muted hover:text-fg">
            <Eye className="size-4" aria-hidden /> Preview saved version
          </Link>
        )}
        {resource.hasStatus ? (
          <>
            <Button type="submit" value="draft" variant="secondary" disabled={pending}>
              Save draft
            </Button>
            <Button type="submit" value="keep" variant="secondary" disabled={pending}>
              Save
            </Button>
            <Button type="submit" value="published" disabled={pending}>
              {pending ? "Saving…" : "Save & publish"}
            </Button>
          </>
        ) : (
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : `Save ${resource.singular.toLowerCase()}`}
          </Button>
        )}
      </div>
    </form>
  );
}
