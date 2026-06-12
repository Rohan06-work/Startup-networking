import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { profileRepository } from "@/src/config/dependencies";
import { SettingsForm } from "./settings-form";
import { ConnectionRequests } from "./connection-requests";

export const metadata: Metadata = { title: "Settings | StartupSync" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await profileRepository.getFounderDetails(user.id);
  if (!profile) redirect("/login");

  // Fetch all tags for multi-select selector
  const { data: tagsRes } = await supabase.from("tags").select("id, name");
  const allTags = (tagsRes || []) as { id: string; name: string }[];

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 text-left">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white font-display">Settings</h1>
      <p className="mt-1 text-sm font-semibold text-muted-foreground">Manage your profile, visibility, and network requests</p>
      <div className="mt-6">
        <ConnectionRequests profileId={profile.id} />
      </div>
      <div className="mt-8">
        <SettingsForm profile={profile} userEmail={user.email ?? null} allTags={allTags} />
      </div>
    </div>
  );
}
