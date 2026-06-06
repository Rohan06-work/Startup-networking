"use client";

import { useState } from "react";
import Link from "next/link";
import { updateProfile } from "@/lib/actions/profile.actions";
import { signOut } from "@/lib/actions/auth.actions";
import { cn } from "@/lib/utils/helpers";
import type { Profile } from "@/types/app.types";

export function SettingsForm({ profile, userEmail }: { profile: Profile; userEmail?: string | null }) {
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
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Profile updated!</div>}

      <section className="rounded-2xl border border-border/80 bg-card/80 p-5">
        <h2 className="text-base font-semibold text-foreground">Account</h2>
        <p className="mt-1 text-sm text-muted-foreground">Core account details and security shortcuts.</p>

        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email</label>
            <input
              value={userEmail ?? "Not available"}
              readOnly
              className={readOnlyInputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Role</label>
            <input
              value={profile.role}
              readOnly
              className={readOnlyInputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Member since</label>
            <input
              value={new Date(profile.created_at).toLocaleDateString()}
              readOnly
              className={readOnlyInputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Password</label>
            <div className="flex items-center gap-3">
              <input value="••••••••" readOnly className={readOnlyInputCls} />
              <Link
                href="/forgot-password"
                className="whitespace-nowrap rounded-xl border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Reset
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card/80 p-5">
        <h2 className="text-base font-semibold text-foreground">Public Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">This is what people see when they open your founder profile.</p>

        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Full name</label>
            <input name="full_name" defaultValue={profile.full_name ?? ""} className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Username</label>
            <input name="username" defaultValue={profile.username} className={inputCls} />
          </div>
        </div>

        <div className="mt-6 space-y-1.5">
          <label className="text-sm font-medium">Avatar URL</label>
          <input name="avatar_url" type="url" defaultValue={profile.avatar_url ?? ""} placeholder="https://images.example.com/avatar.jpg" className={inputCls} />
        </div>

        <div className="mt-6 space-y-1.5">
          <label className="text-sm font-medium">Bio</label>
          <textarea name="bio" rows={4} defaultValue={profile.bio ?? ""} placeholder="What are you building right now, and who do you want to meet?" className={inputCls} />
        </div>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card/80 p-5">
        <h2 className="text-base font-semibold text-foreground">Presence & Links</h2>
        <p className="mt-1 text-sm text-muted-foreground">Add trusted links so people can verify and connect with confidence.</p>

        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Location</label>
            <input name="location" defaultValue={profile.location ?? ""} placeholder="San Francisco, CA" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Website</label>
            <input name="website" type="url" defaultValue={profile.website ?? ""} placeholder="https://yourdomain.com" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">LinkedIn URL</label>
            <input name="linkedin_url" type="url" defaultValue={profile.linkedin_url ?? ""} placeholder="https://linkedin.com/in/your-handle" className={inputCls} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Twitter/X handle</label>
            <input name="twitter_handle" defaultValue={profile.twitter_handle ?? ""} placeholder="yourhandle" className={inputCls} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border/80 bg-card/80 p-5">
        <h2 className="text-base font-semibold text-foreground">Networking</h2>
        <p className="mt-1 text-sm text-muted-foreground">Control whether other founders can send you connection requests.</p>
        <div className="mt-4 flex items-center gap-3">
          <input type="checkbox" name="open_to_connect" value="true" defaultChecked={profile.open_to_connect} id="open_to_connect" className="h-4 w-4 rounded border-border text-brand-600" />
          <label htmlFor="open_to_connect" className="text-sm">I am open to new connection requests</label>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" disabled={loading} className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Saving…" : "Save changes"}
        </button>
        <button type="button" onClick={() => signOut()} className="rounded-xl border border-border px-6 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50/70 dark:hover:bg-red-950/20">
          Sign out
        </button>
      </div>
    </form>
  );
}

const inputCls = cn(
  "w-full rounded-xl border border-border bg-background/80 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground",
  "focus:outline-none focus:ring-2 focus:ring-brand-500/70 focus:border-brand-500/50 transition-all"
);

const readOnlyInputCls = cn(
  "w-full rounded-xl border border-border bg-muted/50 px-4 py-2.5 text-sm text-foreground",
  "focus:outline-none"
);
