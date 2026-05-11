"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { startupSchema, type StartupInput } from "@/lib/validations/schemas";
import { createStartup, updateStartup } from "@/lib/actions/startup.actions";
import { cn } from "@/lib/utils/helpers";
import type { Startup } from "@/types/app.types";

const STAGES = [
  { value: "idea", label: "Idea" },
  { value: "pre-seed", label: "Pre-seed" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Series A" },
  { value: "series-b", label: "Series B" },
  { value: "growth", label: "Growth" },
];

interface StartupFormProps {
  startup?: Startup;
}

export function StartupForm({ startup }: StartupFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const isEditing = !!startup;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StartupInput>({
    resolver: zodResolver(startupSchema),
    defaultValues: startup
      ? {
          name: startup.name,
          tagline: startup.tagline ?? "",
          description: startup.description ?? "",
          stage: startup.stage ?? undefined,
          industry: startup.industry ?? "",
          website: startup.website ?? "",
          team_size: startup.team_size ?? undefined,
          is_published: startup.is_published,
        }
      : { is_published: false },
  });

  async function onSubmit(data: StartupInput) {
    setServerError(null);
    const formData = new FormData();
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined) formData.set(k, String(v));
    });

    const result = isEditing
      ? await updateStartup(startup.id, formData)
      : await createStartup(formData);

    if (result.error) {
      setServerError(result.error);
      return;
    }

    if (result.data) {
      console.log("Startup processed successfully:", result.data);
      router.push(`/dashboard/startups/${result.data.id}`);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Startup name *" error={errors.name?.message}>
          <input
            {...register("name")}
            placeholder="Acme Inc."
            className={inputClass(!!errors.name)}
          />
        </Field>

        <Field label="Stage" error={errors.stage?.message}>
          <select {...register("stage")} className={inputClass(false)}>
            <option value="">Select a stage</option>
            {STAGES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Tagline" error={errors.tagline?.message}>
        <input
          {...register("tagline")}
          placeholder="One line that captures your mission"
          className={inputClass(!!errors.tagline)}
        />
      </Field>

      <Field label="Description" error={errors.description?.message}>
        <textarea
          {...register("description")}
          rows={5}
          placeholder="Tell the world what you're building..."
          className={inputClass(!!errors.description)}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Industry" error={errors.industry?.message}>
          <input
            {...register("industry")}
            placeholder="e.g. SaaS, Fintech, Healthcare"
            className={inputClass(!!errors.industry)}
          />
        </Field>

        <Field label="Team size" error={errors.team_size?.message}>
          <input
            {...register("team_size")}
            type="number"
            min={1}
            placeholder="e.g. 5"
            className={inputClass(!!errors.team_size)}
          />
        </Field>
      </div>

      <Field label="Website" error={errors.website?.message}>
        <input
          {...register("website")}
          type="url"
          placeholder="https://yourstartup.com"
          className={inputClass(!!errors.website)}
        />
      </Field>

      <div className="flex items-center gap-3">
        <input
          {...register("is_published")}
          type="checkbox"
          id="is_published"
          className="h-4 w-4 rounded border-border text-brand-600"
        />
        <label htmlFor="is_published" className="text-sm text-foreground">
          Publish to discovery feed
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting
            ? isEditing
              ? "Saving…"
              : "Creating…"
            : isEditing
            ? "Save changes"
            : "Create startup"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return cn(
    "w-full rounded-xl border bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow",
    hasError ? "border-red-400 focus:ring-red-400" : "border-border"
  );
}
