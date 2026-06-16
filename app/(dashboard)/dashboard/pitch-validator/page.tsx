"use client";

import { useState, useEffect, useTransition } from "react";
import { 
  Lightbulb, Sparkles, Cpu, CheckCircle2, AlertCircle, 
  ArrowRight, Users, Zap, ShieldAlert, Award, Star, Clock, Trash, TrendingUp 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPitchValidations, validateAndMatchPitch, deletePitchValidation } from "@/lib/actions/pitch.actions";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";
import { AiConnectionBanner } from "@/components/shared/AiConnectionBanner";
import { motion, AnimatePresence } from "framer-motion";

const LOADING_PHASES = [
  "Scrutinizing business model viability...",
  "Evaluating market positioning & PMF parameters...",
  "Drafting scalable technology stack recommendations...",
  "Scanning database for matching co-founders & developers...",
];

export default function PitchValidatorPage() {
  const [isPending, startTransition] = useTransition();
  const [ideaName, setIdeaName] = useState("");
  const [tagline, setTagline] = useState("");
  const [industry, setIndustry] = useState("AI & SaaS");
  const [description, setDescription] = useState("");
  
  const [history, setHistory] = useState<any[]>([]);
  const [selectedValidation, setSelectedValidation] = useState<any | null>(null);
  const [matchedTeam, setMatchedTeam] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [connectionStates, setConnectionStates] = useState<Record<string, "idle" | "sending" | "sent">>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterIndustry, setFilterIndustry] = useState("All");

  const [loadingPhase, setLoadingPhase] = useState(0);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPending) {
      setLoadingPhase(0);
      interval = setInterval(() => {
        setLoadingPhase((prev) => (prev + 1) % LOADING_PHASES.length);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isPending]);

  const fetchHistory = async () => {
    const res = await getPitchValidations();
    if (res.data) {
      setHistory(res.data);
      if (res.data.length > 0 && !selectedValidation) {
        setSelectedValidation(res.data[0]);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    const formData = new FormData();
    formData.append("idea_name", ideaName);
    formData.append("tagline", tagline);
    formData.append("industry", industry);
    formData.append("description", description);

    startTransition(async () => {
      const res = await validateAndMatchPitch(formData);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.data) {
        setSelectedValidation(res.data.validation);
        setMatchedTeam(res.data.teamMatches || []);
        setHistory((prev) => [res.data.validation, ...prev]);
        
        // Reset form
        setIdeaName("");
        setTagline("");
        setDescription("");
      }
    });
  };

  const handleDelete = async (e: React.MouseEvent, validationId: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this pitch validation?")) return;

    const res = await deletePitchValidation(validationId);
    if (res.error) {
      alert(res.error);
    } else {
      setHistory((prev) => prev.filter((item) => item.id !== validationId));
      if (selectedValidation?.id === validationId) {
        const remaining = history.filter((item) => item.id !== validationId);
        if (remaining.length > 0) {
          setSelectedValidation(remaining[0]);
          setMatchedTeam([]);
        } else {
          setSelectedValidation(null);
          setMatchedTeam([]);
        }
      }
    }
  };

  const filteredHistory = history.filter((val) => {
    const matchesSearch = val.idea_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (val.tagline && val.tagline.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesIndustry = filterIndustry === "All" || val.industry === filterIndustry;
    return matchesSearch && matchesIndustry;
  });

  const handleConnect = async (profileId: string) => {
    setConnectionStates((prev) => ({ ...prev, [profileId]: "sending" }));
    const res = await sendConnectionRequest(profileId);
    if (res.error) {
      alert(res.error);
      setConnectionStates((prev) => ({ ...prev, [profileId]: "idle" }));
    } else {
      setConnectionStates((prev) => ({ ...prev, [profileId]: "sent" }));
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "from-emerald-400 to-teal-500 text-emerald-500 dark:text-emerald-400";
    if (score >= 65) return "from-blue-400 to-indigo-500 text-blue-500 dark:text-blue-400";
    return "from-amber-400 to-orange-500 text-amber-500 dark:text-amber-400";
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden p-6 lg:p-10">
      {/* Background glow items */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="absolute bottom-10 left-10 h-[400px] w-[400px] rounded-full bg-indigo-500/8 blur-[120px]" />
      </div>

      <header className="mb-10 max-w-4xl relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 dark:bg-blue-950/40 dark:border-blue-800/30 px-4 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 mb-4 shadow-sm">
          <Sparkles className="h-4 w-4" />
          AI Validation &amp; Networking Hub
        </div>
        <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white mb-3">
          Pitch Validator &amp; Team Finder
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          Validate your startup ideas using Gemini AI, receive tech stack recommendations, and instantly match with developers and co-founders within the network.
        </p>
      </header>

      {/* AI Connection Banner */}
      <div className="relative z-10 max-w-6xl">
        <AiConnectionBanner />
      </div>

      <div className="grid xl:grid-cols-3 gap-8 relative z-10 items-start">
        
        {/* Left column: Submit Pitch Form */}
        <div className="xl:col-span-1 space-y-6">
          <form onSubmit={handleSubmit} className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-6 shadow-xl space-y-6">
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Pitch your concept
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Startup / Idea Name</label>
              <Input
                required
                placeholder="e.g. TracePilot"
                value={ideaName}
                onChange={(e) => setIdeaName(e.target.value)}
                className="h-12 rounded-xl bg-white/50 dark:bg-white/5"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Tagline</label>
              <Input
                placeholder="e.g. AI-driven developer analytics"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="h-12 rounded-xl bg-white/50 dark:bg-white/5"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Industry</label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="flex h-12 w-full rounded-xl border border-input bg-white/50 dark:bg-white/5 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="AI & SaaS">AI &amp; SaaS</option>
                <option value="Fintech">Fintech</option>
                <option value="Healthtech">Healthtech</option>
                <option value="Developer Tools">Developer Tools</option>
                <option value="E-commerce">E-commerce</option>
                <option value="Web3 & Crypto">Web3 &amp; Crypto</option>
                <option value="Edtech">Edtech</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Detailed Description</label>
                <span className="text-[10px] font-bold text-muted-foreground">{description.length}/1000</span>
              </div>
              <textarea
                required
                maxLength={1000}
                rows={5}
                placeholder="Describe your idea. Mention the core problem, target audience, your solution, and monetization..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="flex w-full rounded-xl border border-input bg-white/50 dark:bg-white/5 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900/30 p-3 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-800 dark:text-red-300 font-semibold">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isPending || !ideaName || !description}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black shadow-lg disabled:opacity-50 transition-all"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Analyze Idea
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </Button>
          </form>

          {/* History */}
          <div className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-black text-slate-800 dark:text-zinc-200 flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Pitch History
            </h3>

            <div className="space-y-2">
              <Input
                placeholder="Search pitches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 text-xs rounded-lg bg-white/50 dark:bg-white/5"
              />
              <select
                value={filterIndustry}
                onChange={(e) => setFilterIndustry(e.target.value)}
                className="flex h-9 w-full rounded-lg border border-input bg-white/50 dark:bg-white/5 px-2 py-1 text-xs ring-offset-background focus-visible:outline-none"
              >
                <option value="All">All Industries</option>
                <option value="AI & SaaS">AI &amp; SaaS</option>
                <option value="Fintech">Fintech</option>
                <option value="Healthtech">Healthtech</option>
                <option value="Developer Tools">Developer Tools</option>
                <option value="E-commerce">E-commerce</option>
                <option value="Web3 & Crypto">Web3 &amp; Crypto</option>
                <option value="Edtech">Edtech</option>
              </select>
            </div>

            {filteredHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No matching pitches found.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {filteredHistory.map((val) => (
                  <div
                    key={val.id}
                    className="relative group/item"
                  >
                    <button
                      onClick={() => {
                        setSelectedValidation(val);
                        setMatchedTeam([]);
                      }}
                      className={`w-full text-left p-3 pr-10 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between ${
                        selectedValidation?.id === val.id
                          ? "border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400"
                          : "border-border/80 dark:border-white/10 hover:border-blue-500/50 bg-card"
                      }`}
                    >
                      <div className="truncate pr-2">
                        <p className="font-black truncate">{val.idea_name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{val.tagline || val.industry}</p>
                      </div>
                      <div className="flex gap-1.5 items-center shrink-0">
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-muted">
                          V: {val.viability_score}%
                        </span>
                      </div>
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, val.id)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 bg-transparent hover:bg-slate-100 dark:hover:bg-white/5 opacity-0 group-hover/item:opacity-100 focus:opacity-100 transition-all duration-150"
                      title="Delete pitch validation"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: Results & Matches */}
        <div className="xl:col-span-2 space-y-8">
          <AnimatePresence mode="wait">
            {isPending ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] backdrop-blur-xl p-10 text-center shadow-xl min-h-[500px] flex flex-col justify-center items-center space-y-6"
              >
                <div className="relative h-20 w-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 border-t-blue-600 animate-spin" />
                  <Cpu className="h-8 w-8 text-blue-600 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">Analyzing Idea</h3>
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 h-6">
                    {LOADING_PHASES[loadingPhase]}
                  </p>
                </div>
              </motion.div>
            ) : selectedValidation ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-8"
              >
                {/* Score Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  
                  {/* Viability */}
                  <div className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] p-6 shadow-xl flex items-center gap-5 relative overflow-hidden">
                    <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${getScoreColor(selectedValidation.viability_score)} opacity-5`} />
                    <div className="relative z-10 shrink-0">
                      <div className="h-24 w-24 rounded-full border-8 border-muted dark:border-white/5 flex items-center justify-center relative">
                        <div className={`absolute inset-0 rounded-full border-8 border-transparent bg-gradient-to-br ${getScoreColor(selectedValidation.viability_score)} border-t-transparent animate-spin opacity-20`} />
                        <span className="text-2xl font-black text-slate-800 dark:text-white">
                          {selectedValidation.viability_score}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                        <Award className="h-5 w-5 text-amber-500" />
                        Viability Score
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                        Reflects business readiness, execution complexity, market scale, and barrier feasibility.
                      </p>
                    </div>
                  </div>

                  {/* PMF */}
                  <div className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] p-6 shadow-xl flex items-center gap-5 relative overflow-hidden">
                    <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${getScoreColor(selectedValidation.pmf_score)} opacity-5`} />
                    <div className="relative z-10 shrink-0">
                      <div className="h-24 w-24 rounded-full border-8 border-muted dark:border-white/5 flex items-center justify-center relative">
                        <div className={`absolute inset-0 rounded-full border-8 border-transparent bg-gradient-to-br ${getScoreColor(selectedValidation.pmf_score)} border-t-transparent animate-spin opacity-20`} />
                        <span className="text-2xl font-black text-slate-800 dark:text-white">
                          {selectedValidation.pmf_score}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                        <TrendingUp className="h-5 w-5 text-blue-500" />
                        Market Synergies / PMF
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                        Measures the demand hypothesis strength and potential user adoption velocity.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detailed Feedback Cards */}
                <div className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] p-6 shadow-xl space-y-6">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">{selectedValidation.idea_name}</h3>
                    <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">{selectedValidation.tagline}</p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Strengths */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" />
                        Key Strengths
                      </h4>
                      <ul className="space-y-2">
                        {(selectedValidation.feedback?.strengths || []).map((s: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                            • {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Weaknesses */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-black text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
                        <ShieldAlert className="h-4 w-4" />
                        Risks &amp; Weaknesses
                      </h4>
                      <ul className="space-y-2">
                        {(selectedValidation.feedback?.weaknesses || []).map((w: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                            • {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="h-px bg-border dark:bg-white/10" />

                  {/* Suggestions & Tech Stack */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Suggestions */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Star className="h-4 w-4 text-amber-500" />
                        Validation Action Items
                      </h4>
                      <ul className="space-y-2">
                        {(selectedValidation.feedback?.suggestions || []).map((s: string, idx: number) => (
                          <li key={idx} className="text-xs text-slate-700 dark:text-zinc-300 font-semibold leading-relaxed">
                            {idx + 1}. {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Tech Stack */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Cpu className="h-4 w-4 text-violet-500" />
                        Recommended Stack
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(selectedValidation.feedback?.tech_stack || []).map((tech: string) => (
                          <span key={tech} className="text-xs font-bold px-3 py-1 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800/20">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Team Matcher Widget */}
                <div className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] p-6 shadow-xl space-y-5">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-500" />
                    Recommended Co-founders / Builders
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Direct matches identified from the StartupSync network whose profile bios and skills match the technical needs of your idea.
                  </p>

                  {matchedTeam.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border dark:border-white/10 p-8 text-center italic text-xs text-muted-foreground">
                      No live matches calculated for this pitch history item yet. Create a new validation to compute fresh synergic matches.
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-3 gap-4">
                      {matchedTeam.map((profile: any) => {
                        const connState = connectionStates[profile.id] || "idle";
                        return (
                          <div key={profile.id} className="rounded-2xl border border-border/80 dark:border-white/10 bg-card p-4 space-y-4 flex flex-col justify-between hover:shadow-lg transition-all">
                            <div className="space-y-2">
                              <div className="flex items-start justify-between">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-black">
                                  {profile.avatar_url ? (
                                    <img src={profile.avatar_url} alt={profile.full_name} className="h-full w-full rounded-full object-cover" />
                                  ) : (
                                    profile.full_name?.charAt(0) || "U"
                                  )}
                                </div>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
                                  {profile.matchScore}% Match
                                </span>
                              </div>
                              <div>
                                <h4 className="text-sm font-black text-slate-900 dark:text-white">{profile.full_name}</h4>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{profile.role}</p>
                              </div>
                              <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed truncate-3-lines">
                                {profile.bio}
                              </p>
                            </div>

                            <Button
                              onClick={() => handleConnect(profile.id)}
                              disabled={connState !== "idle"}
                              size="sm"
                              className={`w-full rounded-xl font-bold h-9 transition-all text-xs ${
                                connState === "sent"
                                  ? "bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 border border-green-200/50 hover:bg-green-100"
                                  : "bg-blue-600 text-white hover:bg-blue-700"
                              }`}
                            >
                              {connState === "idle" && "Connect"}
                              {connState === "sending" && "Connecting..."}
                              {connState === "sent" && "Request Sent ✓"}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="rounded-[2rem] border border-border/80 dark:border-white/10 bg-card/70 dark:bg-white/[0.03] p-10 text-center shadow-xl min-h-[500px] flex flex-col justify-center items-center space-y-4"
              >
                <div className="h-16 w-16 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Sparkles className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Validation Dashboard</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  Submit your startup pitch on the left to receive instant viability reports and matches with potential co-founders.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
