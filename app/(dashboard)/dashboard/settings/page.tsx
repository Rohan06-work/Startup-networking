import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.actions";
import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "./settings-form";
import { ConnectionRequests } from "./connection-requests";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const profile = await getCurrentUser();
  if (!profile) redirect("/login");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your profile, visibility, and network requests</p>
      <div className="mt-6">
        <ConnectionRequests profileId={profile.id} />
      </div>
      <div className="mt-8">
        <SettingsForm profile={profile} userEmail={user?.email ?? null} />
      </div>
    </div>
  );
}
