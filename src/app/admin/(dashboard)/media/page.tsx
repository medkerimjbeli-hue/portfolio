import { requireAdminPage } from "@/lib/auth";
import { listMedia } from "@/lib/admin/queries";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata = { title: "Media library" };

export default async function MediaPage() {
  const { supabase } = await requireAdminPage();
  const media = await listMedia(supabase);
  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Assets</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Media library</h1>
        <p className="mt-2 text-muted">JPEG, PNG, WebP, AVIF or GIF · max 5 MB. File types are verified on the server.</p>
      </header>
      <MediaLibrary media={media} />
    </div>
  );
}
