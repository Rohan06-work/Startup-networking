"use client";

import { useState } from "react";
import { updateProfile } from "@/lib/actions/profile.actions";
import { signOut } from "@/lib/actions/auth.actions";
import { cn } from "@/lib/utils/helpers";
import type { Profile } from "@/types/app.types";

export function SettingsForm({ profile }: { profile: Profile }) {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const result = await updateProfile(fd);
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">Profile updated!</div>}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Full name</label>
          <input name="full_name" defaultValue={profile.full_name ?? ""} className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Username</label>
          <input name="username" defaultValue={profile.username} className={inputCls} />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">Bio</label>
        <textarea name="bio" rows={4} defaultValue={profile.bio ?? ""} placeholder="Tell people about yourself…" className={inputCls} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Location</label>
          <input name="location" defaultValue={profile.location ?? ""} placeholder="San Francisco, CA" className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Website</label>
          <input name="website" type="url" defaultValue={profile.website ?? ""} placeholder="https://…" className={inputCls} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">LinkedIn</label>
          <input name="linkedin_url" type="url" defaultValue={profile.linkedin_url ?? ""} placeholder="https://linkedin.com/in/…" className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Twitter/X handle</label>
          <input name="twitter_handle" defaultValue={profile.twitter_handle ?? ""} placeholder="janedoe" className={inputCls} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input type="checkbox" name="open_to_connect" value="true" defaultChecked={profile.open_to_connect} id="open_to_connect" className="h-4 w-4 rounded border-border text-brand-600" />
        <label htmlFor="open_to_connect" className="text-sm">Open to connect</label>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 transition-colors">
          {loading ? "Saving…" : "Save changes"}
        </button>
        <button type="button" onClick={() => signOut()} className="rounded-xl border px-6 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
          Sign out
        </button>
      </div>
    </form>
  );
}

const inputCls = "w-full rounded-xl border bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow";
