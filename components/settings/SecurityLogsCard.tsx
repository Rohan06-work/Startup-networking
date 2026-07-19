"use client";

import React from "react";
import { ShieldAlert, ShieldCheck, Clock, Monitor, Globe } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
        return "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20";
    }
  };

  return (
    <Card className="premium-glass-card border border-border/80 bg-card/80 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.18)] backdrop-blur-xl">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-xl font-black font-display text-slate-900 dark:text-white">Security Audit Log</CardTitle>
            <CardDescription className="text-xs font-semibold text-slate-500 dark:text-zinc-400 leading-relaxed">
              Examine the historical record of security-related events for your account.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!logs || logs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-12 text-center">
            <ShieldAlert className="mx-auto h-8 w-8 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-semibold text-muted-foreground">No security logs recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full text-left border-collapse text-xs select-none">
              <thead>
                <tr className="border-b border-border/60 bg-slate-50/50 dark:bg-zinc-900/40 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Description</th>
                  <th className="px-5 py-3.5">IP Address</th>
                  <th className="px-5 py-3.5">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 font-medium text-slate-700 dark:text-zinc-300">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-zinc-900/20 transition-colors">
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${getEventBadgeStyle(log.event_type)}`}>
                        {log.event_type}
                      </span>
                    </td>
                    <td className="px-5 py-4 max-w-xs sm:max-w-md">
                      <p className="line-clamp-2 text-slate-600 dark:text-zinc-400 leading-relaxed font-semibold">
                        {log.description}
                      </p>
                      {log.user_agent && (
                        <span className="mt-1 flex items-center gap-1 text-[9px] font-bold text-muted-foreground/80">
                          <Monitor className="h-3 w-3 shrink-0" />
                          <span className="truncate max-w-[200px] sm:max-w-[300px]">{log.user_agent}</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="flex items-center gap-1.5 font-bold tracking-wide text-slate-500 dark:text-zinc-400">
                        <Globe className="h-3 w-3 text-muted-foreground/80" />
                        {log.ip_address || "Internal"}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-muted-foreground font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-muted-foreground/80" />
                        {formatDate(log.created_at)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
