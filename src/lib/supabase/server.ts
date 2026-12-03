import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/env";

/** Session-aware client for admin routes and server actions (reads/writes auth cookies). */
export async function createSessionClient() {
  const env = getSupabaseEnv();
  if (!env) return null;
  const cookieStore = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: cookies are refreshed by middleware instead.
        }
      },
    },
  });
}

/**
 * Cookie-less anonymous client for public pages. It never carries an admin session,
 * so RLS guarantees only published content is returned and pages stay cacheable.
 */
export function createPublicClient() {
  const env = getSupabaseEnv();
  if (!env) return null;
  return createPlainClient(env.url, env.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
