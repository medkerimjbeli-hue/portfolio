// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { as, asOwner, createTestDb, errorAs } from "./harness";

/**
 * Executes the real migrations on a real Postgres engine and checks the policies by
 * acting as Supabase's anon / authenticated roles.
 */
let db: PGlite;
const HASH = "a".repeat(64);
const HASH2 = "b".repeat(64);

beforeAll(async () => {
  db = await createTestDb();
  // The seeded content is all published, so add one draft to prove drafts stay hidden.
  await asOwner(
    db,
    `with p as (insert into projects (slug, category, status, sort_order) values ('draft-fixture', 'web', 'draft', 99) returning id)
     insert into project_translations (project_id, locale, title) select id, l, 'Draft Fixture' from p, unnest(array['en','fr']) l`,
  );
}, 60_000);

describe("migrations", () => {
  it("apply cleanly and seed the verified content", async () => {
    const slugs = await asOwner(db, "select slug, status::text, featured from projects order by sort_order");
    expect(slugs).toEqual([
      { slug: "we-are-ben-arous", status: "published", featured: true },
      { slug: "cyberguard-cli", status: "published", featured: true },
      { slug: "space-dodge", status: "published", featured: true },
      { slug: "sleepy", status: "published", featured: false },
      { slug: "sixonenine", status: "published", featured: false },
      { slug: "masroufi", status: "published", featured: false },
      { slug: "draft-fixture", status: "draft", featured: false },
    ]);
    const tr = await asOwner(db, "select count(*)::int as n from project_translations");
    expect(tr[0]).toEqual({ n: 14 });
    const counts = await asOwner(
      db,
      `select (select count(*) from experiences)::int as e, (select count(*) from education)::int as ed,
              (select count(*) from achievements)::int as a, (select count(*) from certifications)::int as c,
              (select count(*) from skills)::int as s, (select count(*) from profiles)::int as p`,
    );
    expect(counts[0]).toEqual({ e: 10, ed: 2, a: 4, c: 1, s: 46, p: 1 });
    const placeholders = await asOwner(db, "select count(*)::int as n from profiles where biography::text ~ 'PLACEHOLDER|COMPLÉTER'");
    expect(placeholders[0]).toEqual({ n: 0 });
  });
});

describe("public (anon) access", () => {
  it("sees only published projects and their translations", async () => {
    const rows = await as<{ slug: string }>(db, "anon", "select slug from projects order by slug");
    expect(rows.map((r) => r.slug)).not.toContain("draft-fixture");
    expect(rows).toHaveLength(6);
    const tr = await as<{ title: string }>(db, "anon", "select title from project_translations");
    expect(tr.map((t) => t.title)).not.toContain("Draft Fixture");
  });

  it("cannot see drafts or archived items in any content table", async () => {
    await asOwner(db, "insert into skills (name, category, status) values ('Secret', 'tools', 'draft'), ('Old', 'tools', 'archived')");
    const rows = await as<{ name: string }>(db, "anon", "select name from skills");
    expect(rows.map((r) => r.name)).not.toContain("Secret");
    expect(rows.map((r) => r.name)).not.toContain("Old");
  });

  it.each(["projects", "experiences", "achievements", "skills", "media", "site_settings", "profiles"])(
    "cannot insert into %s",
    async (table) => {
      const sql =
        table === "site_settings"
          ? "insert into site_settings (key, value) values ('x', '{}')"
          : table === "media"
            ? "insert into media (path, url, mime_type, size_bytes) values ('a', 'b', 'image/png', 1)"
            : table === "profiles"
              ? "insert into profiles (full_name) values ('x')"
              : table === "skills"
                ? "insert into skills (name, category) values ('x', 'tools')"
                : table === "experiences"
                  ? "insert into experiences (organization) values ('x')"
                  : table === "achievements"
                    ? "insert into achievements (kind) values ('award')"
                    : "insert into projects (slug, category) values ('x', 'y')";
      expect(await errorAs(db, "anon", sql)).toMatch(/row-level security/);
    },
  );

  it("updates and deletes silently affect zero rows", async () => {
    const upd = await as(db, "anon", "update projects set featured = false returning id");
    expect(upd).toHaveLength(0);
    const del = await as(db, "anon", "delete from projects returning id");
    expect(del).toHaveLength(0);
  });

  it("can never read contact messages", async () => {
    await asOwner(db, "insert into contact_messages (name, email, subject, message, ip_hash) values ('Ann', 'a@b.co', 'Hi', 'Hello there friend', $1)", [HASH2]);
    expect(await as(db, "anon", "select * from contact_messages")).toHaveLength(0);
    expect(await as(db, "user", "select * from contact_messages")).toHaveLength(0);
  });

  it("cannot insert contact messages directly (must use the rate-limited function)", async () => {
    expect(
      await errorAs(db, "anon", "insert into contact_messages (name, email, subject, message) values ('Bot', 'b@b.co', 'Spam', 'Spam spam spam spam')"),
    ).toMatch(/row-level security/);
  });

  it("cannot call the internal rate-limit counter", async () => {
    expect(await errorAs(db, "anon", `select recent_message_count('${HASH}', 60)`)).toMatch(/permission denied/);
  });

  it("cannot read login attempts", async () => {
    expect(await as(db, "anon", "select * from login_attempts")).toHaveLength(0);
  });
});

