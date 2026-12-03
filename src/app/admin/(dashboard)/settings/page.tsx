import { requireAdminPage } from "@/lib/auth";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("site_settings").select("key,value").in("key", ["seo", "contact"]);
  const get = (k: string) => (data?.find((d) => d.key === k)?.value ?? {}) as Record<string, unknown>;
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="eyebrow">Configuration</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Site settings</h1>
      </header>
      <SettingsForm seo={get("seo")} contact={get("contact")} />
    </div>
  );
}
