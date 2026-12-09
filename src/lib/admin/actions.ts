"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AuthError, getAdminContext } from "@/lib/auth";
import { getResource } from "./resources";
import { buildResourceSchema, formDataToValues, splitValues } from "./schema";
import { detectImageType, MAX_UPLOAD_BYTES } from "./upload";
import { createSessionClient } from "@/lib/supabase/server";
import { headers } from "next/headers";
import { hashKey } from "@/lib/hash";

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

const uuid = z.string().uuid();

function fail(e: unknown): ActionResult {
  if (e instanceof AuthError) return { ok: false, error: e.code === "unconfigured" ? "Supabase is not configured." : "Not authorized." };
  console.error("[admin-action]", e instanceof Error ? e.message : e);
  return { ok: false, error: "Something went wrong. Please try again." };
}

function dbError(error: { code?: string; message: string }): ActionResult {
  console.error("[admin-db]", error.code, error.message);
  if (error.code === "23505") return { ok: false, error: "A record with this unique value (e.g. slug) already exists." };
  if (error.code === "23514") return { ok: false, error: "A value failed a database constraint. Check dates and formats." };
  if (error.code === "42501") return { ok: false, error: "Not authorized." };
  return { ok: false, error: "Database error. Please try again." };
}

function revalidatePublic() {
  revalidatePath("/", "layout");
}

