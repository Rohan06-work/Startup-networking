import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/guards";
import { QueryProvider } from "./providers";
import { redirect } from "next/navigation";
import { NotificationSync } from "@/components/layout/NotificationSync";
import { getProfileCompletion } from "@/lib/launch/policies";
import { PreferenceSync } from "@/components/layout/PreferenceSync";
import { AchievementStrip } from "@/components/onboarding/AchievementStrip";
import type { AchievementType } from "@/lib/launch/types";
import type { Profile } from "@/types/app.types";
import { QuickActionDock } from "@/components/dashboard/QuickActionDock";
import { DashboardAIAssistant } from "@/components/dashboard/DashboardAIAssistant";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/dashboard");
  const supabase = await createClient();

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = adminEmails.length > 0 && adminEmails.includes((user.email || "").toLowerCase());

  // Parallelize all layout queries in a single round-trip instead of sequential waterfalls
  const [
    profileResult,
    notificationsResult,
    tagsResult,
    startupsResult,
    preferencesResult,
    achievementsResult,
    unreadMessagesResult,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", user.id)
      .is("read_at", null),
    supabase
      .from("profile_tags")
      .select("tag_id", { count: "exact", head: true })
      .eq("profile_id", user.id),
    supabase
      .from("startups")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id),
    (supabase as any)
      .from("user_preferences")
      .select("text_scale, locale, reduced_motion")
      .eq("profile_id", user.id)
      .maybeSingle(),
    (supabase as any)
      .from("achievements")
      .select("achievement_type")
      .eq("profile_id", user.id)
      .order("awarded_at", { ascending: true }),
    supabase
      .from("messages")
      .select("id, thread_participants!inner(profile_id)", { count: "exact", head: true })
      .eq("thread_participants.profile_id", user.id)
      .neq("sender_id", user.id)
      .is("read_at", null),
  ]);

  const profile = (profileResult.data as Profile | null) ?? null;

  if (profile && !profile.onboarding_completed_at) {
    redirect("/onboarding");
  }

  const unreadNotificationsCount = notificationsResult.count ?? 0;
  const unreadMessagesCount = unreadMessagesResult.count ?? 0;
  const storedPreferences = preferencesResult.data;
  const achievementRows = achievementsResult.data;

  const profileCompletion = profile
    ? getProfileCompletion({
        role: profile.role,
        onboarding_goal: profile.onboarding_goal ?? null,
        bio: profile.bio,
        location: profile.location,
        avatar_url: profile.avatar_url,
        linkedin_url: profile.linkedin_url,
        github_url: profile.github_url ?? null,
        website: profile.website,
        tagsCount: tagsResult.count ?? 0,
        startupCount: startupsResult.count ?? 0,
      })
    : null;

  return (
    <QueryProvider>
      <div className="enterprise-shell relative flex h-screen overflow-hidden bg-background text-foreground transition-colors duration-200 font-sans">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(640px_280px_at_50%_-12%,rgba(255,255,255,0.03),transparent_70%)]" />

        <NotificationSync
          userId={profile?.id}
          initialUnreadCount={unreadNotificationsCount}
        />
        <PreferenceSync
          textScale={storedPreferences?.text_scale ?? "md"}
          locale={storedPreferences?.locale ?? "en"}
          reducedMotion={storedPreferences?.reduced_motion ?? false}
        />

        <Sidebar
          profile={profile}
          isAdmin={isAdmin}
          unreadMessagesCount={unreadMessagesCount}
          profileCompletion={profileCompletion}
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden relative z-10">
          <Topbar profile={profile} unreadMessagesCount={unreadMessagesCount} />
          <main
            id="dashboard-content"
            className="page-content flex-1 overflow-y-auto overflow-x-hidden hide-scrollbar pb-24 lg:pb-0"
          >
            <AchievementStrip
              achievements={(achievementRows || []).map(
                (row: any) => row.achievement_type as AchievementType,
              )}
            />
            {children}
          </main>
        </div>
        <CommandPalette />
        <MobileBottomNav unreadMessagesCount={unreadMessagesCount} />
        <QuickActionDock />
        <DashboardAIAssistant billingTier={profile?.billing_tier || "builder"} />
      </div>
    </QueryProvider>
  );
}
