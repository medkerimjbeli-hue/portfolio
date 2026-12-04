import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }) }));
vi.mock("@/lib/supabase/server", () => ({ createPublicClient: () => ({ rpc }) }));

const { submitContact } = await import("@/lib/contact-action");

function form(over: Record<string, string> = {}) {
  const f = new FormData();
  const base = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    subject: "Collaboration",
    message: "I would like to discuss a project with you.",
    locale: "fr",
    website: "",
    startedAt: String(Date.now() - 30_000),
  };
  Object.entries({ ...base, ...over }).forEach(([k, v]) => f.set(k, v));
  return f;
}

beforeEach(() => rpc.mockReset());

describe("contact server action", () => {
  it("submits through the rate-limited database function with a hashed IP", async () => {
    rpc.mockResolvedValue({ data: "ok", error: null });
    expect(await submitContact({ status: "idle" }, form())).toEqual({ status: "success" });
    expect(rpc).toHaveBeenCalledTimes(1);
    const [fn, args] = rpc.mock.calls[0]!;
    expect(fn).toBe("submit_contact_message");
    expect(args).toMatchObject({ p_name: "Ada Lovelace", p_locale: "fr" });
    expect(args.p_ip_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(args)).not.toContain("198.51.100.1");
  });

  it("returns field errors without calling the database", async () => {
    const r = await submitContact({ status: "idle" }, form({ email: "nope", message: "short" }));
    expect(r).toMatchObject({ status: "error", reason: "validation", fields: { email: true, message: true } });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("silently drops bot submissions (honeypot / too fast)", async () => {
    expect(await submitContact({ status: "idle" }, form({ website: "http://spam" }))).toEqual({ status: "success" });
    expect(await submitContact({ status: "idle" }, form({ startedAt: String(Date.now()) }))).toEqual({ status: "success" });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("maps database rate limiting and failures to user-facing states", async () => {
    rpc.mockResolvedValueOnce({ data: "rate_limited", error: null });
    expect(await submitContact({ status: "idle" }, form({ email: "b@example.com" }))).toMatchObject({ reason: "rate_limited" });
    rpc.mockResolvedValueOnce({ data: null, error: { code: "XX000", message: "boom" } });
    expect(await submitContact({ status: "idle" }, form({ email: "c@example.com" }))).toMatchObject({ reason: "failure" });
  });
});
