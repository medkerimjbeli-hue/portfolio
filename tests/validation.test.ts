import { describe, expect, it } from "vitest";
import { checkSpamSignals, contactSchema, fieldErrors, MIN_FILL_MS } from "@/lib/validation/contact";
import { createRateLimiter } from "@/lib/rate-limit";
import { detectImageType } from "@/lib/admin/upload";
import { safeUrl, slugify, isPlaceholder, formatMonth } from "@/lib/utils";

const valid = { name: "Ada", email: "ada@example.com", subject: "Hello", message: "A message long enough.", locale: "en" };

describe("contact form validation", () => {
  it("accepts a valid submission and trims input", () => {
    const r = contactSchema.safeParse({ ...valid, name: "  Ada  " });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.name).toBe("Ada");
  });

  it.each([
    ["name", { name: "A" }],
    ["email", { email: "not-an-email" }],
    ["subject", { subject: "" }],
    ["message", { message: "short" }],
    ["message", { message: "x".repeat(5001) }],
  ])("rejects invalid %s", (field, patch) => {
    const r = contactSchema.safeParse({ ...valid, ...patch });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)).toHaveProperty(field, true);
  });

  it("rejects unsupported locales", () => {
    expect(contactSchema.safeParse({ ...valid, locale: "de" }).success).toBe(false);
  });
});

describe("spam protection", () => {
  const now = 1_000_000_000;
  it("flags filled honeypot", () => {
    expect(checkSpamSignals({ honeypot: "http://spam", startedAt: String(now - 10_000) }, now)).toBe("honeypot");
  });
  it("flags submissions faster than a human can type", () => {
    expect(checkSpamSignals({ honeypot: "", startedAt: String(now - MIN_FILL_MS + 1) }, now)).toBe("timing");
    expect(checkSpamSignals({ honeypot: "", startedAt: "" }, now)).toBe("timing");
  });
  it("passes a normal human submission", () => {
    expect(checkSpamSignals({ honeypot: "", startedAt: String(now - 20_000) }, now)).toBeNull();
  });
});

describe("rate limiter", () => {
  it("allows up to the limit within a window then blocks, and resets", () => {
    const rl = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(rl.check("a", 0).ok).toBe(true);
    expect(rl.check("a", 10).ok).toBe(true);
    expect(rl.check("a", 20).ok).toBe(false);
    expect(rl.check("b", 20).ok).toBe(true);
    expect(rl.check("a", 1001).ok).toBe(true);
  });
});

describe("upload validation (magic bytes)", () => {
  const pad = (arr: number[]) => new Uint8Array([...arr, ...new Array(16).fill(0)]);
  it("detects allowed image types", () => {
    expect(detectImageType(pad([0xff, 0xd8, 0xff, 0xe0]))?.mime).toBe("image/jpeg");
    expect(detectImageType(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.mime).toBe("image/png");
    expect(detectImageType(pad([..."GIF89a"].map((c) => c.charCodeAt(0))))?.mime).toBe("image/gif");
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
    expect(detectImageType(webp)?.mime).toBe("image/webp");
  });
  it("rejects SVG, HTML and executables even if renamed", () => {
    expect(detectImageType(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>'))).toBeNull();
    expect(detectImageType(new TextEncoder().encode("<!doctype html><html>"))).toBeNull();
    expect(detectImageType(pad([0x4d, 0x5a, 0x90, 0x00]))).toBeNull();
    expect(detectImageType(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});

describe("utils", () => {
  it("only allows http(s) URLs", () => {
    expect(safeUrl("https://example.com")).toBe("https://example.com/");
    expect(safeUrl("javascript:alert(1)")).toBeNull();
    expect(safeUrl("data:text/html,hi")).toBeNull();
    expect(safeUrl("")).toBeNull();
  });
  it("slugifies accented titles", () => {
    expect(slugify("Projet Été — Ben Arous!")).toBe("projet-ete-ben-arous");
  });
  it("detects placeholders in both languages", () => {
    expect(isPlaceholder("[PLACEHOLDER] bio")).toBe(true);
    expect(isPlaceholder("[À COMPLÉTER] bio")).toBe(true);
    expect(isPlaceholder("Real text")).toBe(false);
  });
  it("formats dates per locale", () => {
    expect(formatMonth("2025-03-01", "en")).toMatch(/Mar/);
    expect(formatMonth("2025-03-01", "fr")).toMatch(/mars/);
    expect(formatMonth(null, "en")).toBe("");
  });
});
