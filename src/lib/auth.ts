import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";

export class AuthError extends Error {
  constructor(public code: "unconfigured" | "unauthenticated" | "forbidden") {
    super(code);
  }
}

/**
 * Verifies the current user server-side (getUser re-validates the JWT with Supabase)
 * and checks membership in the `admins` table. Throws AuthError otherwise.
 */
export async function getAdminContext() {
  const supabase = await createSessionClient();
  if (!supabase) throw new AuthError("unconfigured");
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new AuthError("unauthenticated");
  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  if (rpcError || isAdmin !== true) throw new AuthError("forbidden");
  return { supabase, user: data.user };
}

/** For admin pages: redirect to login instead of throwing. */
export async function requireAdminPage() {
  try {
    return await getAdminContext();
  } catch (e) {
    if (e instanceof AuthError) redirect(`/admin/login?error=${e.code}`);
    throw e;
  }
}
