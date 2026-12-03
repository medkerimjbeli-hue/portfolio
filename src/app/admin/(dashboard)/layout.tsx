import { requireAdminPage } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, supabase } = await requireAdminPage();
  const { count } = await supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new");
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <AdminSidebar email={user.email ?? ""} unread={count ?? 0} />
      <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">
        {children}
      </main>
    </div>
  );
}
