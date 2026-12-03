import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Static verification of the migration's security posture. These checks do not replace
 * running the policies against a live database (see README → "Verifying RLS"), but they
 * catch regressions such as a table shipped without RLS or a public write policy.
 */
const sql = readFileSync(path.join(__dirname, "../supabase/migrations/20261128000001_schema.sql"), "utf8").toLowerCase();
const seed = readFileSync(path.join(__dirname, "../supabase/migrations/20261128000002_seed.sql"), "utf8");

const contentTables = ["profiles", "projects", "experiences", "achievements", "education", "skills", "certifications"];
const allTables = [...contentTables, "admins", "project_translations", "contact_messages", "media", "site_settings"];

describe("database policies", () => {
  it("creates every required table", () => {
    for (const t of allTables) expect(sql).toMatch(new RegExp(`create table ${t} \\(`));
  });

  it("enables RLS on every table", () => {
    for (const t of ["admins", "project_translations", "contact_messages", "media", "site_settings"])
      expect(sql).toContain(`alter table ${t} enable row level security`);
    // Content tables are enabled in a loop over this exact list.
    const loop = sql.match(/foreach t in array array\[([^\]]+)\] loop\s+execute format\('alter table %i enable row level security'/);
    expect(loop).not.toBeNull();
    for (const t of contentTables) expect(loop![1]).toContain(`'${t}'`);
  });

  it("public reads are limited to published content", () => {
    expect(sql).toContain(`for select using (status = %l or is_admin())', t, 'published')`);
  });

  it("every write policy requires is_admin()", () => {
    const writes = sql.match(/for (insert|update|delete|all)[^;]*;/g) ?? [];
    const nonAdmin = writes.filter((w) => !w.includes("is_admin()"));
    // The only non-admin write is the contact form insert, which may only create 'new' messages.
    expect(nonAdmin).toHaveLength(1);
    expect(nonAdmin[0]).toContain("with check (status = 'new')");
    expect(nonAdmin[0]).toContain("insert to anon, authenticated");
  });

  it("contact messages are never publicly readable", () => {
    const selects = sql.match(/on contact_messages for select[^;]*;/g) ?? [];
    expect(selects).toHaveLength(1);
    expect(selects[0]).toContain("is_admin()");
  });

  it("admin membership cannot be self-granted", () => {
    expect(sql).not.toMatch(/on admins for (insert|update|all)/);
  });

  it("security definer functions pin search_path", () => {
    const defs = sql.match(/security definer[^$]*/g) ?? [];
    expect(defs.length).toBeGreaterThan(0);
    for (const d of defs) expect(d).toContain("set search_path = public");
  });

  it("storage writes require admin and restrict mime types and size", () => {
    expect(sql).toContain("5242880");
    expect(sql).not.toContain("image/svg");
    for (const op of ["insert", "update", "delete"]) expect(sql).toMatch(new RegExp(`on storage.objects for ${op} to authenticated[^;]*is_admin\\(\\)`));
  });

  it("seed does not publish unverified project data", () => {
    expect(seed).toMatch(/'project-first-dinar', 'Pending', 'pending_verification', 'draft'/);
    expect(seed).not.toMatch(/\b\d{2,}[ ,]?(users|visitors|downloads)\b/i);
  });
});
