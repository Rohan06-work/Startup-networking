"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { 
  Play, Terminal, Settings, RefreshCw, Database, 
  Trash2, BarChart2, ShieldCheck, ChevronRight 
} from "lucide-react";
import { triggerSystemUtilityTask } from "@/lib/actions/adminMonitor.actions";

interface TaskItem {
  id: string;
  name: string;
  description: string;
  icon: any;
  btnText: string;
  color: string;
}

const UTILITY_TASKS: TaskItem[] = [
  {
    id: "db_optimize",
    name: "Vacuum & Optimize Database",
    description: "Scan PostgreSQL schemas, analyze query indexes, and run VACUUM commands to release space and rebuild stats.",
    icon: Database,
    btnText: "Run DB Optimizer",
    color: "text-emerald-600 dark:text-emerald-400 border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10"
  },
  {
    id: "stripe_sync",
    name: "Stripe Subscription Sync",
    description: "Force queries to Stripe API to reconcile any missing customer accounts, webhook drops, or subscription statuses.",
    icon: RefreshCw,
    btnText: "Sync Billing DB",
    color: "text-blue-600 dark:text-blue-400 border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10"
  },
  {
    id: "cache_purge",
    name: "Purge Volatile Redis Cache",
    description: "Invalidate redundant query keys, empty API rate-limit tables, and reclaim memory allocation headroom.",
    icon: Trash2,
    btnText: "Flush Redis Cache",
    color: "text-amber-600 dark:text-amber-400 border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10"
  },
  {
    id: "metric_compile",
    name: "Compile Platform Metrics",
    description: "Aggregate monthly signup analytics, compile MRR velocity logs, and re-score active growth metrics.",
    icon: BarChart2,
    btnText: "Recompile Stats",
    color: "text-purple-400 border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10"
  }
];

export function AdminTaskOrchestrator() {
  const [runningTaskId, setRunningTaskId] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [isPending, startTransition] = useTransition();
  const consoleEndRef = useRef<HTMLDivElement | null>(null);
  const intervalRef = useRef<any>(null);

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Auto scroll console logs
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  const executeTask = (taskId: string) => {
    if (runningTaskId) return; // Prevent concurrent tasks
    
    // Clear any previous interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setRunningTaskId(taskId);
    setLogs([`$ systemctl start startupsync-${taskId}.service`, "⏳ Mounting isolated worker process..."]);
    setProgress(5);

    startTransition(async () => {
      try {
        const res = await triggerSystemUtilityTask(taskId);
        
        if (res.error) {
          setLogs((prev) => [...prev, `❌ Task Error: ${res.error}`]);
          setProgress(100);
          setRunningTaskId(null);
        } else if (res.data) {
          const finalLogs = res.data.logs || [];
          
          // Stream the logs client-side to make the UI interactive
          let currentStep = 0;
          intervalRef.current = setInterval(() => {
            if (currentStep < finalLogs.length) {
              const nextLog = finalLogs[currentStep];
              if (nextLog !== undefined) {
                setLogs((prev) => [...prev, nextLog]);
              }
              setProgress((prev) => Math.min(95, prev + 18));
              currentStep++;
            } else {
              if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
              }
              setLogs((prev) => [
                ...prev, 
                `⏱️ Utility completed in ${res.data?.executionTimeMs || 0}ms`, 
                "🎉 Service startupsync-task.service completed successfully.",
                "$"
              ]);
              setProgress(100);
              setRunningTaskId(null);
            }
          }, 600);
        }
      } catch (err: any) {
        setLogs((prev) => [...prev, `❌ Fatal script crash: ${err.message || err}`]);
        setProgress(100);
        setRunningTaskId(null);
      }
    });
  };


  return (
    <div className="grid lg:grid-cols-3 gap-6 text-left">
      
      {/* Utilities Control list */}
      <div className="lg:col-span-1 space-y-4">
        <div className="mb-2">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Settings className="h-5 w-5 text-brand-400" />
            Background Utilities
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Execute operations and monitor logs live.
          </p>
        </div>

        <div className="space-y-3">
          {UTILITY_TASKS.map((task) => {
            const TaskIcon = task.icon;
            const isCurrentlyRunning = runningTaskId === task.id;
            
            return (
              <div 
                key={task.id}
                className={`rounded-2xl border p-4 backdrop-blur space-y-3.5 transition-all duration-300 ${
                  isCurrentlyRunning 
                    ? "border-brand-500/40 bg-brand-500/[0.03] shadow-md shadow-brand-500/5" 
                    : "border-border/60 bg-card/80 hover:border-border"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className={`p-2 rounded-xl bg-background border border-border/60 ${task.color.split(" ")[0]}`}>
                    <TaskIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-foreground">{task.name}</h4>
                    <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">{task.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => executeTask(task.id)}
                  disabled={runningTaskId !== null}
                  className={`w-full rounded-xl border py-2.5 text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${task.color}`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {task.btnText}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Terminal Monospace Console Output */}
      <div className="lg:col-span-2 rounded-2xl border border-border/80 bg-card/85 p-6 backdrop-blur flex flex-col justify-between h-[520px]">
        <div className="flex items-center justify-between border-b border-border/80 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4.5 w-4.5 text-brand-400 animate-pulse" />
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
              System Operations Console Output
            </h3>
          </div>
          {runningTaskId && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 px-2 py-0.5 text-[9px] font-black text-brand-400 uppercase tracking-widest animate-pulse">
              Running
            </span>
          )}
        </div>

        {/* Console Box */}
        <div className="flex-1 bg-black/95 rounded-xl border border-border/40 p-4.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-400 overflow-y-auto custom-scrollbar space-y-2 select-text">
          {logs.map((log, index) => {
            if (typeof log !== "string") return null;
            return (
              <div 
                key={index}
                className={`leading-relaxed whitespace-pre-wrap ${
                  log.startsWith("❌") 
                    ? "text-red-400" 
                    : log.startsWith("⚠️") 
                    ? "text-yellow-400" 
                    : log.startsWith("$") 
                    ? "text-brand-300 font-bold" 
                    : log.startsWith("✅")
                    ? "text-emerald-300 font-bold"
                    : "text-emerald-600 dark:text-emerald-400/90"
                }`}
              >
                {log.startsWith("$") ? "" : "  "}{log}
              </div>
            );
          })}
          {logs.length === 0 && (
            <div className="text-muted-foreground/60 h-full flex flex-col items-center justify-center space-y-2 font-sans select-none">
              <Terminal className="h-8 w-8 text-muted-foreground/20" />
              <p className="text-xs">Console Idle. Select a utility to run.</p>
              <p className="text-[10px]">Administrative actions are audited in logs.</p>
            </div>
          )}
          <div ref={consoleEndRef} />
        </div>

        {/* Progress Bar HUD */}
        {runningTaskId && (
          <div className="mt-4 space-y-1.5 animate-rise-in font-sans">
            <div className="flex justify-between text-[10px] text-muted-foreground font-black">
              <span>Task: startupsync-{runningTaskId}.service</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-border/45 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-brand-500 h-full rounded-full transition-all duration-300 ease-out" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