describe("contact submission function", () => {
  const submit = (who: "anon", hash: string, message = "A perfectly valid message.") =>
    as<{ r: string }>(db, who, "select submit_contact_message('Ann', 'ann@example.com', 'Hello', $1, 'en', $2) as r", [message, hash]);

  it("accepts a valid message", async () => {
    expect((await submit("anon", HASH))[0]?.r).toBe("ok");
  });

  it("rejects invalid input via the table constraints", async () => {
    expect((await submit("anon", HASH, "short"))[0]?.r).toBe("invalid");
    expect((await as<{ r: string }>(db, "anon", "select submit_contact_message('A', 'not-an-email', 'Hi', 'A long enough message', 'en', $1) as r", [HASH]))[0]?.r).toBe("invalid");
    expect((await submit("anon", "not-a-hash"))[0]?.r).toBe("invalid");
  });

  it("rate limits after 5 messages per hour from one IP", async () => {
    const ip = "c".repeat(64);
    for (let i = 0; i < 5; i++)
      await asOwner(db, "insert into contact_messages (name, email, subject, message, ip_hash) values ('Ann', 'a@b.co', 'Hi', 'Hello there friend', $1)", [ip]);
    expect((await submit("anon", ip))[0]?.r).toBe("rate_limited");
    expect((await submit("anon", "d".repeat(64)))[0]?.r).toBe("ok");
  });
});

describe("login throttling", () => {
  it("locks a key after 5 failures and unlocks after a success", async () => {
    const key = "e".repeat(64);
    const locked = async () => (await as<{ l: boolean }>(db, "anon", "select login_is_locked($1, 5, 15) as l", [key]))[0]?.l;
    expect(await locked()).toBe(false);
    for (let i = 0; i < 5; i++) await asOwner(db, "select record_login_attempt($1, false)", [key]);
    expect(await locked()).toBe(true);
    await asOwner(db, "select record_login_attempt($1, true)", [key]);
    expect(await locked()).toBe(false);
  });
});

describe("authenticated non-admin", () => {
  it("has no more rights than anon", async () => {
    expect(await errorAs(db, "user", "insert into projects (slug, category) values ('x', 'y')")).toMatch(/row-level security/);
    expect(await as(db, "user", "update projects set featured = true returning id")).toHaveLength(0);
    const rows = await as<{ slug: string }>(db, "user", "select slug from projects");
    expect(rows.map((r) => r.slug)).not.toContain("draft-fixture");
  });

  it("cannot make itself an admin", async () => {
    expect(await errorAs(db, "user", "insert into admins (user_id) values (auth.uid())")).toMatch(/permission denied|row-level security/);
    expect((await as<{ a: boolean }>(db, "user", "select is_admin() as a"))[0]?.a).toBe(false);
  });

  it("cannot upload to storage", async () => {
    expect(await errorAs(db, "user", "insert into storage.objects (bucket_id, name) values ('media', 'x.png')")).toMatch(/row-level security/);
  });
});

