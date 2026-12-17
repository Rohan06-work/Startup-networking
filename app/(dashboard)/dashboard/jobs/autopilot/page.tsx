"use client";

import React, { useState, useEffect } from "react";
import { 
  getAutopilotPreferences, 
  saveAutopilotPreferences, 
  getAutopilotLogs, 
  getAutopilotLogById,
  triggerAutopilotWorkerSimulation,
  triggerConnectionScoutSimulation
} from "@/lib/actions/autopilot.actions";
import { 
  Cpu, 
  Play, 
  Settings, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Mail, 
  Terminal, 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Sparkles,
  Zap,
  UserPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AiConnectionBanner } from "@/components/shared/AiConnectionBanner";

export default function AutopilotDashboard() {
  const [preferences, setPreferences] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [runningSim, setRunningSim] = useState(false);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [simulationMode, setSimulationMode] = useState<"job" | "connection">("job");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Load preferences and logs on mount
  useEffect(() => {
    async function initData() {
      const prefRes = await getAutopilotPreferences();
      const logsRes = await getAutopilotLogs();
      if (prefRes.data) setPreferences(prefRes.data);
      if (logsRes.data) setLogs(logsRes.data);
      setLoading(false);
    }
    initData();
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const formData = new FormData(e.currentTarget);
    const res = await saveAutopilotPreferences(formData);
    setSaving(false);

    if (res.error) {
      setMessage({ type: "error", text: res.error });
    } else {
      setPreferences(res.data);
      setMessage({ type: "success", text: "Preferences saved successfully!" });
      // Refresh logs
      const logsRes = await getAutopilotLogs();
      if (logsRes.data) setLogs(logsRes.data);
    }
  };

  const handleSimulate = async () => {
    if (!preferences?.is_enabled) {
      setMessage({ type: "error", text: "Please enable the AI Autopilot toggle first to run simulations." });
      return;
    }
    setRunningSim(true);
    setMessage(null);

    if (simulationMode === "job") {
      setSimLogs([
        "🔄 Initializing HireFT serverless autopilot cycle...",
        "⚙️ Fetching candidate profile and custom filter sets...",
        "🔍 Scanning StartupSync database for matches...",
      ]);

      const res = await triggerAutopilotWorkerSimulation();
      
      if (res.error || !res.success || !res.logId) {
        setRunningSim(false);
        const errText = res.error || res.message || "Simulation failed to start.";
        setSimLogs((prev) => [...prev, `❌ Error: ${errText}`]);
        setMessage({ type: "error", text: errText });
        return;
      }

      const logId = res.logId;
      
      const intervalId = setInterval(async () => {
        const pollRes = await getAutopilotLogById(logId);
        if (pollRes.error || !pollRes.data) {
          clearInterval(intervalId);
          setRunningSim(false);
          const pollErr = pollRes.error || "Failed to fetch background progress.";
          setSimLogs((prev) => [...prev, `❌ Error: ${pollErr}`]);
          setMessage({ type: "error", text: pollErr });
          return;
        }

        const logData = pollRes.data;
        if (logData.logs) {
          setSimLogs(logData.logs);
        }

        if (logData.status !== "tailoring") {
          clearInterval(intervalId);
          setRunningSim(false);
          if (logData.status === "failed") {
            setMessage({ type: "error", text: "Autopilot simulation run failed." });
          } else {
            setMessage({ type: "success", text: `Autopilot simulation completed successfully! Swiped match: "${logData.job?.title}"` });
          }
          const logsRes = await getAutopilotLogs();
          if (logsRes.data) setLogs(logsRes.data);
        }
      }, 1000);
    } else {
      setSimLogs([
        "🔄 Initializing StartupSync serverless network scout cycle...",
        "⚙️ Fetching networking criteria and profile preferences...",
        "🔍 Scanning ecosystem network map for active builders...",
      ]);

      const res = await triggerConnectionScoutSimulation();

      if (res.error || !res.success || !res.logId) {
        setRunningSim(false);
        const errText = res.error || res.message || "Simulation failed to start.";
        setSimLogs((prev) => [...prev, `❌ Error: ${errText}`]);
        setMessage({ type: "error", text: errText });
        return;
      }

      const logId = res.logId;

      const intervalId = setInterval(async () => {
        const pollRes = await getAutopilotLogById(logId);
        if (pollRes.error || !pollRes.data) {
          clearInterval(intervalId);
          setRunningSim(false);
          const pollErr = pollRes.error || "Failed to fetch background progress.";
          setSimLogs((prev) => [...prev, `❌ Error: ${pollErr}`]);
          setMessage({ type: "error", text: pollErr });
          return;
        }

        const logData = pollRes.data;
        if (logData.logs) {
          setSimLogs(logData.logs);
        }

        if (logData.status !== "tailoring") {
          clearInterval(intervalId);
          setRunningSim(false);
          if (logData.status === "failed") {
            setMessage({ type: "error", text: "Connection scout simulation run failed." });
          } else {
            setMessage({ type: "success", text: `Connection scout completed successfully! Invited match: "${logData.outreach_sent_to}"` });
          }
          const logsRes = await getAutopilotLogs();
          if (logsRes.data) setLogs(logsRes.data);
        }
      }, 1000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 animate-fade-in text-foreground">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-border/40 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            HireFT Autopilot
            <span className="flex items-center gap-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs px-2.5 py-1 rounded-full font-bold shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse">
              <Cpu className="h-3 w-3" /> Autopilot Active
            </span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Serverless autopilot AI job hunter. Configure once; interview requests land straight in your inbox.
          </p>
        </div>
      </div>

      {/* AI Connection Alert */}
      <AiConnectionBanner />

      {message && (
        <div className={`p-4 rounded-xl mb-6 flex items-center gap-3 border ${
          message.type === "success" 
            ? "bg-green-500/10 border-green-500/20 text-green-400" 
            : "bg-red-500/10 border-red-500/20 text-red-400"
        }`}>
          {message.type === "success" ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <p className="text-sm font-medium">{message.text}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Preferences Configuration */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-[2rem] glass-panel border border-border/40 bg-card/30 backdrop-blur-md">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-brand-400" />
              Autopilot Parameters
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Enabled toggle */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-border/20">
                <div>
                  <label className="font-bold text-sm">Autopilot Pilot State</label>
                  <p className="text-xs text-muted-foreground">Keep AI continuously searching in the background</p>
                </div>
                <input 
                  type="checkbox" 
                  name="is_enabled" 
                  value="true"
                  defaultChecked={preferences?.is_enabled}
                  className="w-10 h-6 bg-gray-200 rounded-full appearance-none checked:bg-brand-500 relative transition-all duration-300 cursor-pointer before:content-[''] before:absolute before:w-4 before:h-4 before:rounded-full before:bg-white before:top-1 before:left-1 checked:before:left-5 before:transition-all"
                />
              </div>

              {/* Target Job Titles */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Target Job Titles (Comma-separated)</label>
                <Input 
                  name="job_titles" 
                  placeholder="e.g. Software Engineer, Tech Lead, AI Engineer"
                  defaultValue={preferences?.job_titles?.join(", ")}
                  className="rounded-xl glass-panel border-border/40"
                />
              </div>

              {/* Target Locations */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Target Locations (Comma-separated)</label>
                <Input 
                  name="target_locations" 
                  placeholder="e.g. San Francisco, New York, London"
                  defaultValue={preferences?.target_locations?.join(", ")}
                  className="rounded-xl glass-panel border-border/40"
                />
              </div>

              {/* Remote only & Outreach toggle */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Remote Preference</label>
                  <select 
                    name="is_remote_only" 
                    defaultValue={preferences?.is_remote_only ? "true" : "false"}
                    className="w-full h-11 px-3 rounded-xl border border-border/40 bg-background/50 text-foreground"
                  >
                    <option value="true">Remote Only</option>
                    <option value="false">Any Location</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase">AI Outreach Tone</label>
                  <select 
                    name="outreach_tone" 
                    defaultValue={preferences?.outreach_tone || "professional"}
                    className="w-full h-11 px-3 rounded-xl border border-border/40 bg-background/50 text-foreground"
                  >
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="bold">Bold</option>
                    <option value="analytical">Analytical</option>
                  </select>
                </div>
              </div>

              {/* Min Salary */}
              <div className="space-y-2">
                <label className="text-sm font-semibold">Minimum Base Salary (USD / Year)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input 
                    type="number"
                    name="salary_min" 
                    placeholder="e.g. 120000"
                    defaultValue={preferences?.salary_min || 0}
                    className="pl-9 rounded-xl glass-panel border-border/40"
                  />
                </div>
              </div>

              {/* Resume URL */}
              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-brand-400" /> Primary Resume URL
                </label>
                <Input 
                  name="resume_url" 
                  placeholder="https://example.com/my-resume.pdf"
                  defaultValue={preferences?.resume_url || ""}
                  className="rounded-xl glass-panel border-border/40"
                />
              </div>

              {/* Submit preferences */}
              <Button type="submit" disabled={saving} className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 mt-2">
                {saving ? "Saving Preferences..." : "Save Preferences"}
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Live Simulator and logs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Simulation panel */}
          <div className="p-6 rounded-[2rem] glass-panel border border-border/40 bg-card/30 backdrop-blur-md">
            <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
              <div className="space-y-1 text-left">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-indigo-400" />
                  Live Autopilot simulation
                </h2>
                {/* Select dropdown mode */}
                <div className="flex items-center gap-2 mt-1 bg-white/5 border border-border/20 rounded-lg px-2.5 py-1">
                  <span className="text-[10px] font-black uppercase text-muted-foreground">Mode:</span>
                  <select 
                    value={simulationMode}
                    onChange={(e) => setSimulationMode(e.target.value as any)}
                    className="bg-transparent border-none text-xs font-bold text-indigo-400 outline-none cursor-pointer"
                  >
                    <option value="job">AI Job Hunter</option>
                    <option value="connection">AI Connection Scout</option>
                  </select>
                </div>
              </div>
              <Button 
                onClick={handleSimulate} 
                disabled={runningSim || !preferences?.is_enabled}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold flex items-center gap-2 shadow-sm"
              >
                <Play className="h-4 w-4" /> {runningSim ? "Running..." : "Trigger AI Application Loop"}
              </Button>
            </div>

            {/* Sim Logs Display */}
            <div className="p-4 rounded-xl bg-muted/60 dark:bg-black/60 border border-border font-mono text-xs text-emerald-700 dark:text-emerald-400 min-h-[160px] max-h-[220px] overflow-y-auto space-y-1.5 shadow-inner">
              {simLogs.length === 0 ? (
                <div className="text-muted-foreground text-center pt-10 font-sans">
                  <Zap className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-55 animate-pulse" />
                  Ready. Click trigger to execute a manual autopilot matching round.
                </div>
              ) : (
                simLogs.map((log, index) => <div key={index}>{log}</div>)
              )}
            </div>
          </div>

          {/* Autopilot Tracking log items */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-400" />
              Automated Applications Track ({logs.length})
            </h2>

            {logs.length > 0 ? (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {logs.map((item) => {
                  const isConnectionScout = !item.job;
                  return (
                    <div key={item.id} className="p-6 rounded-2xl glass-card border border-border/40 hover:border-brand-500/30 transition-all space-y-4 text-left">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 bg-brand-500/10 border border-brand-500/20 rounded-xl flex items-center justify-center">
                            {isConnectionScout ? (
                              <UserPlus className="h-5 w-5 text-indigo-400" />
                            ) : (
                              <Briefcase className="h-5 w-5 text-brand-400" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-foreground">
                              {isConnectionScout ? "AI Network Connection Pitch" : (item.job?.title || "AI Software Engineer")}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {isConnectionScout ? `Invited: ${item.outreach_sent_to || "Builder"}` : (item.job?.startup?.name || "StartupSync AI")}
                            </p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-bold rounded-full">
                          {item.status}
                        </span>
                      </div>

                      {/* Resume Tailored Bullet (only for Job hunting) */}
                      {!isConnectionScout && (
                        <div className="p-4 rounded-xl bg-white/5 border border-border/20">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            Dynamically Tailored Resume bullet point
                          </h4>
                          <p className="text-sm text-foreground/90 italic">
                            {item.outreach_email ? "• Emphasized specialized experience matching the role stack." : "• Tailoring matching keywords..."}
                          </p>
                        </div>
                      )}

                      {/* Email Outreach */}
                      {item.outreach_email && (
                        <div className="p-4 rounded-xl bg-white/5 border border-border/20">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-indigo-400" />
                            {isConnectionScout ? "Generated Collaborator Pitch Icebreaker" : `Generated Outreach Referral Email (Tone: ${preferences?.outreach_tone || "professional"})`}
                          </h4>
                          <pre className="text-xs text-foreground/90 font-sans whitespace-pre-wrap leading-relaxed">
                            {item.outreach_email}
                          </pre>
                          <div className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground">
                            <MapPin className="h-3 w-3" /> Dispatched to: <span className="text-foreground/90 font-medium">{item.outreach_sent_to}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center glass-panel rounded-[2rem] border border-border/40 bg-card/30 backdrop-blur-md">
                <Briefcase className="h-10 w-10 text-muted-foreground/60 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-foreground mb-1">No Autopilot Applications Yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  Enable the Autopilot State, configure your target roles, and run a simulation cycle above!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
