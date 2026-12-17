import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ExternalLink, ShieldCheck, Sparkles } from "lucide-react";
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


export const metadata: Metadata = { title: "Settings" };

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

  const { count: tagsCount } = await supabase
    .from("profile_tags")
    .select("tag_id", { count: "exact", head: true })
    .eq("profile_id", user.id);

  const { count: startupsCount } = await supabase
    .from("startups")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id);

  const { getProfileCompletion } = await import("@/lib/launch/policies");
  const profileCompletion = getProfileCompletion({
    role: profile.role,
    onboarding_goal: (profile as any).onboarding_goal ?? null,
    bio: profile.bio,
    location: profile.location,
    avatar_url: profile.avatar_url,
    linkedin_url: profile.linkedin_url,
    github_url: (profile as any).github_url ?? null,
    website: profile.website,
    tagsCount: tagsCount ?? 0,
    startupCount: startupsCount ?? 0,
  });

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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 text-left">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/70 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-display">
            Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your public identity, matching preferences, API credentials, and account security.
          </p>
        </div>

        {profile?.username && (
          <Link
            href={`/dashboard/founders/${profile.username}`}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
          >
            <span>View public profile</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        )}
      </header>

      <SettingsHUDLayout 
        currentTab={currentTab} 
        pendingInvitesCount={pendingInvitesCount ?? 0}
        profile={profile}
        userEmail={user.email ?? null}
        profileCompletion={profileCompletion}
      >
        {currentTab === "profile" && (
          <SettingsForm
            profile={profile}
            userEmail={user.email ?? null}
            allTags={allTags}
            tab="profile"
            profileCompletion={profileCompletion}
          />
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
