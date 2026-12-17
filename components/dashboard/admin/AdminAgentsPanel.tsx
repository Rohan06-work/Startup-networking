"use client";

import React, { useState, useTransition, useMemo, useRef, useEffect } from "react";
import { Sparkles, Terminal, Search, Cpu, Database, ShieldAlert, Wifi, MessageSquare, Play, HelpCircle, AlertTriangle, Check, RefreshCw } from "lucide-react";
import { runAdminAutomationAgent, queryAdminDataAgent } from "@/lib/actions/adminMonitor.actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ChartDataPoint {
  label: string;
  value: number;
}

interface AgentReport {
  agentName: string;
  reportMarkdown: string;
  durationMs: number;
}

const AGENTS_LIST = [
  {
    id: "poseidon_db",
    name: "Poseidon Database Sentinel",
    description: "Audits PostgreSQL table sizing, RLS row-level policies leakage, and index status.",
    role: "@database-reviewer",
    icon: Database,
    color: "text-blue-600 dark:text-blue-400 border-blue-500/20 bg-blue-500/5",
    steps: [
      "Spawning database reviewer sub-agent thread...",
      "Querying pg_catalog index status...",
      "Validating profile row-level security (RLS) policies...",
      "Asserting cross-tenant isolation boundaries...",
      "Generating final DB health index report..."
    ]
  },
  {
    id: "aegis_security",
    name: "Aegis Security Scanner",
    description: "Audits moderator queues, flags suspicious logins, and verifies Stripe signature handshakes.",
    role: "@security-reviewer",
    icon: ShieldAlert,
    color: "text-red-400 border-red-500/20 bg-red-500/5",
    steps: [
      "Starting security threat assessment loop...",
      "Auditing active moderation ticket counts...",
      "Scanning profiles for blank bios and spam patterns...",
      "Testing Stripe webhook signing certificates...",
      "Compiling Aegis security vulnerability report..."
    ]
  },
  {
    id: "prometheus_telemetry",
    name: "Prometheus Telemetry Sentinel",
    description: "Monitors Redis volatile cache allocations, system queues, and latency peaks.",
    role: "@loop-operator",
    icon: Wifi,
    color: "text-amber-600 dark:text-amber-400 border-amber-500/20 bg-amber-500/5",
    steps: [
      "Spawning Prometheus log watcher daemon...",
      "Measuring PostgreSQL read/write latency envelopes...",
      "Auditing Redis cache hit ratios and memory spikes...",
      "Inspecting autopilot background worker task depths...",
      "Compiling Prometheus telemetric diagnostic report..."
    ]
  },
  {
    id: "hermes_newsletter",
    name: "Hermes Newsletter Publisher",
    description: "Auto-compiles newly launched startups and hiring roles into a dynamic digest.",
    role: "@chief-of-staff",
    icon: MessageSquare,
    color: "text-purple-400 border-purple-500/20 bg-purple-500/5",
    steps: [
      "Initializing Hermes communication agent...",
      "Fetching startups launched in the last 7 days...",
      "Filtering active open recruiter roles...",
      "Synthesizing markdown email newsletter draft...",
      "Finalizing publication newsletter payload..."
    ]
  }
];

