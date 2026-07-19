"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  completeOnboarding,
  saveOnboardingProgress,
  savePersonalitySurvey,
} from "@/lib/actions/onboarding.actions";
import {
  User,
  MapPin,
  AlignLeft,
  Linkedin,
  Twitter,
  Rocket,
  Building,
  Tag,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Users,
  Compass,
  Code2,
  Cpu,
  Trophy,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cleanImageSrc } from "@/lib/utils/helpers";
import type { Profile } from "@/types/app.types";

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
  const [selectedRole, setSelectedRole] = useState<
    "founder" | "investor" | "candidate"
  >("founder");
  const [analysisStatus, setAnalysisStatus] = useState("Calibrating synergy matrices...");
  const [realMatches, setRealMatches] = useState<any[]>([]);
  const [surveyAnswers, setSurveyAnswers] = useState({
    q1: "A" as "A" | "B",
    q2: "A" as "A" | "B",
    q3: "A" as "A" | "B",
    q4: "A" as "A" | "B",
    q5: "A" as "A" | "B",
    q6: "A" as "A" | "B",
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

  // Form State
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
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data: p } = await (supabase as any)
        .from("profiles")
        .select("*, contact_methods:profile_contact_methods(method, value)")
        .eq("id", user.id)
        .maybeSingle();
      if (p) {
        const profileData = p as any;
        if (profileData.onboarding_completed_at) {
          router.push("/dashboard");
        } else {
          setProfile(profileData);
          setSelectedRole(profileData.role || "founder");
          setSelectedGoal(profileData.onboarding_goal || "founder_co");
          setStep(Math.min(Math.max(profileData.onboarding_step || 1, 1), 3));
          const contactMethods = new Map<string, string>(
            (profileData.contact_methods || []).map((row: any) => [
              String(row.method),
              String(row.value),
            ]),
          );
          setFormData((current) => ({
            ...current,
            bio: profileData.bio || "",
            location: profileData.location || "",
            linkedin_url: contactMethods.get("linkedin") || "",
            twitter_handle: contactMethods.get("twitter") || "",
          }));
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [router, supabase]);

  // Loading stages simulation for Step 5
  useEffect(() => {
    if (step === 5) {
      const timers = [
        setTimeout(() => setAnalysisStatus("Analyzing your engineering stack..."), 1200),
        setTimeout(() => setAnalysisStatus("Scanning local ecosystem founders..."), 2600),
        setTimeout(() => setAnalysisStatus("Generating curated intelligence nodes..."), 4000),
      ];
      return () => timers.forEach(clearTimeout);
    }
  }, [step]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const saveProgress = async (nextStep: number) => {
    const progress = new FormData();
    progress.append("role", selectedRole);
    progress.append("goal", selectedGoal);
    progress.append("startup_stage", formData.startup_stage);
    progress.append("onboarding_step", String(nextStep));
    return saveOnboardingProgress(progress);
  };

  const handleStep1Next = async () => {
    setError(null);
    if (selectedRole === "founder" && !formData.startup_stage) {
      setError("Choose your current startup stage.");
      return;
    }
    setSubmitting(true);
    const result = await saveProgress(2);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setStep(2);
  };

  const handleStep2Next = async () => {
    setError(null);
    setSubmitting(true);
    const result = await saveProgress(3);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setStep(3);
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);

    // Save personality survey first
    const surveyRes = await savePersonalitySurvey(surveyAnswers);
    if (surveyRes.error) {
      setError(surveyRes.error);
      setSubmitting(false);
      return;
    }
    
    const form = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      form.append(key, value);
    });
    // Add selected tags/skills combined
    form.append("tags", JSON.stringify(selectedTags));
    form.append("goal", selectedGoal);
    form.append("role", selectedRole);

    try {
      const result = await completeOnboarding(form);
      if (result?.error) {
        setError(result.error);
        setSubmitting(false);
      } else {
        // Transition to Step 5 (The 60s Value Hook)
        setStep(5);
      }
    } catch (e: any) {
      setError("An unexpected error occurred. Please try again.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="h-8 w-8 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const isFounder = selectedRole === "founder";

  return (
    <div className="min-h-screen bg-black relative flex items-center justify-center p-6 overflow-hidden select-none">
      {/* Background Visual Effects */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-blue-950/15 via-black to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/[0.02] blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-black uppercase tracking-widest mb-6">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" /> Live Alignment
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">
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
            {/* Step 1: Core Goal Selector */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="text-left">
                  <h2 className="text-2xl font-bold text-white mb-1">Set your starting point</h2>
                  <p className="text-xs text-zinc-400 font-semibold">Choose your role and immediate goal. You can refine everything else later.</p>
                </div>

                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Your role">
                  {[
                    { id: "founder", label: "Founder" },
                    { id: "candidate", label: "Builder" },
                    { id: "investor", label: "Investor" },
                  ].map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      role="radio"
                      aria-checked={selectedRole === role.id}
                      onClick={() => setSelectedRole(role.id as typeof selectedRole)}
                      className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-black ${
                        selectedRole === role.id
                          ? "border-blue-500 bg-blue-500/10 text-blue-300"
                          : "border-zinc-800 bg-zinc-900/40 text-zinc-400"
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    { id: "founder_co", title: "Founder seeking Tech Co-Founder", desc: "For business leads or conceptualizers looking for tech builders.", icon: Compass },
                    { id: "dev_startup", title: "Developer seeking Early Startup", desc: "For full-stack developers looking for equity or early builds.", icon: Code2 },
                    { id: "creator_growth", title: "Creator seeking Distribution", desc: "For growth leaders and marketers scaling standard channels.", icon: Rocket }
                  ].map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => setSelectedGoal(goal.id)}
                      className={`flex w-full items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
                        selectedGoal === goal.id
                          ? "border-blue-500/30 bg-blue-500/[0.04] shadow-[0_8px_20px_rgba(37,99,235,0.08)]"
                          : "border-border/60 bg-zinc-900/20 hover:border-zinc-700/60"
                      }`}
                    >
                      <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        selectedGoal === goal.id ? "bg-blue-500/10 border-blue-500/20 text-blue-400" : "bg-zinc-900 border-zinc-800 text-zinc-500"
                      }`}>
                        <goal.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className={`font-bold text-[14.5px] ${selectedGoal === goal.id ? "text-white" : "text-zinc-300"}`}>
                          {goal.title}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1 font-semibold leading-relaxed">{goal.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {isFounder && (
                  <div className="space-y-2 text-left">
                    <label htmlFor="startup_stage" className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                      Current startup stage
                    </label>
                    <select
                      id="startup_stage"
                      name="startup_stage"
                      value={formData.startup_stage}
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          startup_stage: event.target.value,
                        }))
                      }
                      className="min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 text-sm font-bold text-white"
                    >
                      <option value="">Choose a stage</option>
                      <option value="idea">Idea</option>
                      <option value="pre-seed">Pre-seed</option>
                      <option value="seed">Seed</option>
                      <option value="series-a">Series A</option>
                      <option value="series-b">Series B</option>
                      <option value="growth">Growth</option>
                    </select>
                  </div>
                )}

                <div className="pt-6 flex justify-end">
                  <Button disabled={submitting} onClick={handleStep1Next} className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md">
                    {submitting ? "Saving..." : "Next Step"} <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Basic Info Profile Form */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="text-left">
                  <h2 className="text-2xl font-bold text-white mb-1">Tell us about yourself</h2>
                  <p className="text-xs text-zinc-400 font-semibold">These details improve matching, but none of them block access.</p>
                </div>

                <div className="space-y-4 text-left">
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Bio (Optional)</label>
                    <div className="relative group">
                      <AlignLeft className="absolute left-4 top-4 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        placeholder="I'm a full-stack engineer who loves building in public with React, Supabase, and AI integrations..."
                        className="w-full min-h-[120px] rounded-2xl border border-zinc-800 bg-zinc-900/40 pl-12 pr-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 resize-none transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Location (Optional)</label>
                    <div className="relative group">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
                      <Input
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="San Francisco, CA"
                        className="w-full h-12 rounded-xl border border-zinc-800 bg-zinc-900/40 pl-12 pr-4 text-sm text-white placeholder:text-zinc-600 focus-visible:ring-blue-500/10 focus-visible:border-blue-500/50 transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">LinkedIn (Optional)</label>
                      <div className="relative group">
                        <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
                        <Input
                          name="linkedin_url"
                          value={formData.linkedin_url}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full h-12 rounded-xl border border-zinc-800 bg-zinc-900/40 pl-12 pr-4 text-xs text-white placeholder:text-zinc-600 focus-visible:ring-blue-500/10 focus-visible:border-blue-500/50 transition-all font-semibold"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Twitter (Optional)</label>
                      <div className="relative group">
                        <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
                        <Input
                          name="twitter_handle"
                          value={formData.twitter_handle}
                          onChange={handleChange}
                          placeholder="@username"
                          className="w-full h-12 rounded-xl border border-zinc-800 bg-zinc-900/40 pl-12 pr-4 text-xs text-white placeholder:text-zinc-600 focus-visible:ring-blue-500/10 focus-visible:border-blue-500/50 transition-all font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="text-zinc-500 hover:text-white px-0 font-bold">
                    <ChevronLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button disabled={submitting} onClick={handleStep2Next} className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md">
                    {submitting ? "Saving..." : "Continue"} <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Interactive Stack / Skill tag cloud */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="text-left">
                  <h2 className="text-2xl font-bold text-white mb-1">Select your stack & expertise</h2>
                  <p className="text-xs text-zinc-400 font-semibold">Click elements to map your professional toolbox.</p>
                </div>

                {/* Interactive Tag Cloud */}
                <div className="flex flex-wrap gap-2.5 max-h-[220px] overflow-y-auto pr-1 py-1 custom-scrollbar">
                  {STACK_PRESETS.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <motion.button
                        key={tag}
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => toggleTag(tag)}
                        className={`rounded-full px-4.5 py-2.5 text-xs font-extrabold transition-all border ${
                          isSelected
                            ? "bg-blue-500/15 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                            : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        {tag}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Role Specific Founder Details Section */}
                {isFounder && (
                  <div className="space-y-4 text-left border-t border-zinc-800/80 pt-5 mt-5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">Startup Details</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] text-zinc-500 font-bold">Startup Name (Optional)</label>
                        <Input
                          name="startup_name"
                          value={formData.startup_name}
                          onChange={handleChange}
                          placeholder="DocuGPT"
                          className="h-11 rounded-lg border-zinc-800 bg-zinc-900/40 text-xs font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] text-zinc-500 font-bold">Startup Tagline</label>
                        <Input
                          name="startup_tagline"
                          value={formData.startup_tagline}
                          onChange={handleChange}
                          placeholder="AI workspace for docs"
                          className="h-11 rounded-lg border-zinc-800 bg-zinc-900/40 text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-6 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(2)} className="text-zinc-500 hover:text-white px-0 font-bold">
                    <ChevronLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button
                    onClick={() => setStep(4)}
                    className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md"
                  >
                    Next: Work Style <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Personality Survey */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6 text-left"
              >
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Work Style & Personality</h2>
                  <p className="text-xs text-zinc-400 font-semibold">
                    We match co-founders by risk, execution, and communication style. Pick the answers that best represent your preferences.
                  </p>
                </div>

                <div className="space-y-6 max-h-[380px] overflow-y-auto pr-1 py-1 custom-scrollbar">
                  {/* Q1 */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">1. Speed vs. Architecture: How do you launch?</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q1: "A" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q1 === "A" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🚀 Ship daily, iterate in public, learn from breaks.
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q1: "B" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q1 === "B" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🛡️ Rigorous planning, safety, and zero-downtime releases.
                      </button>
                    </div>
                  </div>

                  {/* Q2 */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">2. Feedback: What is your communication stance?</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q2: "A" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q2 === "A" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        ⚡ Direct honesty, immediate critiques, results-first feedback.
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q2: "B" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q2 === "B" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🤝 Soft delivery, empathetic alignment, and team morale.
                      </button>
                    </div>
                  </div>

                  {/* Q3 */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">3. Scale Path: What funding style do you prefer?</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q3: "A" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q3 === "A" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🌱 Bootstrapped, profitable, sustainable organic growth.
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q3: "B" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q3 === "B" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🦄 Venture-backed hyper-growth (go big or go home).
                      </button>
                    </div>
                  </div>

                  {/* Q4 */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">4. MVP Architecture: Clean vs. Hack?</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q4: "A" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q4 === "A" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        💻 Quick hacky code, validate first, rebuild later.
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q4: "B" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q4 === "B" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        📈 Proper architecture, scale-ready from first line.
                      </button>
                    </div>
                  </div>

                  {/* Q5 */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">5. Direction: How do you handle changes?</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q5: "A" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q5 === "A" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🔄 Pivot early and often based on user feedback signals.
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q5: "B" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q5 === "B" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🎯 Commit to the initial vision, execute the long roadmap.
                      </button>
                    </div>
                  </div>

                  {/* Q6 */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">6. Conflict Resolution: How do you align debates?</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q6: "A" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q6 === "A" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        🗣️ Settle live in active calls/debates immediately.
                      </button>
                      <button
                        type="button"
                        onClick={() => setSurveyAnswers({ ...surveyAnswers, q6: "B" })}
                        className={`p-4 rounded-2xl border text-xs font-semibold text-left transition-all ${
                          surveyAnswers.q6 === "B" ? "border-blue-500 bg-blue-500/10 text-white" : "border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        📝 Document arguments, sleep on it, review calmly.
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(3)} className="text-zinc-500 hover:text-white px-0 font-bold">
                    <ChevronLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Build Alignment Matrix"}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 5: The 60-Second Value Hook & Recommendations splash */}
            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8 py-2 text-left"
              >
                {/* Analyzing Spinner block */}
                <div className="flex flex-col items-center justify-center text-center py-4">
                  <div className="relative flex h-14 w-14 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-blue-500/20 opacity-75 animate-ping" />
                    <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 border border-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)]">
                      <Cpu className="h-5 w-5 animate-pulse" />
                    </span>
                  </div>
                  <h3 className="font-display font-black text-white text-lg tracking-tight mt-5">
                    Analyzing Environment Signals
                  </h3>
                  <p className="text-xs text-blue-400 font-bold uppercase tracking-widest mt-1.5 animate-pulse">
                    {analysisStatus}
                  </p>
                </div>

                {/* Revealed Recommendations */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.2 }}
                  className="space-y-4"
                >
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live Recommendations Segment</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {realMatches.length > 0 ? (
                      realMatches.map((match) => {
                        const isProfile = !!match.target_profile;
                        const title = isProfile ? match.target_profile.full_name : match.target_startup.name;
                        const sub = isProfile ? (match.target_profile.role || "Synergy Match") : `${match.target_startup.stage || "Pre-Seed"} Startup`;
                        const percentage = Math.round(match.score);
                        const img = isProfile
                           ? (cleanImageSrc(match.target_profile.avatar_url) || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80")
                           : (cleanImageSrc(match.target_startup.logo_url) || "");
                        const description = match.reasons?.[0] || (isProfile ? match.target_profile.bio : match.target_startup.tagline) || "High alignment fit profile";
                        const link = isProfile ? `/dashboard/founders/${match.target_profile.username}` : `/dashboard/startups/${match.target_startup.id}`;
                        const label = isProfile ? "Synergy Match" : "Startup Match";

                        return (
                          <div key={match.id} className="premium-glass-card rounded-2xl p-4 flex flex-col justify-between h-[180px] border border-blue-500/10 hover:border-blue-500/30 transition-all duration-300">
                            <div>
                              <div className="flex items-center justify-between">
                                <span className={`text-[9px] font-black uppercase tracking-wide ${isProfile ? "text-blue-400" : "text-emerald-400"}`}>{label}</span>
                                <span className="text-[9px] font-bold text-emerald-400">{percentage}% Fit</span>
                              </div>
                              <div className="flex items-center gap-2 mt-3">
                                {img ? (
                                  <img src={img} className="h-7 w-7 rounded-full object-cover border border-blue-500/20" alt={title} />
                                ) : (
                                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/10 border border-emerald-500/20 text-emerald-400">
                                    <Building className="h-4 w-4" />
                                  </div>
                                )}
                                <div className="truncate flex-1 text-left">
                                  <p className="text-xs font-bold text-white truncate">{title}</p>
                                  <p className="text-[9px] text-zinc-500 font-semibold truncate">{sub}</p>
                                </div>
                              </div>
                              <p className="text-[10px] text-zinc-400 mt-2.5 font-semibold line-clamp-2 leading-relaxed">
                                {description}
                              </p>
                            </div>
                            <span
                              onClick={() => router.push(link)}
                              className="text-[9px] font-extrabold text-blue-500 flex items-center gap-1 cursor-pointer hover:underline pt-2"
                            >
                              Explore Match &rarr;
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <>
                        {/* Complementary Founder Match */}
                        <div className="premium-glass-card rounded-2xl p-4 flex flex-col justify-between h-[180px]">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black uppercase tracking-wide text-blue-400">Synergy Match</span>
                              <span className="text-[9px] font-bold text-zinc-500">94% Fit</span>
                            </div>
                            <div className="flex items-center gap-2 mt-3">
                              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" className="h-7 w-7 rounded-full object-cover border border-blue-500/20" alt="Founder" />
                              <div>
                                <p className="text-xs font-bold text-white">Alex Chen</p>
                                <p className="text-[9px] text-zinc-500 font-semibold">AI Architect</p>
                              </div>
                            </div>
                            <p className="text-[10px] text-zinc-400 mt-2.5 font-semibold line-clamp-2 leading-relaxed">
                              Has a senior Python/Pytorch background matching your stack.
                            </p>
                          </div>
                          <span className="text-[9px] font-extrabold text-blue-500 flex items-center gap-1 cursor-pointer hover:underline pt-2">
                            View profile &rarr;
                          </span>
                        </div>

                        {/* Community Circle */}
                        <div className="premium-glass-card rounded-2xl p-4 flex flex-col justify-between h-[180px]">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black uppercase tracking-wide text-violet-400">Active Circle</span>
                              <span className="text-[9px] font-bold text-zinc-500">14 Members</span>
                            </div>
                            <div className="flex items-center gap-2 mt-3">
                              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600/10 border border-violet-500/20 text-violet-400">
                                <Users className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white">AI SaaS Founders</p>
                                <p className="text-[9px] text-zinc-500 font-semibold">Traction Swaps</p>
                              </div>
                            </div>
                            <p className="text-[10px] text-zinc-400 mt-2.5 font-semibold line-clamp-2 leading-relaxed">
                              Weekly support and launch boosts for AI product teams.
                            </p>
                          </div>
                          <span className="text-[9px] font-extrabold text-violet-500 flex items-center gap-1 cursor-pointer hover:underline pt-2">
                            Join Circle &rarr;
                          </span>
                        </div>

                        {/* Active Challenge */}
                        <div className="premium-glass-card rounded-2xl p-4 flex flex-col justify-between h-[180px]">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black uppercase tracking-wide text-amber-400">Sprint Challenge</span>
                              <span className="text-[9px] font-bold text-zinc-500">Active</span>
                            </div>
                            <div className="flex items-center gap-2 mt-3">
                              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-600/10 border border-amber-500/20 text-amber-400">
                                <Trophy className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white">7-Day MVP Sprint</p>
                                <p className="text-[9px] text-zinc-500 font-semibold">Build Challenge</p>
                              </div>
                            </div>
                            <p className="text-[10px] text-zinc-400 mt-2.5 font-semibold line-clamp-2 leading-relaxed">
                              Ship a usable MVP in 7 days and win featured placement.
                            </p>
                          </div>
                          <span className="text-[9px] font-extrabold text-amber-500 flex items-center gap-1 cursor-pointer hover:underline pt-2">
                            Register Challenge &rarr;
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 3.5 }}
                    className="pt-6"
                  >
                    <Button
                      onClick={() => router.push("/dashboard")}
                      className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-[0_12px_24px_-12px_rgba(37,99,235,0.6)] animate-pulse"
                    >
                      Enter Sovereign Command Center
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
