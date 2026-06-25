"use client";

import { useActionState } from "react";
import { updateLaunchPreferences } from "@/lib/actions/preferences.actions";
import { Bell, Eye, Languages, ShieldCheck, Trophy } from "lucide-react";

interface LaunchPreferences {
  text_scale: "sm" | "md" | "lg";
  locale: "en";
  reduced_motion: boolean;
  profile_visibility: "public" | "members" | "private";
  job_interest_visibility: "public" | "members" | "connections" | "private";
  show_email: boolean;
  show_linkedin: boolean;
  show_twitter: boolean;
  show_github: boolean;
  show_website: boolean;
  leaderboard_opt_in: boolean;
  messages: boolean;
  connections: boolean;
  jobs: boolean;
  events: boolean;
  matches: boolean;
  product_updates: boolean;
}

type ActionState = { success?: boolean; error?: string };

export function LaunchPreferencesForm({
  preferences,
}: {
  preferences: LaunchPreferences;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    async (_state, formData) => updateLaunchPreferences(formData),
    {},
  );

  return (
    <form action={formAction} className="space-y-6">
      <PreferenceSection
        icon={<Languages className="h-5 w-5" />}
        title="Accessibility & language"
        description="Tune text size and motion without changing your account data."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Text size">
            <select name="text_scale" defaultValue={preferences.text_scale} className={fieldClass}>
              <option value="sm">Compact</option>
              <option value="md">Default</option>
              <option value="lg">Large</option>
            </select>
          </Field>
          <Field label="Language">
            <select name="locale" defaultValue={preferences.locale} className={fieldClass}>
              <option value="en">English</option>
            </select>
          </Field>
          <Toggle name="reduced_motion" label="Reduce animation" defaultChecked={preferences.reduced_motion} />
        </div>
      </PreferenceSection>

      <PreferenceSection
        icon={<Eye className="h-5 w-5" />}
        title="Privacy controls"
        description="Database policies enforce profile and post audiences; contact controls shape public presentation."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Profile visibility">
            <select name="profile_visibility" defaultValue={preferences.profile_visibility} className={fieldClass}>
              <option value="public">Public</option>
              <option value="members">Members only</option>
              <option value="private">Private</option>
            </select>
          </Field>
          <Field label="Job-interest visibility">
            <select name="job_interest_visibility" defaultValue={preferences.job_interest_visibility} className={fieldClass}>
              <option value="public">Public</option>
              <option value="members">Members only</option>
              <option value="connections">Connections only</option>
              <option value="private">Private</option>
            </select>
          </Field>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Toggle name="show_email" label="Show email" defaultChecked={preferences.show_email} />
          <Toggle name="show_linkedin" label="Show LinkedIn" defaultChecked={preferences.show_linkedin} />
          <Toggle name="show_twitter" label="Show X/Twitter" defaultChecked={preferences.show_twitter} />
          <Toggle name="show_github" label="Show GitHub" defaultChecked={preferences.show_github} />
          <Toggle name="show_website" label="Show website" defaultChecked={preferences.show_website} />
        </div>
      </PreferenceSection>

      <PreferenceSection
        icon={<Bell className="h-5 w-5" />}
        title="Notification preferences"
        description="Security, billing, and account notices are always delivered."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Toggle name="messages" label="Messages" defaultChecked={preferences.messages} />
          <Toggle name="connections" label="Connections" defaultChecked={preferences.connections} />
          <Toggle name="jobs" label="Jobs" defaultChecked={preferences.jobs} />
          <Toggle name="events" label="Events" defaultChecked={preferences.events} />
          <Toggle name="matches" label="Matches" defaultChecked={preferences.matches} />
          <Toggle name="product_updates" label="Product updates" defaultChecked={preferences.product_updates} />
        </div>
      </PreferenceSection>

      <PreferenceSection
        icon={<Trophy className="h-5 w-5" />}
        title="Healthy recognition"
        description="Leaderboards are optional and use constructive, time-bounded activity."
      >
        <Toggle
          name="leaderboard_opt_in"
          label="Include me in leaderboards"
          defaultChecked={preferences.leaderboard_opt_in}
        />
      </PreferenceSection>

      {state.error && <p role="alert" className="text-sm font-bold text-red-500">{state.error}</p>}
      {state.success && (
        <p role="status" className="flex items-center gap-2 text-sm font-bold text-emerald-600">
          <ShieldCheck className="h-4 w-4" /> Preferences saved
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-xl bg-blue-600 px-6 text-sm font-black text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save privacy & preferences"}
      </button>
    </form>
  );
}

function PreferenceSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border/80 bg-card/80 p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-blue-500/10 p-2 text-blue-600">{icon}</span>
        <div>
          <h2 className="font-display text-base font-black text-foreground">{title}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5 text-xs font-black uppercase tracking-wider text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Toggle({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-xl border border-border/70 bg-background/50 px-3 py-2 text-sm font-bold text-foreground">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-blue-600"
      />
      {label}
    </label>
  );
}

const fieldClass =
  "mt-1 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground";
