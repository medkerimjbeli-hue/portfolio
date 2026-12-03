"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveSettings } from "@/lib/admin/actions";
import { Button } from "@/components/ui/button";

type Loc = { en?: string; fr?: string };

export function SettingsForm({ seo, contact }: { seo: Record<string, unknown>; contact: Record<string, unknown> }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const title = (seo.title ?? {}) as Loc;
  const description = (seo.description ?? {}) as Loc;
  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveSettings(fd);
          if (r.ok) {
            toast.success(r.message ?? "Saved");
            router.refresh();
          } else toast.error(r.error);
        });
      }}
    >
      <fieldset className="panel grid gap-4 p-6 md:grid-cols-2">
        <legend className="px-1 font-semibold">Default SEO</legend>
        {(["en", "fr"] as const).map((l) => (
          <div key={l} className="space-y-4">
            <label className="block text-sm font-medium">
              Site title ({l.toUpperCase()})
              <input name={`seo.title.${l}`} defaultValue={title[l]} required maxLength={70} className="field mt-1.5" />
            </label>
            <label className="block text-sm font-medium">
              Meta description ({l.toUpperCase()})
              <textarea name={`seo.description.${l}`} defaultValue={description[l]} required maxLength={170} rows={3} className="field mt-1.5" />
            </label>
          </div>
        ))}
      </fieldset>
      <fieldset className="panel grid gap-4 p-6 md:grid-cols-2">
        <legend className="px-1 font-semibold">Contact</legend>
        <label className="block text-sm font-medium">
          Public contact email
          <input name="contact.email" type="email" defaultValue={(contact.email as string) ?? ""} className="field mt-1.5" />
        </label>
        <label className="flex items-center gap-3 self-end pb-3 text-sm font-medium">
          <input name="contact.available" type="checkbox" defaultChecked={contact.available !== false} className="size-4 accent-[var(--accent)]" />
          Open to opportunities
        </label>
      </fieldset>
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
