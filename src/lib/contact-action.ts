"use server";

import { headers } from "next/headers";
import { checkSpamSignals, contactSchema, fieldErrors, type ContactField } from "@/lib/validation/contact";
import { createRateLimiter } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/server";
import { hashKey } from "@/lib/hash";

export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; reason: "validation" | "rate_limited" | "unavailable" | "failure"; fields?: Partial<Record<ContactField, true>> };

// Per-instance burst guard. The authoritative, shared limit (5/hour per IP, 200/hour
// globally) is enforced inside Postgres by submit_contact_message().
const burst = createRateLimiter({ limit: 3, windowMs: 10 * 60 * 1000 });

async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const spam = checkSpamSignals({
    honeypot: formData.get("website") as string | null,
    startedAt: formData.get("startedAt") as string | null,
  });
  // Pretend success to bots so they get no signal.
  if (spam) return { status: "success" };

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) return { status: "error", reason: "validation", fields: fieldErrors(parsed.error) };

  const db = createPublicClient();
  if (!db) return { status: "error", reason: "unavailable" };

  const ipHash = hashKey(`ip:${await clientIp()}`);
  if (!burst.check(ipHash).ok) return { status: "error", reason: "rate_limited" };

  const { data, error } = await db.rpc("submit_contact_message", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_subject: parsed.data.subject,
    p_message: parsed.data.message,
    p_locale: parsed.data.locale,
    p_ip_hash: ipHash,
  });
  if (error) {
    console.error("[contact]", error.code, error.message);
    return { status: "error", reason: "failure" };
  }
  if (data === "rate_limited") return { status: "error", reason: "rate_limited" };
  if (data !== "ok") return { status: "error", reason: "failure" };
  return { status: "success" };
}
