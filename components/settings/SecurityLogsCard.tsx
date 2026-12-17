"use client";

import React from "react";
import { ShieldAlert, ShieldCheck, Clock, Monitor, Globe } from "lucide-react";
import { formatDate } from "@/lib/utils/helpers";

interface SecurityLog {
  id: string;
  event_type: string;
  description: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

interface SecurityLogsCardProps {
  logs: SecurityLog[] | null;
}

export function SecurityLogsCard({ logs }: SecurityLogsCardProps) {
  const getEventBadgeStyle = (eventType: string) => {
    switch (eventType) {
      case "Sign In Successful":
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
      case "Account Created":
        return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "API Keys Updated":
        return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20";
      case "Profile Updated":
        return "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-6 text-left">
      <div className="flex items-start gap-3 border-b border-border/70 pb-4 mb-5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-foreground">Security activity</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Recent authentication and account events recorded for your session.
          </p>
        </div>
      </div>

      {!logs || logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-10 text-center">
          <ShieldAlert className="mx-auto h-6 w-6 text-muted-foreground/60" />
          <p className="mt-2.5 text-xs font-medium text-muted-foreground">No security logs recorded yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/35 text-[11px] font-semibold text-muted-foreground">
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">IP</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-foreground">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/25 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getEventBadgeStyle(log.event_type)}`}>
                      {log.event_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-xs sm:max-w-md">
                    <p className="line-clamp-2 text-xs text-foreground">{log.description}</p>
                    {log.user_agent && (
                      <span className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Monitor className="h-3 w-3 shrink-0" />
                        <span className="truncate max-w-[200px] sm:max-w-[300px]">{log.user_agent}</span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {log.ip_address || "Internal"}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(log.created_at)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
