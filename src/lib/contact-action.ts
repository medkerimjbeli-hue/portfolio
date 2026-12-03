"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { checkSpamSignals, contactSchema, fieldErrors, type ContactField } from "@/lib/validation/contact";
import { createRateLimiter } from "@/lib/rate-limit";
import { createPublicClient } from "@/lib/supabase/server";

export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; reason: "validation" | "rate_limited" | "unavailable" | "failure"; fields?: Partial<Record<ContactField, true>> };

const limiter = createRateLimiter({ limit: 3, windowMs: 60 * 60 * 1000 });
const DB_LIMIT_PER_HOUR = 5;

async function clientIpHash() {
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const salt = process.env.CONTACT_HASH_SALT || "dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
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

  const ipHash = await clientIpHash();
  if (!limiter.check(ipHash).ok) return { status: "error", reason: "rate_limited" };
  const { data: recent, error: rateErr } = await db.rpc("recent_message_count", { p_ip_hash: ipHash, p_minutes: 60 });
  if (!rateErr && typeof recent === "number" && recent >= DB_LIMIT_PER_HOUR) return { status: "error", reason: "rate_limited" };

  const { error } = await db.from("contact_messages").insert({ ...parsed.data, ip_hash: ipHash, status: "new" });
  if (error) {
    console.error("[contact]", error.code, error.message);
    return { status: "error", reason: "failure" };
  }
  return { status: "success" };
}
