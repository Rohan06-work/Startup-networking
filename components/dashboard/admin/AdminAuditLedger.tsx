"use client";

import { Fragment, useState, useEffect } from "react";
import { 
  FileText, User, ShieldAlert, ChevronDown, 
  ChevronUp, Terminal, RefreshCw 
} from "lucide-react";
import { getModerationAuditLogs } from "@/lib/actions/adminMonitor.actions";
import { formatRelativeTime } from "@/lib/utils/helpers";

interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: any;
  created_at: string;
  actor?: {
    full_name: string | null;
    username: string;
  };
}

export function getAuditLogRowKey(log: Pick<AuditLog, "id" | "created_at" | "action">, index: number) {
  const stableId = log.id || "missing-id";
  const stableTimestamp = log.created_at || "missing-created-at";
  const stableAction = log.action || "unknown-action";
  return `${stableId}:${stableTimestamp}:${stableAction}:${index}`;
}

export function AdminAuditLedger() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedRowKey, setExpandedRowKey] = useState<string | null>(null);

  const fetchLogs = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const res = await getModerationAuditLogs();
      if (res.data) setLogs(res.data);
    } catch (e) {
      console.error("Failed to load audit logs", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const toggleExpand = (rowKey: string) => {
    setExpandedRowKey((prev) => (prev === rowKey ? null : rowKey));
  };

  const getActionStyle = (action: string) => {
    if (action.includes("giveaway")) {
      return "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400";
    }
    if (action.includes("verification")) {
      return "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400";
    }
    if (action.includes("report")) {
      return "bg-rose-500/10 border-rose-500/20 text-rose-400";
    }
    if (action.includes("system_task")) {
      return "bg-purple-500/10 border-purple-500/20 text-purple-400";
    }
    return "bg-slate-500/10 border-slate-500/20 text-muted-foreground";
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="h-10 w-10 rounded-full border-2 border-brand-500/20 border-t-brand-500 animate-spin"></div>
        <p className="text-xs text-muted-foreground">Retrieving Audit Ledger Logs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-left">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-400" />
            Moderation & Operation Audit Ledger
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Immutable log of all administrative actions, subscription giveaways, and background scripts.
          </p>
        </div>
        <button
          onClick={() => fetchLogs(true)}
          disabled={refreshing}
          className="p-2 rounded-lg border border-border hover:bg-muted/40 transition-colors cursor-pointer text-muted-foreground"
          title="Refresh Log History"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="rounded-2xl border border-border/80 bg-card/85 overflow-hidden backdrop-blur">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-border/80 bg-muted/20 text-muted-foreground font-black uppercase tracking-wider">
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Target Scope</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {logs.map((log, index) => {
                const rowKey = getAuditLogRowKey(log, index);

                return (
                <Fragment key={rowKey}>
                  <tr 
                    className="hover:bg-muted/15 transition-colors cursor-pointer"
                    onClick={() => toggleExpand(rowKey)}
                  >
                    <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                      {new Date(log.created_at).toLocaleDateString()} at {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      <span className="text-[10px] text-muted-foreground/60 block mt-0.5">
                        ({formatRelativeTime(log.created_at)})
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-foreground whitespace-nowrap">
                      <span className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-brand-400" />
                        {log.actor?.full_name || "System Process"}
                        {log.actor?.username && (
                          <span className="text-[10px] text-muted-foreground">@{log.actor.username}</span>
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize ${getActionStyle(log.action)}`}>
                        {log.action.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                      <span className="capitalize text-foreground font-semibold">{log.target_type}</span>
                      {log.target_id && (
                        <span className="text-[10px] text-muted-foreground block font-mono">
                          ID: {log.target_id.substring(0, 8)}...
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button className="p-1 rounded hover:bg-muted text-muted-foreground inline-flex items-center gap-1 text-[10px]">
                        {expandedRowKey === rowKey ? (
                          <>
                            Hide JSON
                            <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            Inspect
                            <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded JSON inspect panel */}
                  {expandedRowKey === rowKey && (
                    <tr>
                      <td colSpan={5} className="bg-background/80 px-6 py-4 border-b border-border/80">
                        <div className="rounded-xl border border-border/40 bg-card p-4 space-y-2.5">
                          <p className="text-[10px] font-black uppercase tracking-wider text-brand-400 flex items-center gap-1">
                            <Terminal className="h-3.5 w-3.5" />
                            Event Metadata Context (JSON Payload)
                          </p>
                          <pre className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-background/95 rounded-lg border border-border/20 p-3 overflow-x-auto leading-relaxed custom-scrollbar max-h-60">
                            {JSON.stringify(log.metadata || {}, null, 2)}
                          </pre>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
                );
              })}

              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-muted-foreground">
                    <ShieldAlert className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                    <p className="text-xs">No administrative audit records found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
