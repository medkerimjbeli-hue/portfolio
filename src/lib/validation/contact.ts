import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "name").max(100, "name"),
  email: z.string().trim().max(254, "email").email("email"),
  subject: z.string().trim().min(2, "subject").max(150, "subject"),
  message: z.string().trim().min(10, "message").max(5000, "message"),
  locale: z.enum(["en", "fr"]).default("en"),
});
export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "subject" | "message";

/** Minimum time a human needs to fill the form; faster submissions are treated as bots. */
export const MIN_FILL_MS = 3000;

export function checkSpamSignals(input: { honeypot?: string | null; startedAt?: string | null }, now = Date.now()) {
  if (input.honeypot && input.honeypot.trim() !== "") return "honeypot" as const;
  const started = Number(input.startedAt);
  if (!Number.isFinite(started) || started <= 0 || now - started < MIN_FILL_MS || now - started > 1000 * 60 * 60 * 24)
    return "timing" as const;
  return null;
}

export function fieldErrors(error: z.ZodError): Partial<Record<ContactField, true>> {
  const out: Partial<Record<ContactField, true>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "name" || key === "email" || key === "subject" || key === "message") out[key] = true;
  }
  return out;
}
