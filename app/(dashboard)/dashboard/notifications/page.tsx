import type { Metadata } from "next";
import Link from "next/link";
import { Bell, UserPlus, Briefcase, MessageSquare, Rocket, CheckCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/shared/Avatar";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils/helpers";
import { MarkAllReadButton } from "./mark-read-button";

export const metadata: Metadata = { title: "Notifications" };

const ICON_MAP: Record<string, typeof Bell> = {
  connection_request: UserPlus,
  connection_accepted: CheckCheck,
  job_application: Briefcase,
  application_update: Briefcase,
  new_message: MessageSquare,
  startup_follow: Rocket,
};

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const items = notifications ?? [];

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {items.some((n) => !n.read_at) && <MarkAllReadButton />}
      </div>

      <div className="mt-6 space-y-1">
        {items.length > 0 ? (
          items.map((n) => {
            const Icon = ICON_MAP[n.type] ?? Bell;
            const payload = n.payload as Record<string, string>;
            const href = n.type === "new_message" ? `/messages/${payload?.thread_id}` : n.type.includes("job") || n.type.includes("application") ? `/jobs/${payload?.job_id}` : payload?.actor_username ? `/founders/${payload.actor_username}` : "#";

            return (
              <Link key={n.id} href={href} className={`flex items-start gap-3 rounded-xl p-4 transition-colors hover:bg-muted ${!n.read_at ? "bg-brand-50/50" : ""}`}>
                {payload?.actor_avatar ? (
                  <Avatar src={payload.actor_avatar} name={payload.actor_name} size="sm" />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted"><Icon className="h-4 w-4 text-muted-foreground" /></div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{payload?.actor_name ?? "Someone"}</span>{" "}
                    {n.type === "connection_request" && "sent you a connection request"}
                    {n.type === "connection_accepted" && "accepted your connection"}
                    {n.type === "job_application" && `applied to ${payload?.job_title}`}
                    {n.type === "application_update" && `updated your application for ${payload?.job_title}`}
                    {n.type === "new_message" && "sent you a message"}
                    {n.type === "startup_follow" && `followed ${payload?.startup_name}`}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatRelativeTime(n.created_at)}</p>
                </div>
                {!n.read_at && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}
              </Link>
            );
          })
        ) : (
          <EmptyState icon={<Bell className="h-6 w-6" />} title="No notifications" description="You're all caught up!" />
        )}
      </div>
    </div>
  );
}
