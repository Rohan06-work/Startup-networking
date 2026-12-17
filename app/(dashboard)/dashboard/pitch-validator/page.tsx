"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { 
  Lightbulb, Sparkles, Cpu, AlertCircle, ArrowRight, 
  Users, Clock, Trash, Layers, MessageSquare, ShieldCheck, Target, Gauge, WandSparkles, FileText,
  Zap, Check, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPitchValidations, validateAndMatchPitch, deletePitchValidation, polishPitchAction } from "@/lib/actions/pitch.actions";
import { PITCH_PRESETS, type PitchPreset } from "@/lib/data/pitch-simulator.data";
import { sendConnectionRequest } from "@/lib/actions/profile.actions";
import { AiConnectionBanner } from "@/components/shared/AiConnectionBanner";
import { PitchFeedbackPanel } from "@/components/startups/PitchFeedbackPanel";
import { PitchSimulatorPanel } from "@/components/startups/PitchSimulatorPanel";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/helpers";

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
  const [stage, setStage] = useState("Seed");
  const [description, setDescription] = useState("");
  const [isPolishing, setIsPolishing] = useState(false);
  
  const [history, setHistory] = useState<any[]>([]);
  const [selectedValidation, setSelectedValidation] = useState<any | null>(null);
  const [matchedTeam, setMatchedTeam] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [connectionStates, setConnectionStates] = useState<Record<string, "idle" | "sending" | "sent">>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterIndustry, setFilterIndustry] = useState("All");
  const [activeTab, setActiveTab] = useState<"feedback" | "simulator" | "team">("feedback");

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

  const handleSelectPreset = (preset: PitchPreset) => {
    setIdeaName(preset.name);
    setTagline(preset.tagline);
    setIndustry(preset.industry);
    setStage(preset.stage);
    setDescription(preset.description);
    setError(null);
  };

  const handlePolishPitch = async () => {
    if (!description && !tagline) return;
    setIsPolishing(true);
    setError(null);

    const formData = new FormData();
    formData.append("idea_name", ideaName || "Startup");
    formData.append("tagline", tagline);
    formData.append("industry", industry);
    formData.append("description", description || tagline);

    const res = await polishPitchAction(formData);
    if (res.error) {
      setError(res.error);
    } else if (res.data) {
      setDescription(res.data);
    }
    setIsPolishing(false);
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
        setActiveTab("feedback");
        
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
        setSelectedValidation(remaining.length > 0 ? remaining[0] : null);
        setMatchedTeam([]);
      }
    }
  };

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

  const filteredHistory = history.filter((val) => {
    const matchesSearch = val.idea_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (val.tagline && val.tagline.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesIndustry = filterIndustry === "All" || val.industry === filterIndustry;
    return matchesSearch && matchesIndustry;
  });

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fafc] p-4 dark:bg-background sm:p-6 lg:p-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 right-1/4 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[130px]" />
        <div className="absolute bottom-10 left-10 h-[400px] w-[400px] rounded-full bg-indigo-500/8 blur-[120px]" />
      </div>

      <header className="relative z-10 mb-8 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white p-6 text-left shadow-[0_24px_70px_-38px_rgba(37,99,235,0.55)] dark:border-white/10 dark:bg-card sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-44 w-44 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between min-w-0">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-black uppercase tracking-wider text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              Private local analysis
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              Build a pitch investors can&apos;t ignore.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Pressure-test the story, sharpen your proof, and rehearse the questions a real investment committee will ask—without sending your pitch to an external AI API.
            </p>
            <div className="pt-3">
              <Link href="/dashboard/pitch-validator/deal-memo">
                <Button size="sm" className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  <span>Generate Institutional Deal Memo</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-0.5" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-2 dark:border-white/10 dark:bg-black/15 shrink-0 w-full xl:w-auto">
            {[{ icon: Target, label: "Pitch", value: "Clarity" }, { icon: Gauge, label: "Signals", value: "7 checks" }, { icon: Users, label: "Panel", value: "5 VCs" }].map(({ icon: Icon, label, value }) => (
              <div key={label} className="min-w-[78px] rounded-xl bg-white px-3 py-2.5 text-center shadow-sm dark:bg-card">
                <Icon className="mx-auto h-4 w-4 text-blue-600" />
                <p className="mt-1 text-[9px] font-black uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="text-xs font-black text-foreground">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-6xl mb-8">
        <AiConnectionBanner />
      </div>

      <div className="grid xl:grid-cols-3 gap-8 relative z-10 items-start">
        {/* Left column: Submit Pitch Form */}
        <div className="xl:col-span-1 space-y-6">
          <form onSubmit={handleSubmit} className="rounded-[2rem] border border-slate-200/90 bg-white p-5 shadow-lg shadow-slate-950/[0.03] space-y-5 text-left dark:border-white/10 dark:bg-card sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white"><Lightbulb className="h-5 w-5 text-amber-500" /> Pitch briefing</h2>
                <p className="mt-1 text-xs font-medium text-muted-foreground">Give the committee enough evidence to challenge your assumptions.</p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-black text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">01 / 01</span>
            </div>

            {/* Quick Presets Bar */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                <Zap className="h-3 w-3 text-amber-500" /> Quick-Load Presets
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {PITCH_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className="p-2 rounded-xl text-left border border-slate-200 dark:border-white/10 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/70 dark:bg-white/5 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition-all text-xs"
                  >
                    <p className="font-bold text-foreground truncate">{preset.name}</p>
                    <p className="text-[9px] text-muted-foreground truncate">{preset.industry} • {preset.stage}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Startup / Idea Name</label>
              <Input required placeholder="e.g. TracePilot" value={ideaName} onChange={(e: any) => setIdeaName(e.target.value)} className="h-12 rounded-xl" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Tagline</label>
              <Input placeholder="e.g. Autonomous regression detection for engineering teams" value={tagline} onChange={(e: any) => setTagline(e.target.value)} className="h-12 rounded-xl" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Industry</label>
                <select value={industry} onChange={(e: any) => setIndustry(e.target.value)} className="flex h-12 w-full rounded-xl border border-input bg-white/50 dark:bg-white/5 px-3 py-2 text-xs">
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
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Stage</label>
                <select value={stage} onChange={(e: any) => setStage(e.target.value)} className="flex h-12 w-full rounded-xl border border-input bg-white/50 dark:bg-white/5 px-3 py-2 text-xs">
                  <option value="Idea">Idea</option>
                  <option value="Pre-Seed">Pre-Seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A">Series A</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">Detailed Description</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePolishPitch}
                    disabled={isPolishing || (!description && !tagline)}
                    className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 disabled:opacity-50"
                    title="Automatically sharpen into an investor-grade pitch"
                  >
                    <WandSparkles className={cn("h-3 w-3", isPolishing && "animate-spin")} />
                    {isPolishing ? "Polishing..." : "✨ Polish with Pitch AI"}
                  </button>
                  <span className="text-[10px] font-bold text-muted-foreground">{description.length}/1000</span>
                </div>
              </div>
              <textarea required maxLength={1000} rows={6} placeholder="Who has the problem, what do they do today, what changes with your product, and how will you reach them?" value={description} onChange={(e: any) => setDescription(e.target.value)} className="flex w-full rounded-xl border border-input bg-white/50 px-3 py-2.5 text-sm leading-relaxed outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:bg-white/5" />
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3 dark:border-blue-500/15 dark:bg-blue-500/[0.06]">
              <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-blue-700 dark:text-blue-400"><WandSparkles className="h-3.5 w-3.5" /> What the coach looks for</p>
              <p className="mt-1 text-xs leading-relaxed text-blue-950/70 dark:text-blue-100/70">Customer, problem, proof, pricing, distribution, traction, and defensibility.</p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 p-3 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-800 dark:text-red-300 font-semibold">{error}</p>
              </div>
            )}

            <Button type="submit" disabled={isPending || !ideaName || !description} className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 font-black text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-violet-500">
              {isPending ? "Building your investment brief..." : "Generate investment brief"}<ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          {/* History */}
          <div className="rounded-[2rem] border border-border bg-card p-5 shadow-xl space-y-4 text-left">
            <h3 className="text-sm font-black text-slate-800 dark:text-zinc-200 flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              Pitch History
            </h3>
            <div className="space-y-2">
              <Input placeholder="Search pitches..." value={searchQuery} onChange={(e: any) => setSearchQuery(e.target.value)} className="h-9 text-xs rounded-lg" />
              <select value={filterIndustry} onChange={(e) => setFilterIndustry(e.target.value)} className="flex h-9 w-full rounded-lg border border-input bg-white/50 dark:bg-white/5 px-2 py-1 text-xs">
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
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {filteredHistory.map((val) => (
                <div key={val.id} className="relative group/item">
                  <button onClick={() => { setSelectedValidation(val); setMatchedTeam([]); }} className={`w-full text-left p-3 pr-10 rounded-xl border text-xs font-semibold flex items-center justify-between ${selectedValidation?.id === val.id ? "border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400" : "border-border dark:border-white/10 bg-card"}`}>
                    <div className="truncate pr-2">
                      <p className="font-black truncate text-slate-900 dark:text-zinc-200">{val.idea_name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{val.tagline || val.industry}</p>
                    </div>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-muted shrink-0 text-slate-800 dark:text-zinc-300">V: {val.viability_score}%</span>
                  </button>
                  <button onClick={(e) => handleDelete(e, val.id)} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-muted-foreground hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition-all">
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Results & Matches */}
        <div className="xl:col-span-2 space-y-8">
          <AnimatePresence mode="wait">
            {isPending ? (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="rounded-[2rem] border border-border bg-card p-10 text-center shadow-xl min-h-[500px] flex flex-col justify-center items-center space-y-6">
                <div className="relative h-20 w-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 border-t-blue-600 animate-spin" />
                  <Cpu className="h-8 w-8 text-blue-600 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">Analyzing Idea</h3>
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400 h-6">{LOADING_PHASES[loadingPhase]}</p>
                </div>
              </motion.div>
            ) : selectedValidation ? (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="space-y-6">
                {/* Tabs Selector */}
                <div role="tablist" aria-label="Pitch analysis views" className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-card">
                  <button role="tab" aria-selected={activeTab === "feedback"} onClick={() => setActiveTab("feedback")} className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-black transition-all flex items-center gap-1.5 ${activeTab === "feedback" ? "bg-card dark:bg-slate-950 text-foreground shadow-md dark:bg-white dark:text-slate-950" : "text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-white/5"}`}>
                    <Layers className="h-4 w-4" /> Validation Report
                  </button>
                  <button role="tab" aria-selected={activeTab === "simulator"} onClick={() => setActiveTab("simulator")} className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-black transition-all flex items-center gap-1.5 ${activeTab === "simulator" ? "bg-card dark:bg-slate-950 text-foreground shadow-md dark:bg-white dark:text-slate-950" : "text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-white/5"}`}>
                    <MessageSquare className="h-4 w-4" /> VC Simulator
                  </button>
                  <button role="tab" aria-selected={activeTab === "team"} onClick={() => setActiveTab("team")} className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-black transition-all flex items-center gap-1.5 ${activeTab === "team" ? "bg-card dark:bg-slate-950 text-foreground shadow-md dark:bg-white dark:text-slate-950" : "text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-white/5"}`}>
                    <Users className="h-4 w-4" /> Co-founder Matches
                  </button>
                  <Link href="/dashboard/pitch-validator/deal-memo">
                    <button type="button" className="whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-black transition-all flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40">
                      <FileText className="h-4 w-4" /> Deal Memo <ArrowRight className="h-3 w-3" />
                    </button>
                  </Link>
                </div>

                {/* Tab content rendering */}
                <div className="mt-4">
                  {activeTab === "feedback" && (
                    <PitchFeedbackPanel validation={selectedValidation} />
                  )}
                  {activeTab === "simulator" && (
                    <PitchSimulatorPanel validationId={selectedValidation.id} />
                  )}
                  {activeTab === "team" && (
                    <div className="rounded-[2rem] border border-border bg-card p-6 shadow-xl space-y-5 text-left animate-fadeIn">
                      <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        Recommended Co-founders / Builders
                      </h3>
                      <p className="text-xs text-muted-foreground leading-normal font-semibold">
                        Direct matches identified from the StartupSync network whose profile bios and skills match the technical needs of your idea.
                      </p>

                      {matchedTeam.length === 0 ? (
                        <div className="rounded-xl border border-dashed p-8 text-center italic text-xs text-muted-foreground">
                          Select co-founder matches are recalculated for new validations. Compute a fresh validation to see matches.
                        </div>
                      ) : (
                        <div className="grid md:grid-cols-3 gap-4">
                          {matchedTeam.map((profile: any) => {
                            const connState = connectionStates[profile.id] || "idle";
                            return (
                              <div key={profile.id} className="rounded-2xl border border-border/85 bg-card p-4 space-y-4 flex flex-col justify-between hover:shadow-lg transition-all">
                                <div className="space-y-2">
                                  <div className="flex items-start justify-between">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-black overflow-hidden">
                                      {profile.avatar_url ? (
                                        <img src={profile.avatar_url} alt={profile.full_name} className="h-full w-full object-cover" />
                                      ) : (
                                        profile.full_name?.charAt(0) || "U"
                                      )}
                                    </div>
                                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 shrink-0">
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
                                <Button onClick={() => handleConnect(profile.id)} disabled={connState !== "idle"} size="sm" className={`w-full rounded-xl font-bold h-9 transition-all text-xs ${connState === "sent" ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700" : "bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20"}`}>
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
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="rounded-[2rem] border border-border bg-card p-10 text-center shadow-xl min-h-[500px] flex flex-col justify-center items-center space-y-4">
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
