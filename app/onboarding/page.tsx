"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { completeOnboarding } from "@/lib/actions/onboarding.actions";
import { User, MapPin, AlignLeft, Briefcase, Linkedin, Twitter, Rocket, Building, Tag, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";
import type { Profile } from "@/types/app.types";

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  // Form State
  const [formData, setFormData] = useState({
    bio: "",
    location: "",
    linkedin_url: "",
    twitter_handle: "",
    startup_name: "",
    startup_tagline: "",
    startup_industry: "",
    open_to_connect: "true",
  });

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (p) {
        const profileData = p as any;
        if (profileData.bio && profileData.location) {
          router.push("/dashboard"); // Already completed
        } else {
          setProfile(profileData);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [router, supabase]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    setError(null);
    if (!formData.bio || formData.bio.length < 10) {
      setError("Please write a bio with at least 10 characters.");
      return;
    }
    if (!formData.location || formData.location.length < 2) {
      setError("Please enter your location.");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    
    const form = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      form.append(key, value);
    });

    const result = await completeOnboarding(form);
    
    if (result?.error) {
      setError(result.error);
      setSubmitting(false);
    }
    // Success will automatically redirect from the server action
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center"><div className="h-8 w-8 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" /></div>;
  }

  const isFounder = profile?.role === "founder";

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-6 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-brand-500/10 via-background to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-widest mb-6">
            <CheckCircle2 className="h-4 w-4" /> Account Created
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white mb-3">Welcome to StartupSync</h1>
          <p className="text-lg text-muted-foreground">Let's set up your profile so you can start {isFounder ? "building" : "networking"}.</p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 rounded-2xl bg-destructive/10 border border-destructive/20 p-4 text-sm text-destructive font-medium text-center">
            {error}
          </motion.div>
        )}

        <div className="glass-panel rounded-[2.5rem] border border-white/5 p-8 sm:p-12 shadow-2xl relative overflow-hidden bg-background/50">
          <div className="flex gap-2 mb-10">
            <div className={`h-1 flex-1 rounded-full ${step >= 1 ? "bg-brand-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "bg-white/10"} transition-all duration-500`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 2 ? "bg-brand-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "bg-white/10"} transition-all duration-500`} />
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Tell us about yourself</h2>
                  <p className="text-sm text-muted-foreground">This information will be displayed on your public profile.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-zinc-300">Bio <span className="text-destructive">*</span></label>
                    <div className="relative group">
                      <AlignLeft className="absolute left-4 top-4 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        placeholder="I'm a full-stack engineer who loves building..."
                        className="w-full min-h-[120px] rounded-2xl glass-panel border border-white/10 pl-12 pr-4 py-3 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-zinc-300">Location <span className="text-destructive">*</span></label>
                    <div className="relative group">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                      <Input
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        placeholder="San Francisco, CA"
                        className="w-full h-12 rounded-xl glass-panel border border-white/10 pl-12 pr-4 text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-zinc-300">LinkedIn (Optional)</label>
                      <div className="relative group">
                        <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                        <Input
                          name="linkedin_url"
                          value={formData.linkedin_url}
                          onChange={handleChange}
                          placeholder="https://linkedin.com/in/..."
                          className="w-full h-12 rounded-xl glass-panel border border-white/10 pl-12 pr-4 text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-zinc-300">Twitter (Optional)</label>
                      <div className="relative group">
                        <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                        <Input
                          name="twitter_handle"
                          value={formData.twitter_handle}
                          onChange={handleChange}
                          placeholder="@username"
                          className="w-full h-12 rounded-xl glass-panel border border-white/10 pl-12 pr-4 text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex justify-end">
                  <Button onClick={handleNext} className="h-12 px-8 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-lg shadow-brand-500/20">
                    Next Step <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {isFounder ? "Let's set up your startup" : "Your networking preferences"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {isFounder ? "You can always edit this later from your dashboard." : "Let others know if you're actively looking to connect."}
                  </p>
                </div>

                <div className="space-y-5">
                  {isFounder ? (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-zinc-300">Startup Name <span className="text-destructive">*</span></label>
                        <div className="relative group">
                          <Rocket className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                          <Input
                            name="startup_name"
                            value={formData.startup_name}
                            onChange={handleChange}
                            required
                            placeholder="Acme Corp"
                            className="w-full h-12 rounded-xl glass-panel border border-white/10 pl-12 pr-4 text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-zinc-300">One-Line Tagline</label>
                        <div className="relative group">
                          <Tag className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                          <Input
                            name="startup_tagline"
                            value={formData.startup_tagline}
                            onChange={handleChange}
                            placeholder="Revolutionizing the way we..."
                            className="w-full h-12 rounded-xl glass-panel border border-white/10 pl-12 pr-4 text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-zinc-300">Industry</label>
                        <div className="relative group">
                          <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-brand-400 transition-colors" />
                          <Input
                            name="startup_industry"
                            value={formData.startup_industry}
                            onChange={handleChange}
                            placeholder="e.g. Fintech, AI, SaaS"
                            className="w-full h-12 rounded-xl glass-panel border border-white/10 pl-12 pr-4 text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4 pt-4">
                      <label className="flex items-start gap-4 p-5 rounded-2xl border border-white/10 bg-white/5 cursor-pointer hover:border-brand-500/50 transition-colors group">
                        <div className="flex h-6 items-center">
                          <input
                            type="radio"
                            name="open_to_connect"
                            value="true"
                            checked={formData.open_to_connect === "true"}
                            onChange={handleChange}
                            className="h-4 w-4 text-brand-600 focus:ring-brand-500 bg-background border-white/20"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-base font-bold text-white group-hover:text-brand-300 transition-colors">Actively open to connect</span>
                          <span className="text-sm text-muted-foreground mt-1">Founders and investors will see that you are actively looking for opportunities.</span>
                        </div>
                      </label>
                      
                      <label className="flex items-start gap-4 p-5 rounded-2xl border border-white/10 bg-white/5 cursor-pointer hover:border-brand-500/50 transition-colors group">
                        <div className="flex h-6 items-center">
                          <input
                            type="radio"
                            name="open_to_connect"
                            value="false"
                            checked={formData.open_to_connect === "false"}
                            onChange={handleChange}
                            className="h-4 w-4 text-brand-600 focus:ring-brand-500 bg-background border-white/20"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-base font-bold text-white group-hover:text-brand-300 transition-colors">Browsing quietly</span>
                          <span className="text-sm text-muted-foreground mt-1">Your profile won't be highlighted as actively looking. You can change this later.</span>
                        </div>
                      </label>
                    </div>
                  )}
                </div>

                <div className="pt-8 flex items-center justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)} className="text-muted-foreground hover:text-white px-0">
                    <ChevronLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={submitting || (isFounder && (!formData.startup_name))}
                    className="h-12 px-8 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold shadow-lg shadow-brand-500/20 disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Complete Setup"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
