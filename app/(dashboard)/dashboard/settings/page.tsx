import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { profileRepository } from "@/src/config/dependencies";
import { SettingsForm } from "./settings-form";
import { ConnectionRequests } from "./connection-requests";
import { SettingsHUDLayout } from "../../../../components/settings/SettingsHUDLayout";
import { LaunchPreferencesForm } from "../../../../components/settings/LaunchPreferencesForm";
import { VerificationCard } from "../../../../components/settings/VerificationCard";
import { BillingPortalCard } from "../../../../components/settings/BillingPortalCard";
import { AccountDataControls } from "../../../../components/settings/AccountDataControls";
import { AICredentialsForm } from "../../../../components/settings/AICredentialsForm";
import { TelemetryIntegrationsCard } from "../../../../components/settings/TelemetryIntegrationsCard";
import { SecurityLogsCard } from "../../../../components/settings/SecurityLogsCard";
import { getUserSecurityLogs } from "@/lib/actions/security.actions";


export const metadata: Metadata = { title: "Settings | StartupSync" };

interface PageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function SettingsPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await profileRepository.getFounderDetails(user.id);
  if (!profile) redirect("/login");

  const params = await searchParams;
  const currentTab = typeof params.tab === "string" ? params.tab : "profile";

  // Fetch pending connection count for badge
  const { count: pendingInvitesCount } = await supabase
    .from("connections")
    .select("id", { count: "exact", head: true })
    .eq("addressee_id", profile.id)
    .eq("status", "pending");

  // Conditional Data Fetching based on currentTab
  let allTags: Array<{ id: string; name: string }> = [];
  let launchPreferences: any = null;
  let securityLogs: any[] | null = null;

  if (currentTab === "profile") {
    const { data: tagsRes } = await supabase.from("tags").select("id, name");
    allTags = (tagsRes || []) as { id: string; name: string }[];
  } else if (currentTab === "security") {
    const { data } = await getUserSecurityLogs();
    securityLogs = data;
  } else if (currentTab === "preferences") {

    const [
      { data: userPreferences },
      { data: privacySettings },
      { data: notificationPreferences }
    ] = await Promise.all([
      (supabase as any)
        .from("user_preferences")
        .select("*")
        .eq("profile_id", user.id)
        .maybeSingle(),
      (supabase as any)
        .from("privacy_settings")
        .select("*")
        .eq("profile_id", user.id)
        .maybeSingle(),
      (supabase as any)
        .from("notification_preferences")
        .select("*")
        .eq("profile_id", user.id)
        .maybeSingle(),
    ]);

    launchPreferences = {
      text_scale: userPreferences?.text_scale ?? "md",
      locale: userPreferences?.locale ?? "en",
      reduced_motion: userPreferences?.reduced_motion ?? false,
      profile_visibility: (profile as any).profile_visibility ?? "public",
      job_interest_visibility: privacySettings?.job_interest_visibility ?? "members",
      show_email: privacySettings?.show_email ?? false,
      show_linkedin: privacySettings?.show_linkedin ?? true,
      show_twitter: privacySettings?.show_twitter ?? true,
      show_github: privacySettings?.show_github ?? true,
      show_website: privacySettings?.show_website ?? true,
      leaderboard_opt_in: (profile as any).leaderboard_opt_in ?? false,
      messages: notificationPreferences?.messages ?? true,
      connections: notificationPreferences?.connections ?? true,
      jobs: notificationPreferences?.jobs ?? true,
      events: notificationPreferences?.events ?? true,
      matches: notificationPreferences?.matches ?? true,
      product_updates: notificationPreferences?.product_updates ?? true,
    };
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8 text-left">
      <header className="mb-10 premium-glass-card p-8 relative overflow-hidden group">
        <div className="card-reflection" />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white font-display">Account Settings</h1>
          <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-zinc-400 max-w-xl leading-relaxed">
            Configure your builder identity, security credentials, and networking parameters.
          </p>
        </div>
      </header>

      <SettingsHUDLayout currentTab={currentTab} pendingInvitesCount={pendingInvitesCount ?? 0}>
        {currentTab === "profile" && (
          <SettingsForm profile={profile} userEmail={user.email ?? null} allTags={allTags} tab="profile" />
        )}

        {currentTab === "preferences" && launchPreferences && (
          <LaunchPreferencesForm preferences={launchPreferences} />
        )}

        {currentTab === "ai-keys" && (
          <AICredentialsForm profile={profile} userEmail={user.email ?? null} />
        )}

        {currentTab === "integrations" && (
          <TelemetryIntegrationsCard />
        )}

        {currentTab === "billing" && (
          <div className="space-y-6">
            <BillingPortalCard
              tier={(profile as any).billing_tier ?? "builder"}
              status={(profile as any).subscription_status ?? null}
              currentPeriodEnd={(profile as any).subscription_current_period_end ?? null}
            />
            <VerificationCard
              status={(profile as any).verification_status ?? "unverified"}
              score={(profile as any).verification_score ?? 0}
            />
          </div>
        )}

        {currentTab === "security" && (
          <SecurityLogsCard logs={securityLogs} />
        )}

        {currentTab === "invites" && (

          <ConnectionRequests profileId={profile.id} />
        )}

        {currentTab === "danger" && (
          <AccountDataControls />
        )}
      </SettingsHUDLayout>
    </div>
  );
}
