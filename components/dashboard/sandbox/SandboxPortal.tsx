"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Play, CheckCircle2, AlertCircle, Calendar, ArrowRight, ShieldCheck, ChevronRight, User, Terminal, Sparkles, Settings } from "lucide-react";
import { createCofounderTrial, generateCustomSprintMilestones, type TrialDetails } from "@/lib/actions/cofounderTrial.actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function formatFriendlyDate(dateString: string | Date, includeYear = false) {
  const d = new Date(dateString);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = d.getUTCDate();
  const month = months[d.getUTCMonth()];
  if (includeYear) {
    return `${day} ${month} ${d.getUTCFullYear()}`;
  }
  return `${day} ${month}`;
}

interface SandboxPortalProps {
  initialTrials: TrialDetails[];
  connectionsList: {
    id: string;
    full_name: string;
    username: string;
    avatar_url: string;
    role: string;
  }[];
}

const SPRINT_TEMPLATES = [
  {
    id: "landing_page",
    name: "7-Day Landing Page & Marketing Validation",
    description: "Validate client demand before coding. Build a landing page, set up waitlists, and run marketing ads.",
    milestones: [
      { title: "Day 1: Setup Repository & Basic Framework Layout", description: "Create Git repository, initialize theme, and agree on tech stack." },
      { title: "Day 3: Write Marketing Copy & Core Value Proposition", description: "Draft hero headings, feature bullet points, and pricing tiers." },
      { title: "Day 5: Domain Hookup & Conversion Forms Integration", description: "Integrate Supabase Auth or Mailchimp waitlist forms." },
      { title: "Day 7: Launch on Socials & Drive First 50 Signups", description: "Post on LinkedIn/Twitter and track validation metrics." },
    ],
  },
  {
    id: "discovery",
    name: "3-Day Product Discovery & Customer Interview",
    description: "Align on target audiences and feature maps. Focus entirely on user feedback loops.",
    milestones: [
      { title: "Day 1: Outline 1-Page PRD & Feature Scopes", description: "Define MVP roadmap and reject scope creep." },
      { title: "Day 2: Identify 3 Target Personas & Write Questionnaires", description: "Standardize questions for customer interviews." },
      { title: "Day 3: Conduct 3 Real User Calls & Log Insights", description: "Transcribe calls and document major pain points." },
    ],
  },
  {
    id: "mvp_sprint",
    name: "14-Day Fully Functional MVP Prototype",
    description: "Speed run an operational code prototype. Build, connect APIs, and demo real code.",
    milestones: [
      { title: "Day 3: Database Schemas & Authentication Gate", description: "Setup tables, relationships, and basic route protection." },
      { title: "Day 7: Core Feature Workflow Complete", description: "Build the single primary utility that solves the core problem." },
      { title: "Day 10: Payment Gateway / Stripe Sandbox Hookup", description: "Integrate pricing hooks and transaction notifications." },
      { title: "Day 14: Record Loom Walkthrough & Share publicly", description: "Deploy to Vercel/Render and request feedback." },
    ],
  },
  {
    id: "ai_custom",
    name: "🔮 AI Custom-Generated Sprint Blueprint",
    description: "AI analyzes both developer profiles and project descriptions to dynamically compile 4 tailored sprint milestones.",
    milestones: []
  }
];