describe("admin", () => {
  it("is recognised by is_admin()", async () => {
    expect((await as<{ a: boolean }>(db, "admin", "select is_admin() as a"))[0]?.a).toBe(true);
  });

  it("can read drafts", async () => {
    const rows = await as<{ slug: string }>(db, "admin", "select slug from projects");
    expect(rows.map((r) => r.slug)).toContain("draft-fixture");
  });

  it("can perform full CRUD with translations", async () => {
    const rows = await db.transaction(async (tx) => {
      await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', true);`);
      const p = await tx.query<{ id: string }>("insert into projects (slug, category, status) values ('new-one', 'Web', 'draft') returning id");
      const id = p.rows[0]!.id;
      await tx.query("insert into project_translations (project_id, locale, title) values ($1, 'en', 'New'), ($1, 'fr', 'Nouveau')", [id]);
      await tx.query("update projects set status = 'published', featured = true where id = $1", [id]);
      await tx.query("update project_translations set title = 'Renamed' where project_id = $1 and locale = 'en'", [id]);
      const after = await tx.query("select p.status::text, p.featured, t.title from projects p join project_translations t on t.project_id = p.id where p.id = $1 order by t.locale", [id]);
      await tx.query("delete from projects where id = $1", [id]);
      const gone = await tx.query("select count(*)::int as n from project_translations where project_id = $1", [id]);
      await tx.rollback();
      return { after: after.rows, gone: gone.rows };
    });
    expect(rows.after).toEqual([
      { status: "published", featured: true, title: "Renamed" },
      { status: "published", featured: true, title: "Nouveau" },
    ]);
    expect(rows.gone).toEqual([{ n: 0 }]);
  });

  it("can manage contact messages and media", async () => {
    expect((await as(db, "admin", "select * from contact_messages")).length).toBeGreaterThan(0);
    expect(await as(db, "admin", "update contact_messages set status = 'read' returning id")).not.toHaveLength(0);
    expect(await errorAs(db, "admin", "insert into media (path, url, mime_type, size_bytes) values ('general/a.png', 'https://x/a.png', 'image/png', 100)")).toBeNull();
    expect(await errorAs(db, "admin", "insert into storage.objects (bucket_id, name) values ('media', 'general/a.png')")).toBeNull();
  });
});

describe("constraints", () => {
  it.each([
    ["bad slug", "insert into projects (slug, category) values ('Bad Slug', 'x')"],
    ["javascript url", "insert into projects (slug, category, website_url) values ('ok', 'x', 'javascript:alert(1)')"],
    ["duplicate slug", "insert into projects (slug, category) values ('cyberguard-cli', 'x')"],
    ["svg media", "insert into media (path, url, mime_type, size_bytes) values ('a.svg', 'u', 'image/svg+xml', 10)"],
    ["oversized media", "insert into media (path, url, mime_type, size_bytes) values ('b.png', 'u', 'image/png', 6000000)"],
    ["end before start", "insert into experiences (organization, start_date, end_date) values ('x', '2025-01-01', '2024-01-01')"],
    ["bad locale", "insert into project_translations (project_id, locale, title) select id, 'de', 't' from projects limit 1"],
  ])("rejects %s", async (_label, sql) => {
    expect(await errorAs(db, "admin", sql)).not.toBeNull();
  });

  it("maintains updated_at automatically", async () => {
    const [before] = await asOwner(db, "select updated_at from projects where slug = 'cyberguard-cli'");
    await new Promise((r) => setTimeout(r, 20));
    const [after] = await asOwner(db, "update projects set sort_order = sort_order where slug = 'cyberguard-cli' returning updated_at");
    expect(new Date(after!.updated_at as string).getTime()).toBeGreaterThan(new Date(before!.updated_at as string).getTime());
  });
});
