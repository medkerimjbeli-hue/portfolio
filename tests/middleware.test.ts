// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
const { middleware } = await import("@/middleware");

function req(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(path, "http://localhost:3000"), { headers });
}

describe("routing middleware", () => {
  it("redirects the root to the negotiated locale", async () => {
    const res = await middleware(req("/", { "accept-language": "fr-FR,fr;q=0.9" }));
    expect(res.headers.get("location")).toBe("http://localhost:3000/fr");
  });

  it("respects a saved language preference over the browser header", async () => {
    const res = await middleware(req("/projects", { "accept-language": "fr", cookie: "NEXT_LOCALE=en" }));
    expect(res.headers.get("location")).toBe("http://localhost:3000/en/projects");
  });

  it("persists the locale of a visited localized page", async () => {
    const res = await middleware(req("/fr/about"));
    expect(res.headers.get("location")).toBeNull();
    expect(res.cookies.get("NEXT_LOCALE")?.value).toBe("fr");
  });

  it("blocks the dashboard when auth is not configured (fails closed)", async () => {
    const res = await middleware(req("/admin/projects"));
    expect(res.headers.get("location")).toContain("/admin/login");
  });

  it("allows the login page itself", async () => {
    const res = await middleware(req("/admin/login"));
    expect(res.headers.get("location")).toBeNull();
  });
});
