import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/guards";
import { QueryProvider } from "./providers";
import { redirect } from "next/navigation";
import { NotificationSync } from "@/components/layout/NotificationSync";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard");
  const profile = await getCurrentUser();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = adminEmails.length > 0 && adminEmails.includes((user?.email || "").toLowerCase());

  if (profile && (!profile.bio || !profile.location)) {
    redirect("/onboarding");
  }

  const unreadNotificationsCount = profile
    ? (
        await supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("recipient_id", profile.id)
          .is("read_at", null)
      ).count ?? 0
    : 0;

  return (
    <QueryProvider>
      <div className="enterprise-shell relative flex h-screen overflow-hidden bg-background signature-surface">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(820px_340px_at_18%_-10%,rgba(37,99,235,0.10),transparent_62%),radial-gradient(760px_300px_at_92%_0%,rgba(244,114,86,0.10),transparent_68%),radial-gradient(700px_360px_at_52%_100%,rgba(16,185,129,0.08),transparent_70%)]" />

        <NotificationSync
          userId={profile?.id}
          initialUnreadCount={unreadNotificationsCount}
        />

        <Sidebar profile={profile} isAdmin={isAdmin} />
        <div className="flex flex-1 flex-col overflow-hidden relative z-10">
          <Topbar profile={profile} />
          <main className="flex-1 overflow-y-auto hide-scrollbar pb-20 lg:pb-0">{children}</main>
        </div>
        <CommandPalette />
        <MobileBottomNav />
      </div>
    </QueryProvider>
  );
}
