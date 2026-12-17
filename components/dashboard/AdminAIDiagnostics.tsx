"use client";

import { useState, useEffect, useTransition } from "react";
import { 
  X, Sparkles, Terminal, Copy, Check, Play, 
  HelpCircle, ShieldCheck, Database, Zap, RefreshCw 
} from "lucide-react";
import { diagnoseIssueWithAI, resolvePipelineIssue } from "@/lib/actions/adminMonitor.actions";

interface TelemetryIssue {
  id: string;
  type: "billing" | "autopilot" | "moderation" | "database" | "api" | "cache";
  title: string;
  source: string;
  errorMessage: string;
  status: "open" | "failed" | "pending" | "investigating" | "resolved";
  timestamp: string;
  severity: "low" | "medium" | "high" | "critical";
  metadata?: any;
}

interface AdminAIDiagnosticsProps {
  issue: TelemetryIssue;
  onClose: () => void;
  onResolved: (issueId: string) => void;
}

const THINKING_STAGES = [
  "Spawning isolated diagnostic agent...",
  "Querying database system schemas...",
  "Checking Postgres Row Level Security (RLS) policies...",
  "Auditing Stripe webhook payloads and transaction logs...",
  "Analyzing autopilot workflow stack traces...",
  "Invoking Gemini log reasoning heuristics...",
  "Compiling copyable remediation scripts..."
];

export function AdminAIDiagnostics({ issue, onClose, onResolved }: AdminAIDiagnosticsProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosed, setDiagnosed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [diagnosisData, setDiagnosisData] = useState<{
    diagnosis: string;
    remediationScript: string;
    actionText: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Auto start diagnosing when drawer opens
  useEffect(() => {
    runAIAnalysis();
  }, [issue.id]);

  const runAIAnalysis = () => {
    setDiagnosing(true);
    setDiagnosed(false);
    setStageIndex(0);
    setErrorMsg(null);

    // Animate stages before fetching
    const interval = setInterval(() => {
      setStageIndex((prev) => {
        if (prev < THINKING_STAGES.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 450);

    startTransition(async () => {
      try {
        const res = await diagnoseIssueWithAI(
          issue.id,
          issue.type,
          issue.errorMessage,
          issue.metadata
        );

        if (res.error) {
          setErrorMsg(res.error);
        } else if (res.data) {
          setDiagnosisData(res.data);
          setDiagnosed(true);
        }
      } catch (err: any) {
        setErrorMsg(err.message || "Troubleshooting failed.");
      } finally {
        clearInterval(interval);
        setDiagnosing(false);
      }
    });
  };

  const handleCopy = () => {
    if (!diagnosisData?.remediationScript) return;
    navigator.clipboard.writeText(diagnosisData.remediationScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResolve = () => {
    startTransition(async () => {
      const res = await resolvePipelineIssue(issue.id, issue.type);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        onResolved(issue.id);
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/60 backdrop-blur-sm cursor-pointer transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-xl bg-card border-l border-border/80 h-full flex flex-col justify-between shadow-2xl z-10 animate-slide-in">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-border/80 flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-400 animate-pulse" />
              <h2 className="text-sm font-bold text-foreground">AI Troubleshooting Console</h2>
            </div>
            <p className="text-xs text-muted-foreground">{issue.title}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg border border-border hover:bg-muted/40 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-left">
          
          {/* Issue Meta Box */}
          <div className="rounded-xl border border-border/70 bg-background/50 p-4 space-y-2">
            <div className="flex justify-between items-center text-[10px] text-muted-foreground">
              <span>Source: <strong className="text-foreground">{issue.source}</strong></span>
              <span>Severity: <strong className="text-red-400 capitalize">{issue.severity}</strong></span>
            </div>
            <p className="text-xs text-muted-foreground font-mono bg-background/80 rounded p-2 border border-border/40 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {issue.errorMessage}
            </p>
          </div>

          {/* AI Diagnosing State */}
          {diagnosing && (
            <div className="space-y-4 py-8 text-center">
              <div className="relative h-12 w-12 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-brand-500/20 border-t-brand-500 animate-spin"></div>
                <Sparkles className="h-5 w-5 text-brand-400 animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-foreground">Analyzing Log Telemetry...</p>
                <p className="text-[10px] text-muted-foreground animate-pulse">
                  {THINKING_STAGES[stageIndex]}
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-400 space-y-2">
              <p className="font-bold">Troubleshooting Error</p>
              <p>{errorMsg}</p>
              <button 
                onClick={runAIAnalysis}
                className="rounded border border-red-500/40 bg-red-500/5 px-2.5 py-1 text-[10px] hover:bg-red-500/20 transition-colors"
              >
                Retry Diagnosis
              </button>
            </div>
          )}

          {/* Diagnosis Report */}
          {diagnosed && diagnosisData && (
            <div className="space-y-6 animate-rise-in">
              
              {/* Markdown Diagnosis */}
              <div className="prose prose-invert max-w-none text-xs leading-relaxed space-y-4">
                <div className="border-b border-border/40 pb-2">
                  <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    AI Diagnosis Report
                  </h3>
                </div>
                {/* Simulated Markdown renderer - simple parsing */}
                <div className="space-y-4 text-muted-foreground whitespace-pre-wrap">
                  {diagnosisData.diagnosis}
                </div>
              </div>

              {/* Code/Remediation Panel */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase font-black tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-brand-400" />
                    Recommended Remediation Script
                  </p>
                  <button 
                    onClick={handleCopy}
                    className="p-2 rounded-lg border border-border bg-card hover:bg-muted/40 transition-colors cursor-pointer text-muted-foreground flex items-center gap-1 text-[9px] font-bold"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy Code
                      </>
                    )}
                  </button>
                </div>
                <div className="relative rounded-xl border border-border/80 bg-background/80 overflow-hidden">
                  <pre className="p-4 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 overflow-x-auto leading-relaxed custom-scrollbar max-h-48 whitespace-pre">
                    {diagnosisData.remediationScript}
                  </pre>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Drawer Footer */}
        <div className="p-6 border-t border-border/80 bg-card flex gap-3 justify-end">
          <button 
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4.5 py-2.5 text-xs font-black text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            Close Console
          </button>
          
          {diagnosed && diagnosisData && (
            <button 
              onClick={handleResolve}
              disabled={isPending}
              className="rounded-xl bg-brand-500 hover:bg-brand-600 px-5 py-2.5 text-xs font-black text-white cursor-pointer transition-all flex items-center gap-1.5 shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5 animate-pulse text-yellow-300" />
              {isPending ? "Executing..." : diagnosisData.actionText}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
