import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { NotificationInbox } from "@/components/notifications/NotificationInbox";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { normalizeNotification } from "@/lib/notifications/normalize";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Notifications | StartupSync",
  description: "Review connection, message, opportunity, and match updates.",
};

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, recipient_id, type, payload, read_at, created_at")
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div
          role="alert"
          className="rounded-3xl border border-amber-500/25 bg-amber-500/10 p-10 text-center"
        >
          <Bell
            className="mx-auto mb-4 h-10 w-10 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <h1 className="text-base font-black text-foreground">
            Notifications could not load
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Please refresh the page. If the problem continues, try again in a
            few minutes.
          </p>
        </div>
      </div>
    );
  }

  const notifications = (data ?? [])
    .map(normalizeNotification)
    .filter((notification) => notification !== null);

  return <NotificationInbox initialNotifications={notifications} />;
}
