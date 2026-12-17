"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  FileText, Sparkles, ShieldCheck, ArrowLeft, Printer, Copy, Check,
  TrendingUp, AlertTriangle, Target, CheckCircle2, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  generateInvestorDealMemo,
  type DealMemoInput,
  type DealMemoResult,
} from "@/lib/actions/deal-memo.actions";
import { cn } from "@/lib/utils/helpers";

const SAMPLE_DATA: DealMemoInput = {
  companyName: "PulseVector",
  tagline: "Ultra-low latency vector database for real-time agent memory",
  stage: "Seed",
  targetRaise: "$1,500,000 SAFE at $12M Valuation Cap",
  pitchSummary: "PulseVector is an in-memory vector indexing layer built for multi-agent autonomous systems. Traditional vector search has 80ms p99 latency; PulseVector delivers sub-3ms searches with continuous online quantization, enabling real-time LLM agent tool loops.",
  tractionMetrics: "$22,000 MRR (35% MoM growth), 380 active production deployments, 1.2M query spikes handled daily.",
  keyMoat: "Proprietary memory SIMD-accelerated quantization engine and developer CLI integrations with 85% developer stickiness.",
};

export default function DealMemoPage() {
  const [formData, setFormData] = useState<DealMemoInput>({
    companyName: "",
    tagline: "",
    stage: "Seed",
    targetRaise: "$1,000,000 SAFE",
    pitchSummary: "",
    tractionMetrics: "",
    keyMoat: "",
  });

  const [memo, setMemo] = useState<DealMemoResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePreFill = () => {
    setFormData(SAMPLE_DATA);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim() || !formData.pitchSummary.trim()) {
      setError("Please fill in company name and pitch summary.");
      return;
    }

    setError(null);
    startTransition(async () => {
      const res = await generateInvestorDealMemo(formData);
      if (res.error || !res.data) {
        setError(res.error || "Failed to generate deal memo.");
      } else {
        setMemo(res.data);
      }
    });
  };

  const handleCopy = () => {
    if (!memo) return;
    const text = `# Investment Committee Deal Memo: ${memo.companyName}
**Tagline**: ${memo.tagline}
**Stage**: ${memo.stage} | **Target Raise**: ${memo.targetRaise}
**Investability Score**: ${memo.investabilityScore}/100 (${memo.investmentCommitteeVerdict})

## Executive Summary
${memo.executiveSummary}

## Market Opportunity
- TAM: ${memo.tamSamSom.tam}
- SAM: ${memo.tamSamSom.sam}
- SOM: ${memo.tamSamSom.som}

## Traction & Validation
Verdict: ${memo.tractionAudit.verdict}
${memo.tractionAudit.highlights.map((h) => `- ${h}`).join("\n")}

## Competitive Moat (Score: ${memo.competitiveMoatScore}/10)
${memo.moatAnalysis}

## Key Risks & Mitigations
${memo.keyRisksAndMitigations.map((r) => `- **Risk**: ${r.risk}\n  - **Mitigation**: ${r.mitigation}`).join("\n")}

## Ideal Investor Fit
${memo.idealInvestorTypes.map((t) => `- ${t}`).join("\n")}
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-rise-in">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <Link href="/dashboard/pitch-validator">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Pitch AI</span>
          </Button>
        </Link>
      </div>

      <div className="mb-10 p-8 rounded-3xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-transparent border border-blue-500/20 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
          <Sparkles className="h-4 w-4" />
          <span>Venture Intelligence Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
          AI Investor Deal Memo Generator
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed font-medium">
          Generate an institutional-grade 1-page Investment Committee Deal Memo. Scrutinizes your TAM, traction defensibility, unit economics, and syndicate fit.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Form Inputs */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-card border border-border shadow-md space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-500" />
              <span>Startup Parameters</span>
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePreFill}
              className="text-xs font-bold h-8 rounded-xl"
            >
              Load Example
            </Button>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Company Name
              </label>
              <Input
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="e.g. PulseVector"
                className="h-10 rounded-xl bg-background text-sm"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                One-Line Tagline
              </label>
              <Input
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder="e.g. Ultra-low latency vector database for AI agents"
                className="h-10 rounded-xl bg-background text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Current Stage
                </label>
                <select
                  value={formData.stage}
                  onChange={(e) => setFormData({ ...formData, stage: e.target.value as any })}
                  className="w-full h-10 px-3 rounded-xl bg-background border border-border text-xs font-semibold focus:outline-none"
                >
                  <option value="Idea">Idea</option>
                  <option value="Pre-Seed">Pre-Seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A">Series A</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Target Round
                </label>
                <Input
                  value={formData.targetRaise}
                  onChange={(e) => setFormData({ ...formData, targetRaise: e.target.value })}
                  placeholder="$1M SAFE"
                  className="h-10 rounded-xl bg-background text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Executive Pitch Summary
              </label>
              <textarea
                value={formData.pitchSummary}
                onChange={(e) => setFormData({ ...formData, pitchSummary: e.target.value })}
                rows={4}
                placeholder="What pain point do you solve, what is your unfair advantage, and how do you make money?"
                className="w-full p-3 rounded-xl bg-background border border-border text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Traction & Metrics (Optional)
              </label>
              <Input
                value={formData.tractionMetrics}
                onChange={(e) => setFormData({ ...formData, tractionMetrics: e.target.value })}
                placeholder="e.g. $18k MRR, 400 active builders, 25% MoM"
                className="h-10 rounded-xl bg-background text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Defensible Moat (Optional)
              </label>
              <Input
                value={formData.keyMoat}
                onChange={(e) => setFormData({ ...formData, keyMoat: e.target.value })}
                placeholder="e.g. Proprietary model, data network effect, developer lock-in"
                className="h-10 rounded-xl bg-background text-xs"
              />
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isPending ? "Evaluating & Generating..." : "Generate Deal Memo"}</span>
            </Button>
          </form>
        </div>

        {/* Output Panel / Deal Memo Document */}
        <div className="lg:col-span-7">
          {!memo ? (
            <div className="p-16 text-center rounded-3xl border border-dashed border-border bg-card/40 backdrop-blur-sm">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-bold text-foreground text-base">No Deal Memo Generated Yet</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-6">
                Fill in your startup information on the left or click <strong>Load Example</strong> to preview an institutional investment committee memo.
              </p>
              <Button onClick={handlePreFill} variant="outline" size="sm" className="rounded-xl font-bold">
                Load Example Startup
              </Button>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-card border border-border shadow-xl space-y-6 print:border-none print:shadow-none">
              {/* Document Header Controls */}
              <div className="flex items-center justify-between pb-4 border-b border-border/80 print:hidden">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-xs font-black uppercase bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    Deal Memo Ready
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(memo.generatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopy}
                    className="h-8 px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? "Copied" : "Copy Markdown"}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handlePrint}
                    className="h-8 px-3 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print PDF</span>
                  </Button>
                </div>
              </div>

              {/* Memo Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black text-foreground">{memo.companyName}</h2>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">{memo.tagline}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs font-bold text-muted-foreground">
                    <span className="px-2 py-0.5 rounded-md bg-muted">{memo.stage}</span>
                    <span>•</span>
                    <span className="text-foreground">{memo.targetRaise}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-muted/40 border border-border/70 text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Investability Score
                  </span>
                  <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                    {memo.investabilityScore}
                    <span className="text-xs text-muted-foreground">/100</span>
                  </div>
                  <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                    {memo.investmentCommitteeVerdict}
                  </span>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Executive Summary
                </h4>
                <p className="text-xs text-foreground leading-relaxed bg-muted/30 p-4 rounded-2xl border border-border/60">
                  {memo.executiveSummary}
                </p>
              </div>

              {/* Market Opportunity */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Market Opportunity (TAM / SAM / SOM)
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-muted/40 border border-border text-center">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">TAM</span>
                    <span className="text-xs font-bold text-foreground mt-0.5 block">{memo.tamSamSom.tam}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/40 border border-border text-center">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">SAM</span>
                    <span className="text-xs font-bold text-foreground mt-0.5 block">{memo.tamSamSom.sam}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-muted/40 border border-border text-center">
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">SOM</span>
                    <span className="text-xs font-bold text-foreground mt-0.5 block">{memo.tamSamSom.som}</span>
                  </div>
                </div>
              </div>

              {/* Traction & Moat */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/30 border border-border/70 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Traction Audit</span>
                  </h4>
                  <p className="text-xs text-muted-foreground">{memo.tractionAudit.verdict}</p>
                  <ul className="space-y-1 text-xs text-muted-foreground pt-1">
                    {memo.tractionAudit.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-muted/30 border border-border/70 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                      Defensible Moat
                    </span>
                    <span className="text-xs font-black text-blue-600">{memo.competitiveMoatScore}/10</span>
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {memo.moatAnalysis}
                  </p>
                </div>
              </div>

              {/* Risks & Mitigations */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  <span>Key Investment Risks & Mitigations</span>
                </h4>
                <div className="space-y-2">
                  {memo.keyRisksAndMitigations.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-muted/30 border border-border text-xs space-y-1">
                      <div className="font-bold text-foreground">Risk: {item.risk}</div>
                      <div className="text-muted-foreground"><strong>Mitigation:</strong> {item.mitigation}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Syndicate & Investor Types */}
              <div className="space-y-2 pt-2 border-t border-border/70">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recommended Syndicate & Investor Fit
                </h4>
                <div className="flex flex-wrap gap-2">
                  {memo.idealInvestorTypes.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
