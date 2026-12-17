"use client";

import { useActionState, useState } from "react";
import { updateLaunchPreferences } from "@/lib/actions/preferences.actions";
import { Bell, Eye, Languages, ShieldCheck, Trophy } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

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
    <form action={formAction} className="space-y-6 pb-12 text-left">
      <PreferenceSection
        icon={<Languages className="h-4 w-4" />}
        title="Interface & accessibility"
        description="Tune text scale and motion density without changing account records."
      >
        <div className="grid gap-4 sm:grid-cols-2">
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
        </div>
        <div className="mt-4">
          <SwitchRow
            name="reduced_motion"
            label="Reduce motion"
            hint="Minimize entrance and hover transitions across the platform"
            defaultChecked={preferences.reduced_motion}
          />
        </div>
      </PreferenceSection>

      <PreferenceSection
        icon={<Eye className="h-4 w-4" />}
        title="Privacy & public visibility"
        description="Control who can view your profile, job intent, and contact links."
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
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <SwitchRow name="show_email" label="Show email" defaultChecked={preferences.show_email} />
          <SwitchRow name="show_linkedin" label="Show LinkedIn" defaultChecked={preferences.show_linkedin} />
          <SwitchRow name="show_twitter" label="Show X / Twitter" defaultChecked={preferences.show_twitter} />
          <SwitchRow name="show_github" label="Show GitHub" defaultChecked={preferences.show_github} />
          <SwitchRow name="show_website" label="Show website" defaultChecked={preferences.show_website} />
        </div>
      </PreferenceSection>

      <PreferenceSection
        icon={<Bell className="h-4 w-4" />}
        title="Notification channels"
        description="Choose which activity alerts appear in your feed. Security notices always deliver."
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          <SwitchRow name="messages" label="Direct messages" defaultChecked={preferences.messages} />
          <SwitchRow name="connections" label="Connection requests" defaultChecked={preferences.connections} />
          <SwitchRow name="jobs" label="Job & bounty alerts" defaultChecked={preferences.jobs} />
          <SwitchRow name="events" label="Ecosystem events" defaultChecked={preferences.events} />
          <SwitchRow name="matches" label="Synergy matches" defaultChecked={preferences.matches} />
          <SwitchRow name="product_updates" label="Product updates" defaultChecked={preferences.product_updates} />
        </div>
      </PreferenceSection>

      <PreferenceSection
        icon={<Trophy className="h-4 w-4" />}
        title="Recognition"
        description="Leaderboards are strictly opt-in and highlight recent shipping cadence."
      >
        <SwitchRow
          name="leaderboard_opt_in"
          label="Include me in public leaderboards"
          defaultChecked={preferences.leaderboard_opt_in}
        />
      </PreferenceSection>

      <div className="sticky bottom-4 z-20 rounded-2xl border border-border/80 bg-card/95 backdrop-blur-md px-5 py-3 shadow-lg flex items-center justify-between gap-3">
        <div className="text-xs">
          {state.error && <span role="alert" className="font-medium text-red-500">{state.error}</span>}
          {state.success && (
            <span role="status" className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" /> Preferences saved
            </span>
          )}
          {!state.error && !state.success && (
            <span className="text-muted-foreground">Privacy and notification settings</span>
          )}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-foreground text-background dark:bg-white dark:text-black px-5 py-2 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          {pending ? "Saving…" : "Save preferences"}
        </button>
      </div>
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
    <section className="rounded-2xl border border-border/70 bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          {icon}
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5 text-xs font-medium text-muted-foreground">
      <span>{label}</span>
      {children}
    </label>
  );
}

function SwitchRow({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked: boolean;
}) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-xs font-medium text-foreground">{label}</p>
        {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      <input type="checkbox" name={name} checked={checked} onChange={() => {}} className="sr-only" tabIndex={-1} aria-hidden="true" />
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => setChecked((prev) => !prev)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
          checked ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-4" : "translate-x-0",
          )}
        />
      </button>
    </div>
  );
}

const fieldClass =
  "mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary";