export function AdminAgentsPanel() {
  // Query state
  const [query, setQuery] = useState("");
  const [queryAnswer, setQueryAnswer] = useState<string | null>(null);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [chartType, setChartType] = useState<"bar" | "line" | "pie" | "none">("none");
  const [queryError, setQueryError] = useState<string | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);

  // Agent console state
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [agentReport, setAgentReport] = useState<AgentReport | null>(null);
  const [agentRunning, setAgentRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const consoleEndRef = useRef<HTMLDivElement | null>(null);
  const logIntervalRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (logIntervalRef.current) clearInterval(logIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [consoleLogs]);

  // Run Query
  const handleQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setQueryLoading(true);
    setQueryError(null);
    setQueryAnswer(null);
    setChartData([]);
    setChartType("none");

    try {
      const res = await queryAdminDataAgent(query);
      if (res.error) {
        setQueryError(res.error);
      } else if (res.data) {
        setQueryAnswer(res.data.answer);
        setChartData(res.data.chartData || []);
        setChartType(res.data.chartType || "none");
      }
    } catch (err: any) {
      setQueryError(err.message || "Failed to query admin agent");
    } finally {
      setQueryLoading(false);
    }
  };

  // Run Agent
  const deployAgent = (agent: typeof AGENTS_LIST[number]) => {
    if (agentRunning) return;

    if (logIntervalRef.current) clearInterval(logIntervalRef.current);

    setActiveAgentId(agent.id);
    setAgentReport(null);
    setAgentRunning(true);
    setProgress(5);
    setConsoleLogs([
      `$ startupsync-agent --target=${agent.id} --spawn`,
      `⏳ Initializing virtual runtime for ${agent.role}...`
    ]);

    // Perform database server call in background
    runAdminAutomationAgent(agent.id).then((res) => {
      let stepIndex = 0;
      logIntervalRef.current = setInterval(() => {
        if (stepIndex < agent.steps.length) {
          setConsoleLogs((prev) => [...prev, `⚙️ ${agent.steps[stepIndex]}`]);
          setProgress((prev) => Math.min(95, prev + 18));
          stepIndex++;
        } else {
          clearInterval(logIntervalRef.current);
          logIntervalRef.current = null;

          if (res.error) {
            setConsoleLogs((prev) => [
              ...prev,
              `❌ Agent execution failure: ${res.error}`,
              "$"
            ]);
            setProgress(100);
            setAgentRunning(false);
          } else if (res.data) {
            setConsoleLogs((prev) => [
              ...prev,
              `✅ Agent ${res.data?.agentName} finished auditing in ${res.data?.durationMs}ms`,
              `🎉 report compiled to dashboard-hud-ref.md`,
              "$"
            ]);
            setProgress(100);
            setAgentRunning(false);
            setAgentReport(res.data);
          }
        }
      }, 500);
    }).catch((err) => {
      setConsoleLogs((prev) => [...prev, `❌ Fatal crash: ${err.message || err}`]);
      setProgress(100);
      setAgentRunning(false);
    });
  };

  // Custom Chart calculations
  const maxChartValue = useMemo(() => {
    if (chartData.length === 0) return 10;
    const maxVal = Math.max(...chartData.map((d) => d.value));
    return maxVal === 0 ? 10 : maxVal;
  }, [chartData]);

  // SVG Line Chart coordinates builder
  const lineChartPath = useMemo(() => {
    if (chartData.length === 0 || chartType !== "line") return "";
    const w = 400;
    const h = 100;
    const points = chartData.map((d, i) => {
      const x = (i / (chartData.length - 1)) * w;
      const y = h - (d.value / maxChartValue) * (h - 20) - 10;
      return { x, y };
    });
    return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  }, [chartData, chartType, maxChartValue]);

  // Pie chart calculation
  const totalPieValue = useMemo(() => {
    return chartData.reduce((sum, d) => sum + d.value, 0);
  }, [chartData]);

  const pieSegments = useMemo(() => {
    if (totalPieValue === 0) return [];
    let accumulatedPercent = 0;
    const colors = [
      "stroke-blue-500", "stroke-emerald-500", "stroke-indigo-400", "stroke-purple-500", "stroke-teal-500"
    ];
    return chartData.map((d, i) => {
      const percentage = d.value / totalPieValue;
      const dashArray = `${percentage * 220} 220`;
      const strokeOffset = 220 - (accumulatedPercent * 220) + 55; // Offset to start at top
      accumulatedPercent += percentage;
      return {
        ...d,
        percentage,
        dashArray,
        strokeOffset,
        color: colors[i % colors.length]
      };
    });
  }, [chartData, totalPieValue]);

  return (
    <div className="space-y-8 text-left">
      <header className="mb-4">
        <h3 className="text-xl font-extrabold text-foreground flex items-center gap-2">
          <Cpu className="h-5 w-5 text-brand-400" />
          AI Automation Agents Console
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Ask questions to draw stats dynamically, or trigger autonomous agents to run index, security, and digest reviews.
        </p>
      </header>

      {/* 1. NL Query Center / Data Drawer */}
      <Card variant="glass" className="p-6">
        <CardHeader className="p-0 mb-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Database Analyst Agent</span>
          <CardTitle className="mt-1 text-base font-extrabold flex items-center gap-2 text-foreground">
            <Search className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
            Natural Language Data Drawer
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground font-semibold mt-1">
            Query signup rates, tier splits, or activity events. The agent compiles reports and generates SVG charts.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 space-y-6">
          <form onSubmit={handleQuerySubmit} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. 'Show signups growth trend' or 'What is the role distribution of users?'"
              className="flex-1 rounded-xl border border-border bg-background/50 px-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <Button
              type="submit"
              variant="gradient"
              disabled={queryLoading || !query.trim()}
              className="h-10 text-xs font-bold px-5"
            >
              {queryLoading ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 mr-1" /> Ask Agent
                </>
              )}
            </Button>
          </form>

          {queryError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{queryError}</span>
            </div>
          )}

          {/* Results Box */}
          {(queryAnswer || chartType !== "none") && (
            <div className="grid gap-6 md:grid-cols-[1.3fr_0.7fr] pt-4 border-t border-border/40 animate-rise-in">
              {/* Text answer */}
              <div className="rounded-xl border border-border/40 bg-background/40 p-4 space-y-3.5 overflow-y-auto max-h-[300px]">
                <div className="prose prose-sm dark:prose-invert max-w-none text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {queryAnswer}
                </div>
              </div>

              {/* Dynamically drawn SVG Chart */}
              <div className="rounded-xl border border-border/40 bg-card p-4 flex flex-col justify-between items-center text-center">
                <span className="text-[10px] uppercase font-black tracking-wider text-muted-foreground mb-3">Generated Visualization</span>
                
                {chartType === "line" && chartData.length > 0 && (
                  <div className="w-full flex flex-col items-center">
                    <svg viewBox="0 0 400 100" className="w-full h-24 overflow-visible">
                      <path d={lineChartPath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                      {chartData.map((d, i) => {
                        const x = (i / (chartData.length - 1)) * 400;
                        const y = 100 - (d.value / maxChartValue) * 80 - 10;
                        return <circle key={i} cx={x} cy={y} r="3" fill="#3b82f6" />;
                      })}
                    </svg>
                    <div className="flex justify-between w-full text-[8px] text-muted-foreground mt-2 font-bold uppercase">
                      <span>{chartData[0]?.label}</span>
                      <span>{chartData[chartData.length - 1]?.label}</span>
                    </div>
                  </div>
                )}

                {chartType === "bar" && chartData.length > 0 && (
                  <div className="w-full space-y-2">
                    {chartData.map((d, idx) => {
                      const percentage = (d.value / maxChartValue) * 100;
                      return (
                        <div key={idx} className="space-y-1 text-left">
                          <div className="flex justify-between text-[9px] font-bold text-foreground">
                            <span>{d.label}</span>
                            <span>{d.value}</span>
                          </div>
                          <Progress value={percentage} variant="gradient" size="sm" />
                        </div>
                      );
                    })}
                  </div>
                )}

                {chartType === "pie" && chartData.length > 0 && (
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative h-24 w-24">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
                        {pieSegments.map((seg, idx) => (
                          <circle
                            key={idx}
                            cx="50"
                            cy="50"
                            r="35"
                            fill="none"
                            className={seg.color}
                            strokeWidth="10"
                            strokeDasharray="219.9"
                            strokeDashoffset={seg.strokeOffset}
                            strokeLinecap="round"
                          />
                        ))}
                      </svg>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      {pieSegments.map((seg, idx) => (
                        <span key={idx} className="text-[8px] font-bold px-1.5 py-0.5 rounded border border-border bg-background/50 flex items-center gap-1">
                          <span className={`h-1.5 w-1.5 rounded-full ${seg.color.replace("stroke-", "bg-")}`} />
                          {seg.label}: {seg.value}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {chartType === "none" && (
                  <div className="h-24 flex items-center justify-center text-xs text-muted-foreground italic font-semibold">
                    No visual representation generated for this answer.
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Automation Agents List & Console */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Agent Cards */}
        <div className="lg:col-span-1 space-y-3">
          <div className="mb-2">
            <h4 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-brand-400" />
              Agent Roster
            </h4>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
              Launch Tier-1 & Tier-2 autonomous reviewer processes.
            </p>
          </div>

          {AGENTS_LIST.map((agent) => {
            const AgentIcon = agent.icon;
            const isSelected = activeAgentId === agent.id;
            return (
              <div
                key={agent.id}
                className={`rounded-2xl border p-4 backdrop-blur space-y-3 transition-all duration-300 ${
                  isSelected
                    ? "border-brand-500/40 bg-brand-500/[0.03] shadow-md"
                    : "border-border/60 bg-card/85 hover:border-border hover:bg-card/90"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className={`p-2 rounded-xl bg-background border border-border/50 shrink-0 ${agent.color.split(" ")[0]}`}>
                    <AgentIcon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-foreground leading-normal">{agent.name}</h4>
                    <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground font-mono">{agent.role}</span>
                    <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">{agent.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => deployAgent(agent)}
                  disabled={agentRunning}
                  className={`w-full rounded-xl border py-2.5 text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${agent.color}`}
                >
                  <Play className="h-3 w-3 fill-current" />
                  Deploy {agent.role.replace("@", "")}
                </button>
              </div>
            );
          })}
        </div>

        {/* Live Terminal & Report */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Terminal Console */}
          <div className="rounded-2xl border border-border/80 bg-card/85 p-5 backdrop-blur flex flex-col justify-between h-[250px]">
            <div className="flex items-center justify-between border-b border-border/80 pb-3 mb-3">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-4 w-4 text-brand-400" />
                <h4 className="text-[10px] font-bold text-foreground uppercase tracking-wider">
                  Autonomous Agent Log Output
                </h4>
              </div>
              {agentRunning && (
                <span className="rounded-full bg-brand-500/10 border border-brand-500/20 px-2 py-0.5 text-[8px] font-black text-brand-400 uppercase tracking-widest animate-pulse">
                  Executing Job
                </span>
              )}
            </div>

            {/* Console */}
            <div className="flex-1 bg-black/95 rounded-xl border border-border/40 p-4 font-mono text-[10px] text-emerald-600 dark:text-emerald-400 overflow-y-auto custom-scrollbar space-y-1.5">
              {consoleLogs.map((log, idx) => (
                <div key={idx} className={`leading-relaxed whitespace-pre-wrap ${
                  log.startsWith("❌") ? "text-red-400" :
                  log.startsWith("⚙️") ? "text-blue-600 dark:text-blue-400 font-bold" :
                  log.startsWith("$") ? "text-brand-300 font-bold" :
                  log.startsWith("✅") ? "text-emerald-300 font-bold" : "text-emerald-600 dark:text-emerald-400/90"
                }`}>
                  {log.startsWith("$") ? "" : "  "}{log}
                </div>
              ))}
              {consoleLogs.length === 0 && (
                <div className="text-zinc-600 italic h-full flex flex-col items-center justify-center font-sans space-y-1">
                  <Terminal className="h-6 w-6 opacity-30" />
                  <p className="text-[10px]">Ready for agent deployment. Select an agent to monitor logs.</p>
                </div>
              )}
              <div ref={consoleEndRef} />
            </div>

            {/* Progress bar */}
            {agentRunning && (
              <div className="mt-3 space-y-1 font-sans">
                <div className="w-full bg-border/45 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Compiled Agent Report */}
          {agentReport && (
            <div className="rounded-2xl border border-border/80 bg-card/85 p-5 backdrop-blur space-y-4 animate-rise-in">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <h4 className="text-xs font-black uppercase text-foreground flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Compiled Audit Report: {agentReport.agentName}
                </h4>
                <Badge variant="outline" className="text-[9px] font-black uppercase">
                  Duration: {agentReport.durationMs}ms
                </Badge>
              </div>

              {/* Display markdown report */}
              <div className="prose prose-sm dark:prose-invert max-w-none text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap bg-background/50 border border-border/40 p-4 rounded-xl max-h-[300px] overflow-y-auto">
                {agentReport.reportMarkdown}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