export async function saveResource(resourceKey: string, id: string | null, formData: FormData): Promise<ActionResult> {
  try {
    const resource = getResource(resourceKey);
    if (!resource) return { ok: false, error: "Unknown resource." };
    if (id !== null && !uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const { supabase } = await getAdminContext();

    const parsed = buildResourceSchema(resource).safeParse(formDataToValues(resource, formData));
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        fieldErrors[key] ??= issue.message;
      }
      return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
    }
    const { row, translations } = splitValues(resource, parsed.data);

    let savedId = id;
    if (id) {
      const { error } = await supabase.from(resource.table).update(row).eq("id", id);
      if (error) return dbError(error);
    } else {
      const { data, error } = await supabase.from(resource.table).insert(row).select("id").single();
      if (error) return dbError(error);
      savedId = data.id as string;
    }

    if (resource.key === "projects" && savedId) {
      const rows = (["en", "fr"] as const).map((locale) => ({
        project_id: savedId,
        locale,
        ...translations[locale],
        title: (translations[locale].title as string) || (translations.en.title as string),
      }));
      const { error } = await supabase.from("project_translations").upsert(rows, { onConflict: "project_id,locale" });
      if (error) return dbError(error);
    }
    revalidatePublic();
    return { ok: true, id: savedId ?? undefined, message: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function setResourceStatus(resourceKey: string, id: string, status: string): Promise<ActionResult> {
  try {
    const resource = getResource(resourceKey);
    if (!resource || !resource.hasStatus) return { ok: false, error: "Unknown resource." };
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const s = z.enum(["draft", "published", "archived"]).safeParse(status);
    if (!s.success) return { ok: false, error: "Invalid status." };
    const { supabase } = await getAdminContext();
    const { error } = await supabase.from(resource.table).update({ status: s.data }).eq("id", id);
    if (error) return dbError(error);
    revalidatePublic();
    return { ok: true, message: `Marked as ${s.data}.` };
  } catch (e) {
    return fail(e);
  }
}

export async function toggleFeatured(id: string, featured: boolean): Promise<ActionResult> {
  try {
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const { supabase } = await getAdminContext();
    const { error } = await supabase.from("projects").update({ featured: !!featured }).eq("id", id);
    if (error) return dbError(error);
    revalidatePublic();
    return { ok: true, message: featured ? "Project featured." : "Project unfeatured." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteResource(resourceKey: string, id: string): Promise<ActionResult> {
  try {
    const resource = getResource(resourceKey);
    if (!resource || resource.singleton) return { ok: false, error: "Unknown resource." };
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const { supabase } = await getAdminContext();
    const { error } = await supabase.from(resource.table).delete().eq("id", id);
    if (error) return dbError(error);
    revalidatePublic();
    return { ok: true, message: "Deleted." };
  } catch (e) {
    return fail(e);
  }
}

// ---------- Contact messages ----------
export async function setMessageStatus(id: string, status: string): Promise<ActionResult> {
  try {
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const s = z.enum(["new", "read", "archived"]).safeParse(status);
    if (!s.success) return { ok: false, error: "Invalid status." };
    const { supabase } = await getAdminContext();
    const { error } = await supabase.from("contact_messages").update({ status: s.data }).eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin", "layout");
    return { ok: true, message: `Message marked as ${s.data}.` };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const { supabase } = await getAdminContext();
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Message deleted." };
  } catch (e) {
    return fail(e);
  }
}

// ---------- Media ----------
const folderSchema = z.string().regex(/^[a-z0-9-]{1,40}$/, "Folder: lowercase letters, numbers, hyphens");

export async function uploadMedia(formData: FormData): Promise<ActionResult> {
  try {
    const { supabase } = await getAdminContext();
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an image to upload." };
    if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "Images must be 5 MB or smaller." };
    const folder = folderSchema.safeParse(String(formData.get("folder") || "general"));
    if (!folder.success) return { ok: false, error: folder.error.issues[0]!.message };
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Trust the file's magic bytes, never its name or the browser-supplied MIME type.
    const type = detectImageType(bytes);
    if (!type) return { ok: false, error: "Only JPEG, PNG, WebP, AVIF and GIF images are allowed." };
    const path = `${folder.data}/${crypto.randomUUID()}.${type.ext}`;
    const { error: upErr } = await supabase.storage.from("media").upload(path, bytes, { contentType: type.mime, upsert: false });
    if (upErr) {
      console.error("[media-upload]", upErr.message);
      return { ok: false, error: "Upload failed." };
    }
    const { data: pub } = supabase.storage.from("media").getPublicUrl(path);
    const alt = {
      en: String(formData.get("alt.en") ?? "").trim().slice(0, 300),
      fr: String(formData.get("alt.fr") ?? "").trim().slice(0, 300),
    };
    const { error } = await supabase
      .from("media")
      .insert({ path, url: pub.publicUrl, folder: folder.data, alt, mime_type: type.mime, size_bytes: file.size });
    if (error) {
      await supabase.storage.from("media").remove([path]);
      return dbError(error);
    }
    revalidatePath("/admin/media");
    return { ok: true, message: "Image uploaded." };
  } catch (e) {
    return fail(e);
  }
}

export async function updateMedia(id: string, formData: FormData): Promise<ActionResult> {
  try {
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const folder = folderSchema.safeParse(String(formData.get("folder") || "general"));
    if (!folder.success) return { ok: false, error: folder.error.issues[0]!.message };
    const { supabase } = await getAdminContext();
    const alt = {
      en: String(formData.get("alt.en") ?? "").trim().slice(0, 300),
      fr: String(formData.get("alt.fr") ?? "").trim().slice(0, 300),
    };
    const { error } = await supabase.from("media").update({ folder: folder.data, alt }).eq("id", id);
    if (error) return dbError(error);
    revalidatePath("/admin/media");
    return { ok: true, message: "Media updated." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  try {
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid id." };
    const { supabase } = await getAdminContext();
    const { data, error } = await supabase.from("media").select("path").eq("id", id).single();
    if (error) return dbError(error);
    const { error: rmErr } = await supabase.storage.from("media").remove([data.path as string]);
    if (rmErr) console.error("[media-delete]", rmErr.message);
    const { error: delErr } = await supabase.from("media").delete().eq("id", id);
    if (delErr) return dbError(delErr);
    revalidatePath("/admin/media");
    return { ok: true, message: "Media deleted." };
  } catch (e) {
    return fail(e);
  }
}

// ---------- Site settings ----------
const settingsSchema = z.object({
  seo: z.object({
    title: z.object({ en: z.string().trim().min(1).max(70), fr: z.string().trim().min(1).max(70) }),
    description: z.object({ en: z.string().trim().min(1).max(170), fr: z.string().trim().min(1).max(170) }),
  }),
  contact: z.object({
    email: z.union([z.literal(""), z.string().trim().email().max(254)]),
    available: z.boolean(),
  }),
});

export async function saveSettings(formData: FormData): Promise<ActionResult> {
  try {
    const g = (k: string) => String(formData.get(k) ?? "");
    const parsed = settingsSchema.safeParse({
      seo: {
        title: { en: g("seo.title.en"), fr: g("seo.title.fr") },
        description: { en: g("seo.description.en"), fr: g("seo.description.fr") },
      },
      contact: { email: g("contact.email"), available: formData.get("contact.available") === "on" },
    });
    if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
    const { supabase } = await getAdminContext();
    const { error } = await supabase.from("site_settings").upsert([
      { key: "seo", value: parsed.data.seo },
      { key: "contact", value: parsed.data.contact },
    ]);
    if (error) return dbError(error);
    revalidatePublic();
    return { ok: true, message: "Settings saved." };
  } catch (e) {
    return fail(e);
  }
}

// ---------- Auth ----------
const loginSchema = z.object({ username: z.string().trim().min(3).max(80), password: z.string().min(8).max(200) });
// Fallback only: used if the database throttle functions are unreachable. The shared,
// authoritative lockout lives in Postgres (login_attempts / login_is_locked).
const loginLimiter = new Map<string, { n: number; until: number }>();
const LOCKED = "Too many attempts. Try again in 15 minutes.";

export async function signIn(_prev: { error?: string } | null, formData: FormData): Promise<{ error?: string }> {
  const parsed = loginSchema.safeParse({ username: formData.get("username"), password: formData.get("password") });
  if (!parsed.success) return { error: "Invalid username or password." };
  const configuredUsername = process.env.ADMIN_LOGIN_USERNAME?.trim();
  const email = process.env.ADMIN_LOGIN_EMAIL?.trim().toLowerCase();
  if (!configuredUsername || !email) return { error: "Admin login is not configured. Set ADMIN_LOGIN_USERNAME and ADMIN_LOGIN_EMAIL." };
  if (parsed.data.username.toLowerCase() !== configuredUsername.toLowerCase()) return { error: "Invalid username or password." };
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const keys = [hashKey(`login-username:${parsed.data.username.toLowerCase()}`), hashKey(`login-ip:${ip}`)];
  const now = Date.now();
  const entry = loginLimiter.get(parsed.data.username.toLowerCase());
  if (entry && entry.until > now && entry.n >= 5) return { error: LOCKED };

  const supabase = await createSessionClient();
  if (!supabase) return { error: "Supabase is not configured. See README." };

  // Email key: 5 failures / 15 min. IP key: 20 failures / 15 min (slows credential stuffing).
  const [byEmail, byIp] = await Promise.all([
    supabase.rpc("login_is_locked", { p_key_hash: keys[0], p_max: 5, p_minutes: 15 }),
    supabase.rpc("login_is_locked", { p_key_hash: keys[1], p_max: 20, p_minutes: 15 }),
  ]);
  if (byEmail.data === true || byIp.data === true) return { error: LOCKED };
  const record = (ok: boolean) => Promise.all(keys.map((k) => supabase.rpc("record_login_attempt", { p_key_hash: k, p_succeeded: ok })));

  const { error } = await supabase.auth.signInWithPassword({ email, password: parsed.data.password });
  if (error) {
    await record(false);
    const e = entry && entry.until > now ? entry : { n: 0, until: now + 15 * 60_000 };
    e.n += 1;
    loginLimiter.set(parsed.data.username.toLowerCase(), e);
    return { error: "Invalid username or password." };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await record(false);
    await supabase.auth.signOut();
    return { error: "This account is not authorized to access the dashboard." };
  }
  await record(true);
  loginLimiter.delete(parsed.data.username.toLowerCase());
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}
