import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Authentication/authorization tests for the server-side guard and admin actions.
 * Supabase is mocked so we can simulate anonymous, non-admin and admin sessions.
 */
const state: {
  user: { id: string; email: string } | null;
  isAdmin: boolean;
  configured: boolean;
  writes: string[];
  failures: Map<string, number>;
} = {
  user: null,
  isAdmin: false,
  configured: true,
  writes: [],
  failures: new Map(),
};

function chain(table: string) {
  const c: Record<string, unknown> = {};
  const self = new Proxy(c, {
    get(_t, prop) {
      if (prop === "then") return (res: (v: unknown) => void) => res({ data: { id: "11111111-1111-4111-8111-111111111111" }, error: null });
      if (prop === "single" || prop === "maybeSingle") return () => Promise.resolve({ data: { id: "11111111-1111-4111-8111-111111111111", path: "x" }, error: null });
      if (prop === "insert" || prop === "update" || prop === "delete" || prop === "upsert")
        return () => {
          state.writes.push(`${String(prop)}:${table}`);
          return self;
        };
      return () => self;
    },
  });
  return self;
}

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-real-ip": "203.0.113.7" }) }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createSessionClient: async () =>
    state.configured
      ? {
          auth: {
            getUser: async () => ({ data: { user: state.user }, error: state.user ? null : new Error("no session") }),
            signInWithPassword: async ({ password }: { password: string }) => {
              if (password === "correct-password") {
                state.user = { id: "u1", email: "a@b.co" };
                return { error: null };
              }
              return { error: new Error("bad") };
            },
            signOut: async () => {
              state.user = null;
            },
          },
          // Mirrors the database throttle functions (login_is_locked / record_login_attempt).
          rpc: async (fn: string, args: Record<string, unknown> = {}) => {
            if (fn === "is_admin") return { data: !!state.user && state.isAdmin, error: null };
            const key = String(args.p_key_hash);
            if (fn === "login_is_locked") return { data: (state.failures.get(key) ?? 0) >= Number(args.p_max), error: null };
            if (fn === "record_login_attempt") {
              state.failures.set(key, args.p_succeeded ? 0 : (state.failures.get(key) ?? 0) + 1);
              return { data: null, error: null };
            }
            return { data: null, error: null };
          },
          from: (t: string) => chain(t),
        }
      : null,
  createPublicClient: () => null,
}));

const { getAdminContext, requireAdminPage, AuthError } = await import("@/lib/auth");
const actions = await import("@/lib/admin/actions");

const ID = "11111111-1111-4111-8111-111111111111";
function projectForm() {
  const f = new FormData();
  Object.entries({ "title.en": "X", slug: "x", category: "Web", project_status: "completed", status: "draft" }).forEach(([k, v]) => f.set(k, v));
  return f;
}

beforeEach(() => {
  state.user = null;
  state.isAdmin = false;
  state.configured = true;
  state.writes = [];
  state.failures = new Map();
});

describe("admin guard", () => {
  it("rejects anonymous visitors", async () => {
    await expect(getAdminContext()).rejects.toMatchObject({ code: "unauthenticated" });
  });

  it("rejects authenticated users who are not in the admins table", async () => {
    state.user = { id: "u2", email: "x@y.z" };
    await expect(getAdminContext()).rejects.toMatchObject({ code: "forbidden" });
  });

  it("accepts admins", async () => {
    state.user = { id: "u1", email: "a@b.co" };
    state.isAdmin = true;
    await expect(getAdminContext()).resolves.toHaveProperty("user.id", "u1");
  });

  it("reports missing configuration", async () => {
    state.configured = false;
    const e = await getAdminContext().catch((x) => x);
    expect(e).toBeInstanceOf(AuthError);
    expect(e.code).toBe("unconfigured");
  });

  it("redirects pages to the login screen", async () => {
    await expect(requireAdminPage()).rejects.toThrow("REDIRECT:/admin/login?error=unauthenticated");
  });
});

describe("admin actions authorization", () => {
  it("anonymous callers cannot write", async () => {
    const r = await actions.saveResource("projects", null, projectForm());
    expect(r.ok).toBe(false);
    expect(state.writes).toHaveLength(0);
    expect((await actions.deleteResource("projects", ID)).ok).toBe(false);
    expect((await actions.setMessageStatus(ID, "read")).ok).toBe(false);
    expect(state.writes).toHaveLength(0);
  });

  it("non-admin users cannot write", async () => {
    state.user = { id: "u2", email: "x@y.z" };
    expect((await actions.saveResource("projects", null, projectForm())).ok).toBe(false);
    expect((await actions.setResourceStatus("projects", ID, "published")).ok).toBe(false);
    expect(state.writes).toHaveLength(0);
  });

  it("admins can create a project and its translations", async () => {
    state.user = { id: "u1", email: "a@b.co" };
    state.isAdmin = true;
    const r = await actions.saveResource("projects", null, projectForm());
    expect(r).toMatchObject({ ok: true });
    expect(state.writes).toEqual(["insert:projects", "upsert:project_translations"]);
  });

  it("rejects unknown resources and malformed ids before touching the database", async () => {
    state.user = { id: "u1", email: "a@b.co" };
    state.isAdmin = true;
    expect((await actions.saveResource("admins", null, new FormData())).ok).toBe(false);
    expect((await actions.deleteResource("projects", "1 or 1=1")).ok).toBe(false);
    expect((await actions.setResourceStatus("projects", ID, "pwned")).ok).toBe(false);
    expect(state.writes).toHaveLength(0);
  });

  it("returns field errors for invalid content", async () => {
    state.user = { id: "u1", email: "a@b.co" };
    state.isAdmin = true;
    const f = projectForm();
    f.set("slug", "NOT VALID");
    const r = await actions.saveResource("projects", null, f);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors).toHaveProperty("slug");
  });
});

describe("sign in", () => {
  it("rejects wrong credentials with a generic message", async () => {
    const f = new FormData();
    f.set("email", "a@b.co");
    f.set("password", "wrong-password");
    expect(await actions.signIn(null, f)).toEqual({ error: "Invalid email or password." });
  });

  it("signs out valid users who are not admins", async () => {
    const f = new FormData();
    f.set("email", "a@b.co");
    f.set("password", "correct-password");
    const r = await actions.signIn(null, f);
    expect(r.error).toMatch(/not authorized/);
    expect(state.user).toBeNull();
  });

  it("redirects admins to the dashboard", async () => {
    state.isAdmin = true;
    const f = new FormData();
    f.set("email", "admin@b.co");
    f.set("password", "correct-password");
    await expect(actions.signIn(null, f)).rejects.toThrow("REDIRECT:/admin");
  });

  it("locks out after repeated failures via the shared database throttle", async () => {
    const f = new FormData();
    f.set("email", "lock@b.co");
    f.set("password", "wrong-password");
    for (let i = 0; i < 5; i++) await actions.signIn(null, f);
    // Every failure was recorded under hashed keys only (no raw email/IP stored).
    for (const k of state.failures.keys()) expect(k).toMatch(/^[a-f0-9]{64}$/);
    f.set("password", "correct-password");
    expect((await actions.signIn(null, f)).error).toMatch(/Too many attempts/);
  });
});
