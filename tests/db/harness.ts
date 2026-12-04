import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Boots a real PostgreSQL engine (PGlite / WASM) and recreates the parts of the
 * Supabase platform our migrations depend on: the anon/authenticated roles with
 * Supabase's default grants, auth.users + auth.uid(), and the storage schema.
 * Then it applies every migration in supabase/migrations, exactly as written.
 *
 * This executes the real RLS policies and functions. It does not exercise PostgREST,
 * GoTrue or Storage themselves; those still need a live project to verify end to end.
 */
const PLATFORM_STUB = `
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant execute on function auth.uid() to anon, authenticated;

create schema storage;
grant usage on schema storage to anon, authenticated;
create table storage.buckets (
  id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
  name text, owner uuid
);
alter table storage.objects enable row level security;
grant all on storage.objects to anon, authenticated;
`;

export const ADMIN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
export const USER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

export async function createTestDb() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(PLATFORM_STUB);
  const dir = path.join(__dirname, "../../supabase/migrations");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(dir, file), "utf8"));
  }
  await db.exec(`
    insert into auth.users (id, email) values ('${ADMIN_ID}', 'admin@test.local'), ('${USER_ID}', 'user@test.local');
    insert into admins (user_id) values ('${ADMIN_ID}');
  `);
  return db;
}

export type Who = "anon" | "user" | "admin";

/** Run SQL as a Supabase client role, inside a transaction that is always rolled back. */
export async function as<T = Record<string, unknown>>(db: PGlite, who: Who, sql: string, params: unknown[] = []) {
  const role = who === "anon" ? "anon" : "authenticated";
  const sub = who === "admin" ? ADMIN_ID : who === "user" ? USER_ID : "";
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}; select set_config('request.jwt.claim.sub', '${sub}', true);`);
    const res = await tx.query<T>(sql, params);
    await tx.rollback();
    return res.rows;
  });
}

/** Like `as` but returns the error message instead of throwing (null when it succeeds). */
export async function errorAs(db: PGlite, who: Who, sql: string, params: unknown[] = []) {
  try {
    await as(db, who, sql, params);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

/** Run SQL as the table owner and commit (for arranging test data). */
export async function asOwner<T = Record<string, unknown>>(db: PGlite, sql: string, params: unknown[] = []) {
  return (await db.query<T>(sql, params)).rows;
}
