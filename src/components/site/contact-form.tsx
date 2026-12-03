"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import { submitContact, type ContactState } from "@/lib/contact-action";
import { contactSchema, fieldErrors, type ContactField } from "@/lib/validation/contact";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Button } from "@/components/ui/button";

const fields: { name: ContactField; type: string; autoComplete?: string; multiline?: boolean }[] = [
  { name: "name", type: "text", autoComplete: "name" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "subject", type: "text" },
  { name: "message", type: "text", multiline: true },
];

export function ContactForm({ locale, dict }: { locale: Locale; dict: Dictionary["contact"] }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });
  const [clientErrors, setClientErrors] = useState<Partial<Record<ContactField, true>>>({});
  const [startedAt, setStartedAt] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => setStartedAt(String(Date.now())), []);
  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      setClientErrors({});
    }
  }, [state]);

  const serverFields = state.status === "error" ? (state.fields ?? {}) : {};
  const errors = { ...serverFields, ...clientErrors };

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const parsed = contactSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) {
      e.preventDefault();
      const errs = fieldErrors(parsed.error);
      setClientErrors(errs);
      const first = fields.find((f) => errs[f.name]);
      if (first) e.currentTarget.querySelector<HTMLElement>(`[name="${first.name}"]`)?.focus();
    } else setClientErrors({});
  }

  const errorMessage =
    state.status === "error" && state.reason !== "validation"
      ? state.reason === "rate_limited"
        ? dict.rateLimited
        : state.reason === "unavailable"
          ? dict.unavailable
          : dict.failure
      : null;

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} noValidate className="panel space-y-5 p-6 sm:p-8">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="startedAt" value={startedAt} />
      {/* Honeypot: hidden from humans and assistive tech, attractive to bots. */}
      <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {fields.map((f) => {
        const id = `contact-${f.name}`;
        const invalid = !!errors[f.name];
        const common = {
          id,
          name: f.name,
          required: true,
          "aria-invalid": invalid,
          "aria-describedby": invalid ? `${id}-error` : undefined,
          className: "field",
          autoComplete: f.autoComplete,
        };
        return (
          <div key={f.name}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
              {dict[f.name]}
            </label>
            {f.multiline ? <textarea rows={6} maxLength={5000} {...common} /> : <input type={f.type} {...common} />}
            {invalid && (
              <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
                {dict.errors[f.name]}
              </p>
            )}
          </div>
        );
      })}

      <div aria-live="polite" role="status">
        {state.status === "success" && (
          <p className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 p-3 text-sm text-success">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden /> {dict.success}
          </p>
        )}
        {errorMessage && (
          <p className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            <AlertCircle className="size-4 shrink-0" aria-hidden /> {errorMessage}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        <Send className="size-4" aria-hidden /> {pending ? dict.sending : dict.send}
      </Button>
    </form>
  );
}
