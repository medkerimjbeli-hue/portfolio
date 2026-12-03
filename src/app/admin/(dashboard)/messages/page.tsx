import { requireAdminPage } from "@/lib/auth";
import type { ContactMessage } from "@/lib/types";
import { MessagesInbox } from "@/components/admin/messages-inbox";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  const { supabase } = await requireAdminPage();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id,name,email,subject,message,locale,status,created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Inbox</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Contact messages</h1>
      </header>
      {error ? (
        <p role="alert" className="panel p-6 text-danger">
          Could not load messages.
        </p>
      ) : (
        <MessagesInbox messages={(data as ContactMessage[]) ?? []} />
      )}
    </div>
  );
}