export function SandboxPortal({ initialTrials, connectionsList }: SandboxPortalProps) {
  const [trials, setTrials] = useState<TrialDetails[]>(initialTrials);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [selectedPartnerId, setSelectedPartnerId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("landing_page");

  const activeTrials = trials.filter((t) => t.status === "active");
  const completedTrials = trials.filter((t) => t.status !== "active");

  const handleStartTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartnerId || !projectName) {
      setError("Please choose a connection and enter a project name.");
      return;
    }

    setLoading(true);
    setError(null);

    let initialMilestones: { title: string; description?: string; daysFromNow?: number }[] = [];

    try {
      if (selectedTemplateId === "ai_custom") {
        const aiRes = await generateCustomSprintMilestones(
          selectedPartnerId,
          projectName,
          projectDescription
        );
        if (aiRes.error) {
          setError(`AI Milestone Generation Failed: ${aiRes.error}`);
          setLoading(false);
          return;
        }
        if (aiRes.data) {
          initialMilestones = aiRes.data;
        }
      } else {
        const template = SPRINT_TEMPLATES.find((t) => t.id === selectedTemplateId);
        initialMilestones = template
          ? template.milestones.map((m, idx) => ({
              title: m.title,
              description: m.description,
              daysFromNow: (idx + 1) * 3, // Auto spacing
            }))
          : [];
      }

      const res = await createCofounderTrial(
        selectedPartnerId,
        projectName,
        projectDescription,
        initialMilestones
      );

      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        // Refresh page or update list
        window.location.reload();
      }
    } catch (err: any) {
      setError(err.message || "Failed to create trial sandbox");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="space-y-8 text-left font-sans">
      {/* Introduction Hero Section */}
      <div className="relative rounded-3xl border border-indigo-500/10 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-purple-500/[0.03] p-6 backdrop-blur-xl md:p-8 relative overflow-hidden shadow-lg dark:border-border/80 dark:from-indigo-950/[0.05] dark:to-purple-950/[0.05]">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 dark:border-indigo-900/30 dark:bg-indigo-950/40 px-3 py-1 text-[10px] uppercase tracking-widest font-black text-indigo-750 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5 signal-pulse text-indigo-500" />
              Founder Trial Sandbox
            </span>
            <h1 className="font-display font-black text-slate-800 dark:text-zinc-50 text-3xl tracking-tight sm:text-4xl">
              Co-Founder Sandbox Sprints
            </h1>
            <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-zinc-400 leading-relaxed">
              Don&apos;t rush into partnerships blindly. Launch a sandbox trial project to test communication, reliability, and work ethic with matches. Build a validation MVP, complete tasks, and review chemistry before committing equity.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 items-center shrink-0">
            <Link href="/dashboard/sandbox/synergy-room">
              <Button
                variant="outline"
                className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 font-bold px-5 py-3 cursor-pointer transition-all hover:bg-indigo-500/20"
              >
                <Sparkles className="h-4 w-4 text-indigo-500 animate-pulse" />
                Run AI Compatibility Test
              </Button>
            </Link>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 cursor-pointer shadow-lg hover:shadow-blue-500/20 transition-all"
            >
              <Plus className="h-4 w-4" />
              Launch Trial Sandbox
            </Button>
          </div>
        </div>
      </div>

      {/* Grid of active projects */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-foreground flex items-center gap-2">
          <Terminal className="h-4.5 w-4.5 text-blue-500" />
          Active Sandboxes ({activeTrials.length})
        </h2>

        {activeTrials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {activeTrials.map((t) => (
              <Card key={t.id} variant="glass" className="p-5 flex flex-col justify-between hover:border-indigo-500/25 transition-all">
                <CardHeader className="p-0 mb-3">
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] uppercase font-black tracking-widest text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Started {formatFriendlyDate(t.created_at)}
                    </span>
                    <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/15 text-[9px] font-black uppercase">
                      Active Sprint
                    </Badge>
                  </div>
                  <CardTitle className="mt-2 text-base font-extrabold text-foreground">
                    {t.project_name}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {t.project_description || "No project description provided."}
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-0 space-y-4">
                  {/* Partner bar */}
                  {t.partnerProfile && (
                    <div className="flex items-center gap-2 bg-muted/40 border border-border/30 rounded-xl p-2.5">
                      <div className="h-8 w-8 rounded-full bg-indigo-500/20 flex items-center justify-center font-bold text-xs text-indigo-400 shrink-0">
                        {t.partnerProfile.full_name?.charAt(0) || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">{t.partnerProfile.full_name}</p>
                        <p className="text-[10px] text-muted-foreground">@{t.partnerProfile.username} • {t.partnerProfile.role}</p>
                      </div>
                    </div>
                  )}

                  {/* Open sandbox details link */}
                  <Link href={`/dashboard/sandbox/${t.id}`} className="block">
                    <Button variant="outline" className="w-full flex items-center justify-center gap-1 text-xs font-bold hover:bg-muted py-2 bg-background/40">
                      Manage Sandbox
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/10 p-12 text-center flex flex-col items-center justify-center space-y-3">
            <ShieldCheck className="h-10 w-10 text-muted-foreground/50" />
            <p className="text-xs text-muted-foreground max-w-sm">
              No active sandbox trials found. Find a connection and click &quot;Launch Trial Sandbox&quot; to test match compatibility!
            </p>
          </div>
        )}
      </div>

      {/* Grid of completed/separated projects */}
      {completedTrials.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-black text-foreground flex items-center gap-2">
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500" />
            Sandbox History ({completedTrials.length})
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            {completedTrials.map((t) => (
              <Card key={t.id} variant="glass" className="p-4 bg-muted/10 border-border/40 hover:bg-muted/15 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[8px] uppercase tracking-wider text-muted-foreground">
                    Ended {t.ended_at ? formatFriendlyDate(t.ended_at) : ""}
                  </span>
                  <Badge className={`text-[8px] font-black uppercase ${
                    t.status === "graduated"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/15"
                      : "bg-zinc-500/10 text-zinc-400 border-zinc-500/15"
                  }`}>
                    {t.status === "graduated" ? "Partnered Up" : "Separated"}
                  </Badge>
                </div>
                <h3 className="font-bold text-foreground text-sm truncate">{t.project_name}</h3>
                {t.partnerProfile && (
                  <p className="text-[10px] text-muted-foreground mt-1">With @{t.partnerProfile.username}</p>
                )}
                <Link href={`/dashboard/sandbox/${t.id}`} className="mt-3 block text-[10px] font-black text-blue-600 dark:text-blue-400 hover:text-blue-300 flex items-center gap-0.5">
                  View Retro Logs
                  <ChevronRight className="h-3 w-3" />
                </Link>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />

            <div className="flex justify-between items-center pb-2 border-b border-border/60">
              <h3 className="text-base font-extrabold text-foreground flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Initialize Sandbox Sprint
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleStartTrial} className="space-y-4 font-sans text-xs">
              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-[11px] text-red-400 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Partner Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">
                  Select Partner
                </label>
                {connectionsList.length > 0 ? (
                  <select
                    value={selectedPartnerId}
                    onChange={(e) => setSelectedPartnerId(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-foreground outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 cursor-pointer"
                  >
                    <option value="" className="bg-card">-- Select a Connection --</option>
                    {connectionsList.map((c) => (
                      <option key={c.id} value={c.id} className="bg-card">
                        {c.full_name} (@{c.username}) — {c.role}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-muted/30 border border-border rounded-xl text-muted-foreground">
                    You don&apos;t have any active professional connections. Connect with founders first to unlock sandbox trials!
                  </div>
                )}
              </div>

              {/* Project Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">
                  Trial Project Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. SyncHub Auth Layer or Landing Page Validation"
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-foreground outline-none focus:border-blue-500"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">
                  Project Scope
                </label>
                <textarea
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe the micro-project goals, expectations, and tech stack boundaries."
                  rows={2}
                  className="w-full rounded-xl border border-border bg-background/50 px-3.5 py-2.5 text-foreground outline-none focus:border-blue-500"
                />
              </div>

              {/* Sprint Template */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider block">
                  Sprint Milestone Template
                </label>
                <div className="grid gap-2">
                  {SPRINT_TEMPLATES.map((tmpl) => (
                    <label
                      key={tmpl.id}
                      className={`flex flex-col p-3 rounded-xl border transition-all cursor-pointer text-left ${
                        selectedTemplateId === tmpl.id
                          ? "border-blue-500/80 bg-blue-500/5 text-foreground"
                          : "border-border/60 bg-background/40 text-muted-foreground hover:border-border"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="template"
                          value={tmpl.id}
                          checked={selectedTemplateId === tmpl.id}
                          onChange={() => setSelectedTemplateId(tmpl.id)}
                          className="text-blue-500"
                        />
                        <span className="font-bold text-xs text-foreground">{tmpl.name}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 ml-5">
                        {tmpl.description}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={loading || connectionsList.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/10 cursor-pointer"
                >
                  {loading ? (selectedTemplateId === "ai_custom" ? "🔮 AI is compiling custom roadmap..." : "Initializing Sandbox...") : "Activate Trial Sandbox"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
