"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Rocket, Globe, Users, ArrowRight, ArrowLeft, Camera, Sparkles, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/navigation/footer";
import { useRouter } from "next/navigation";
import { createStartup } from "@/lib/actions/startup.actions";

export default function NewStartupPage() {
  const [step, setStep] = useState(1);
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    description: "",
    website: "",
    category: "",
    location: "Remote",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextStep = () => {
    if (step === 1 && !formData.name) return;
    setStep(s => s + 1);
  };
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    
    const form = new FormData();
    form.append("name", formData.name);
    form.append("tagline", formData.tagline);
    form.append("description", formData.description);
    form.append("website", formData.website);
    form.append("industry", formData.category);
    form.append("stage", "seed"); // Default for now
    form.append("team_size", "1");
    form.append("is_published", "true");

    const result = await createStartup(form);
    
    if (result.error) {
      setError(result.error);
      setSubmitting(false);
    } else {
      router.push(`/startups/${result.data?.id}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 right-0 h-[600px] bg-gradient-to-b from-blue-50/70 via-rose-50/50 to-transparent dark:from-blue-950/25 dark:via-rose-950/5 pointer-events-none" />
      <div className="absolute top-[-200px] right-[-100px] w-[800px] h-[800px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      <Navbar />

      <main className="flex-1 pt-32 pb-24 relative z-10">
        <div className="mx-auto max-w-3xl px-6">
          {/* Progress Bar */}
          <div className="flex items-center gap-4 mb-12">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: step >= i ? "100%" : "0%" }}
                  className="h-full bg-brand-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                />
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-[2.5rem] p-10 border border-border/80 dark:border-white/5 bg-card/60 dark:bg-white/[0.03] shadow-[0_24px_70px_-48px_rgba(15,23,42,0.35)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 blur-[80px] rounded-full" />
            
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
                {error}
              </div>
            )}
            
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <div className="h-12 w-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
                      <Rocket className="h-6 w-6 text-brand-500 dark:text-brand-400" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white">The Basics</h2>
                    <p className="text-muted-foreground">Every great mission starts with a name and a vision.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-800 dark:text-white ml-1">Startup Name</label>
                      <Input 
                        placeholder="e.g. InnovateAI" 
                        className="h-14 rounded-xl glass-panel border-border/80 dark:border-white/10 bg-white/50 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-muted-foreground text-lg focus-visible:ring-brand-500/50"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-800 dark:text-white ml-1">Tagline</label>
                      <Input 
                        placeholder="Building the future of..." 
                        className="h-14 rounded-xl glass-panel border-border/80 dark:border-white/10 bg-white/50 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                        value={formData.tagline}
                        onChange={e => setFormData({...formData, tagline: e.target.value})}
                      />
                    </div>
                  </div>

                  <Button onClick={nextStep} disabled={!formData.name} className="w-full h-14 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-sm group">
                    Continue <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                      <Target className="h-6 w-6 text-emerald-600 dark:text-emerald-300" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white">The Details</h2>
                    <p className="text-muted-foreground">Help others understand your mission and market.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-800 dark:text-white ml-1">Description</label>
                      <textarea
                        placeholder="Tell the world about your startup..."
                        className="w-full h-40 rounded-xl border border-border/80 dark:border-white/10 bg-white/50 dark:bg-white/5 p-4 text-slate-900 dark:text-white placeholder:text-muted-foreground focus:ring-2 focus:ring-brand-500/50 outline-none transition-shadow"
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-800 dark:text-white ml-1">Industry</label>
                        <Input
                          placeholder="e.g. AI, SaaS"
                          className="h-14 rounded-xl border-border/80 dark:border-white/10 bg-white/50 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                          value={formData.category}
                          onChange={e => setFormData({...formData, category: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-800 dark:text-white ml-1">Website</label>
                        <Input
                          placeholder="https://..."
                          className="h-14 rounded-xl border-border/80 dark:border-white/10 bg-white/50 dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-muted-foreground focus-visible:ring-brand-500/50"
                          value={formData.website}
                          onChange={e => setFormData({...formData, website: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button variant="ghost" onClick={prevStep} className="h-14 px-6 rounded-xl text-muted-foreground hover:text-slate-900 dark:hover:text-white hover:bg-muted dark:hover:bg-white/5">
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Button onClick={nextStep} className="flex-1 h-14 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg">
                      Final Step
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-2">
                    <div className="h-12 w-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
                      <Sparkles className="h-6 w-6 text-brand-500 dark:text-brand-400" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white">Launch Control</h2>
                    <p className="text-muted-foreground">Almost ready! Add your branding and hit launch.</p>
                  </div>

                  <div className="p-8 rounded-3xl border-2 border-dashed border-border/80 dark:border-white/10 bg-muted/30 dark:bg-white/5 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-brand-500/50 transition-colors">
                    <div className="h-16 w-16 rounded-2xl bg-muted dark:bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Camera className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">Upload Logo</p>
                    <p className="text-xs text-muted-foreground mt-1">SVG, PNG or JPG (max. 2MB)</p>
                  </div>

                  <div className="bg-brand-500/10 rounded-2xl p-6 border border-brand-500/20">
                    <div className="flex items-start gap-4">
                      <Zap className="h-6 w-6 text-brand-500 dark:text-brand-400 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Sovereign Deployment</p>
                        <p className="text-xs text-muted-foreground mt-1">Your startup will be instantly indexed and recommended to potential builders and investors.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button variant="ghost" onClick={prevStep} className="h-14 px-6 rounded-xl text-muted-foreground hover:text-slate-900 dark:hover:text-white hover:bg-muted dark:hover:bg-white/5">
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="flex-1 h-14 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-lg shadow-blue-500/20"
                    >
                      {submitting ? "Launching..." : "🚀 Launch Startup"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
