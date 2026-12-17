"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/app.types";
import {
  completeOnboarding,
  saveOnboardingProgress,
  savePersonalitySurvey,
} from "@/lib/actions/onboarding.actions";
import { StepRoleGoal } from "@/components/onboarding/StepRoleGoal";
import { StepProfileDetails } from "@/components/onboarding/StepProfileDetails";
import { StepTechStack } from "@/components/onboarding/StepTechStack";
import { StepPersonalitySurvey, type PersonalitySurveyAnswers } from "@/components/onboarding/StepPersonalitySurvey";
import { StepReviewMatches } from "@/components/onboarding/StepReviewMatches";

const STACK_PRESETS = [
  "Next.js", "React", "TypeScript", "Node.js", "Python", "Pytorch", "Supabase", 
  "Gemini Pro", "Tailwind CSS", "Framer Motion", "Figma", "SEO & Marketing", 
  "Product Strategy", "Docker", "PostgreSQL", "Open Source"
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<string>("founder_co");
  const [selectedRole, setSelectedRole] = useState<"founder" | "investor" | "candidate">("founder");
  const [analysisStatus, setAnalysisStatus] = useState("Calibrating synergy matrices...");
  const [realMatches, setRealMatches] = useState<any[]>([]);
  const [surveyAnswers, setSurveyAnswers] = useState<PersonalitySurveyAnswers>({
    q1: "A",
    q2: "A",
    q3: "A",
    q4: "A",
    q5: "A",
    q6: "A",
  });

  const [formData, setFormData] = useState({
    bio: "",
    location: "",
    linkedin_url: "",
    twitter_handle: "",
    startup_name: "",
    startup_tagline: "",
    startup_industry: "",
    startup_stage: "",
    open_to_connect: "true",
  });

  useEffect(() => {
    const profileId = profile?.id;
    if (step === 5 && profileId) {
      async function fetchComputedMatches() {
        const { data } = await supabase
          .from("match_recommendations")
          .select("*, target_profile:profiles!match_recommendations_target_profile_id_fkey(id, username, full_name, role, avatar_url, bio), target_startup:startups(id, name, stage, logo_url, tagline)")
          .eq("profile_id", profileId!)
          .order("score", { ascending: false })
          .limit(3);
        if (data && data.length > 0) {
          setRealMatches(data);
        }
      }
      const timer = setTimeout(fetchComputedMatches, 2200);
      return () => clearTimeout(timer);
    }
  }, [step, profile?.id, supabase]);

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data as unknown as Profile);
        if (data.onboarding_completed_at) {
          router.push("/dashboard");
          return;
        }
        setFormData((prev) => ({
          ...prev,
          bio: data.bio || "",
          location: data.location || "",
          linkedin_url: data.linkedin_url || "",
          twitter_handle: data.twitter_handle || "",
        }));
        if (data.role) {
          setSelectedRole(data.role as typeof selectedRole);
        }
        if (data.skills && data.skills.length > 0) {
          setSelectedTags(data.skills);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [router, supabase]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleStep1Next = async () => {
    setError(null);
    setSubmitting(true);
    const fd = new FormData();
    fd.append("role", selectedRole);
    fd.append("goal", selectedGoal);
    fd.append("onboarding_step", "1");
    if (formData.startup_stage) {
      fd.append("startup_stage", formData.startup_stage);
    }
    const res = await saveOnboardingProgress(fd);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setStep(2);
  };

  const handleStep2Next = async () => {
    setError(null);
    setStep(3);
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);

    const fd = new FormData();
    fd.append("role", selectedRole);
    fd.append("bio", formData.bio);
    fd.append("location", formData.location);
    fd.append("linkedin_url", formData.linkedin_url);
    fd.append("twitter_handle", formData.twitter_handle);
    fd.append("skills", JSON.stringify(selectedTags));
    fd.append("goal", selectedGoal);
    fd.append("open_to_connect", formData.open_to_connect);
    if (formData.startup_name) fd.append("startup_name", formData.startup_name);
    if (formData.startup_tagline) fd.append("startup_tagline", formData.startup_tagline);
    if (formData.startup_industry) fd.append("startup_industry", formData.startup_industry);
    if (formData.startup_stage) fd.append("startup_stage", formData.startup_stage);

    await savePersonalitySurvey(surveyAnswers);

    const finishRes = await completeOnboarding(fd);
    setSubmitting(false);
    if (finishRes.error) {
      setError(finishRes.error);
      return;
    }

    setStep(5);
    setTimeout(() => setAnalysisStatus("Scoring complementary technical profiles..."), 1100);
    setTimeout(() => setAnalysisStatus("Calibrating founder circles & sprint cohorts..."), 2000);
    setTimeout(() => setAnalysisStatus("Matchmaking matrix calibrated!"), 2800);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const isFounder = selectedRole === "founder";

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-16 bg-background selection:bg-blue-500/20">
      {/* Background accents */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-blue-500/[0.04] dark:bg-blue-600/[0.06] rounded-full blur-[140px]" />
      </div>

      <div className="w-full max-w-2xl relative z-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-black uppercase tracking-widest mb-6">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Live Alignment
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-foreground mb-2">
            Configure Your Environment
          </h1>
          <p className="text-sm text-zinc-400 font-semibold">
            StartupSync customizes your matchmaking algorithms in real time.
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-2xl bg-destructive/10 border border-destructive/20 p-4 text-xs font-bold text-destructive text-center uppercase tracking-wide"
          >
            {error}
          </motion.div>
        )}

        <div className="premium-glass-card rounded-[2.5rem] p-8 sm:p-12 shadow-sovereign overflow-hidden">
          {/* Timeline Step Indicators */}
          {step <= 4 && (
            <div className="flex gap-2.5 mb-10">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full ${
                    step >= s ? "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)]" : "bg-zinc-800"
                  } transition-all duration-500`}
                />
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <StepRoleGoal
                selectedRole={selectedRole}
                setSelectedRole={setSelectedRole}
                selectedGoal={selectedGoal}
                setSelectedGoal={setSelectedGoal}
                isFounder={isFounder}
                startupStage={formData.startup_stage}
                onStartupStageChange={(stage) =>
                  setFormData((prev) => ({ ...prev, startup_stage: stage }))
                }
                submitting={submitting}
                onNext={handleStep1Next}
              />
            )}

            {step === 2 && (
              <StepProfileDetails
                formData={formData}
                onChange={handleChange}
                submitting={submitting}
                onBack={() => setStep(1)}
                onNext={handleStep2Next}
              />
            )}

            {step === 3 && (
              <StepTechStack
                selectedTags={selectedTags}
                toggleTag={toggleTag}
                stackPresets={STACK_PRESETS}
                isFounder={isFounder}
                formData={formData}
                onChange={handleChange}
                onBack={() => setStep(2)}
                onNext={() => setStep(4)}
              />
            )}

            {step === 4 && (
              <StepPersonalitySurvey
                surveyAnswers={surveyAnswers}
                setSurveyAnswers={setSurveyAnswers}
                submitting={submitting}
                onBack={() => setStep(3)}
                onSubmit={handleSubmit}
              />
            )}

            {step === 5 && (
              <StepReviewMatches
                analysisStatus={analysisStatus}
                realMatches={realMatches}
                onComplete={() => router.push("/dashboard")}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
