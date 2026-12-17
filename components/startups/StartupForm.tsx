"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { startupSchema, type StartupInput } from "@/lib/validations/schemas";
import { createStartup, updateStartup } from "@/lib/actions/startup.actions";
import { cn } from "@/lib/utils/helpers";
import type { Startup } from "@/types/app.types";
import { Sparkles, Building2, Target, Rocket, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/shared/ImageUploader";

const STAGES = [
  { value: "idea", label: "Idea Stage" },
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
  const [step, setStep] = useState(1);
  const isEditing = !!startup;

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StartupInput>({
    resolver: zodResolver(startupSchema),
    mode: "onChange",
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
          logo_url: startup.logo_url ?? "",
          banner_url: startup.banner_url ?? "",
        }
      : { is_published: true, logo_url: "", banner_url: "" },
  });

  const nextStep = async () => {
    let fieldsToValidate: any[] = [];
    if (step === 1) fieldsToValidate = ["name", "industry", "website"];
    if (step === 2) fieldsToValidate = ["tagline", "description"];
    
    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid) setStep((s) => Math.min(3, s + 1));
  };

  const prevStep = () => setStep((s) => Math.max(1, s - 1));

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
      router.push(`/dashboard/startups/${result.data.id}`);
    }
  }

  const handleAIEnhance = () => {
    // Simple mock AI enhancement for tagline/description to make flow excellent
    const currentTagline = watch("tagline");
    const currentDesc = watch("description");
    
    if (currentTagline && currentTagline.length > 5) {
      setValue("tagline", `Elevating ${currentTagline} through next-generation infrastructure.`);
    } else {
      setValue("tagline", "Building the future of digital infrastructure.");
    }

    if (currentDesc && currentDesc.length > 10) {
      setValue("description", `${currentDesc}\n\nWe are on a mission to redefine the industry standard by combining world-class engineering with intuitive design, empowering builders everywhere.`);
    } else {
      setValue("description", "We are on a mission to redefine the industry standard by combining world-class engineering with intuitive design, empowering builders everywhere. Join us at the ground floor.");
    }
  };

  return (
    <div className="premium-glass-card rounded-[2rem] border border-white/10 dark:border-border/50 bg-white/40 dark:bg-card/40 p-6 md:p-10 relative overflow-hidden shadow-2xl backdrop-blur-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Progress Header */}
      <div className="mb-10 relative z-10 flex items-center justify-between">
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs transition-all duration-500 ${
                step === i 
                  ? "bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)] scale-110" 
                  : step > i 
                    ? "bg-emerald-500 text-white" 
                    : "bg-slate-100 dark:bg-zinc-800 text-muted-foreground dark:text-zinc-500"
              }`}>
                {step > i ? <CheckCircle2 className="h-4 w-4" /> : i}
              </div>
              {i < 3 && <div className={`h-1 w-8 sm:w-16 rounded-full transition-all duration-500 ${step > i ? "bg-emerald-500" : "bg-slate-100 dark:bg-zinc-800"}`} />}
            </div>
          ))}
        </div>
        <div className="text-right">
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
            <Orbit className="h-3.5 w-3.5 animate-spin-slow" /> Setup Engine
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
        {serverError && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-2 animate-shake">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            {serverError}
          </div>
        )}

        <div className="min-h-[280px]">
          {/* STEP 1: Core Identity */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-indigo-500" /> Core Identity
                </h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">Let's start with the basics. What are you building?</p>
              </div>

              {/* Logo & Banner Uploader */}
              <div className="grid gap-6 md:grid-cols-3 items-end">
                <div className="md:col-span-1">
                  <ImageUploader
                    label="Logo"
                    aspectRatio="square"
                    value={watch("logo_url") || ""}
                    onChange={(url) => setValue("logo_url", url, { shouldValidate: true, shouldDirty: true })}
                  />
                </div>
                <div className="md:col-span-2">
                  <ImageUploader
                    label="Banner Image"
                    aspectRatio="banner"
                    value={watch("banner_url") || ""}
                    onChange={(url) => setValue("banner_url", url, { shouldValidate: true, shouldDirty: true })}
                  />
                </div>
              </div>

              <Field label="Startup Name" error={errors.name?.message}>
                <input
                  {...register("name")}
                  placeholder="e.g. Acme Inc."
                  className={inputClass(!!errors.name)}
                  autoFocus
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Industry" error={errors.industry?.message}>
                  <input
                    {...register("industry")}
                    placeholder="e.g. SaaS, Fintech, AI"
                    className={inputClass(!!errors.industry)}
                  />
                </Field>
                <Field label="Website" error={errors.website?.message}>
                  <input
                    {...register("website")}
                    type="url"
                    placeholder="https://acme.com"
                    className={inputClass(!!errors.website)}
                  />
                </Field>
              </div>
            </div>
          )}

          {/* STEP 2: Vision & Mission */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Target className="h-6 w-6 text-indigo-500" /> Vision & Mission
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">How will you pitch this to founding engineers?</p>
                </div>
                <button
                  type="button"
                  onClick={handleAIEnhance}
                  className="flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-all active:scale-95"
                >
                  <Sparkles className="h-3 w-3 animate-pulse" /> AI Enhance
                </button>
              </div>

              <Field label="Tagline" error={errors.tagline?.message}>
                <input
                  {...register("tagline")}
                  placeholder="One sentence that captures your mission..."
                  className={inputClass(!!errors.tagline)}
                />
              </Field>

              <Field label="Full Description" error={errors.description?.message}>
                <textarea
                  {...register("description")}
                  rows={6}
                  placeholder="Tell the world what you're building and why top talent should join you..."
                  className={cn(inputClass(!!errors.description), "resize-none")}
                />
              </Field>
            </div>
          )}

          {/* STEP 3: Traction & Launch */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Rocket className="h-6 w-6 text-indigo-500" /> Traction & Launch
                </h2>
                <p className="text-sm text-slate-500 dark:text-zinc-400 font-medium mt-1">Where are you currently at in your journey?</p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Current Stage" error={errors.stage?.message}>
                  <select {...register("stage")} className={inputClass(false)}>
                    <option value="">Select a stage</option>
                    {STAGES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Team Size" error={errors.team_size?.message}>
                  <input
                    {...register("team_size")}
                    type="number"
                    min={1}
                    placeholder="e.g. 2"
                    className={inputClass(!!errors.team_size)}
                  />
                </Field>
              </div>

              <div className="mt-8 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5">
                <div className="flex items-center gap-3">
                  <div className="relative flex items-center">
                    <input
                      {...register("is_published")}
                      type="checkbox"
                      id="is_published"
                      className="peer sr-only"
                    />
                    <div className="h-6 w-11 rounded-full bg-slate-200 dark:bg-zinc-700 peer-checked:bg-indigo-600 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-full peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-500/20"></div>
                  </div>
                  <div>
                    <label htmlFor="is_published" className="text-sm font-bold text-foreground cursor-pointer">
                      Publish to Global Discovery
                    </label>
                    <p className="text-xs text-muted-foreground font-medium mt-0.5">Make your startup visible to candidates and investors.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-200/50 dark:border-border/50">
          {step > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              className="h-12 rounded-xl px-6 font-bold text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-800"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.back()}
              className="h-12 rounded-xl px-6 font-bold text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
            >
              Cancel
            </Button>
          )}

          {step < 3 ? (
            <Button
              type="button"
              onClick={nextStep}
              className="h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-8 font-bold text-white shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5)] transition-all hover:-translate-y-0.5"
            >
              Next Step <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-8 font-bold text-white shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5)] transition-all hover:-translate-y-0.5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Launching...</>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                <><Rocket className="mr-2 h-4 w-4" /> Launch Startup</>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-[13px] font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">{label}</label>
      {children}
      {error && <p className="text-[11px] font-bold text-red-500 flex items-center gap-1"><span className="h-1 w-1 rounded-full bg-red-500" />{error}</p>}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return cn(
    "w-full rounded-xl border bg-white/50 dark:bg-background/80 px-4 py-3.5 text-sm font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300 backdrop-blur-sm",
    hasError ? "border-red-400/50 focus:ring-red-400 focus:border-red-400" : "border-slate-200 dark:border-zinc-800 hover:border-indigo-500/30 focus:border-indigo-500"
  );
}

function Orbit({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      <path d="M2 12h20" />
    </svg>
  );
}
