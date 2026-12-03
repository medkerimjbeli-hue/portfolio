import { requireAdminPage } from "@/lib/auth";
import { resources } from "@/lib/admin/resources";
import { listMedia } from "@/lib/admin/queries";
import { ResourceForm } from "@/components/admin/resource-form";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { supabase } = await requireAdminPage();
  const r = resources.profiles!;
  const [{ data: profile }, media] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at").limit(1).maybeSingle(),
    listMedia(supabase),
  ]);
  const { previewPath: _unused, ...clientResource } = r;
  void _unused;
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="eyebrow">Profile management</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-2 text-muted">Biography, portrait, social links and the hero introduction shown on the public site.</p>
      </header>
      <ResourceForm resource={clientResource} id={(profile?.id as string | undefined) ?? null} initial={profile ?? { full_name: "Mohamed Kerim Jbeli" }} media={media} previewHref="/en/about" />
    </div>
  );
}
