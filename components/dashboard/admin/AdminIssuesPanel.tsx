"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Bug, AlertTriangle, Info, CheckCircle2, MoreVertical, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reportSystemIssue, updateIssueStatus } from "@/lib/actions/admin.actions";

interface SystemIssue {
  id: string;
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "investigating" | "resolved";
  created_at: string;
}

interface AdminIssuesPanelProps {
  issues: SystemIssue[];
}

export function AdminIssuesPanel({ issues: initialIssues }: AdminIssuesPanelProps) {
  const [issues, setIssues] = useState<SystemIssue[]>(initialIssues);
  const [isReporting, setIsReporting] = useState(false);
  const [loadingIssue, setLoadingIssue] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<"low" | "medium" | "high" | "critical">("low");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleStatusChange = async (issueId: string, newStatus: "open" | "investigating" | "resolved") => {
    setLoadingIssue(issueId);
    try {
      const { data, error } = await updateIssueStatus(issueId, newStatus);
      if (error) {
        console.error("Failed to update status:", error);
      } else if (data) {
        setIssues(issues.map(i => i.id === issueId ? { ...i, status: newStatus as any } : i));
      }
    } finally {
      setLoadingIssue(null);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setErrorMsg("Title and description are required.");
      return;
    }
    setSubmitting(true);
    setErrorMsg("");

    const { data, error } = await reportSystemIssue(title, description, severity);
    if (error) {
      setErrorMsg(error);
    } else if (data) {
      setIsReporting(false);
      setTitle("");
      setDescription("");
      setSeverity("low");
      // Prepend optimistic issue
      setIssues([{
        id: data.issueId,
        title,
        description,
        severity,
        status: "open",
        created_at: new Date().toISOString()
      }, ...issues]);
    }
    setSubmitting(false);
  };

  const getSeverityIcon = (sev: string) => {
    switch (sev) {
      case "critical": return <AlertTriangle className="h-4 w-4 text-rose-500" />;
      case "high": return <Bug className="h-4 w-4 text-orange-500" />;
      case "medium": return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default: return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card/60 backdrop-blur-xl border border-border/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-foreground">System Issues</h2>
          <p className="text-sm text-muted-foreground mt-1">Track and report platform bugs, vulnerabilities, and technical debt.</p>
        </div>
        <Button onClick={() => setIsReporting(!isReporting)} variant="default" className="bg-rose-600 hover:bg-rose-700 text-white border-rose-500 shadow-md">
          <Plus className="h-4 w-4 mr-2" /> Report Issue
        </Button>
      </div>

      <AnimatePresence>
        {isReporting && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleReport} className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-6 space-y-4 mb-6">
              <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400">File a New Report</h3>
              {errorMsg && (
                <div className="text-sm font-medium text-rose-500 bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                  {errorMsg}
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Issue Title</label>
                <input 
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/50 outline-none transition-all"
                  placeholder="e.g. Memory leak in FeedPulse component"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Description & Steps to Reproduce</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/50 outline-none transition-all resize-y"
                  placeholder="Provide context, error logs, or environment details..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Severity Level</label>
                <div className="flex flex-wrap gap-2">
                  {(["low", "medium", "high", "critical"] as const).map(sev => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverity(sev)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                        severity === sev
                          ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                          : "bg-background text-muted-foreground border-border hover:bg-muted"
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsReporting(false)}>Cancel</Button>
                <Button type="submit" disabled={submitting} className="bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Bug className="h-4 w-4 mr-2" />}
                  Submit Report
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {issues.length === 0 ? (
          <div className="bg-card/40 border border-border border-dashed rounded-2xl p-12 text-center flex flex-col items-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-3" />
            <h3 className="text-lg font-bold text-foreground">All Systems Nominal</h3>
            <p className="text-sm text-muted-foreground">No active issues have been reported.</p>
          </div>
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="bg-card border border-border rounded-2xl p-5 shadow-sm transition-all hover:shadow-md flex flex-col md:flex-row gap-5">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted/50 border border-border/50">
                    {getSeverityIcon(issue.severity)}
                  </div>
                  <h3 className="font-bold text-base text-foreground leading-snug">{issue.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap pl-11">{issue.description}</p>
                <div className="flex items-center gap-3 pl-11 pt-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{formatDistanceToNow(new Date(issue.created_at))} ago</span>
                  <div className="h-1 w-1 rounded-full bg-border" />
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                    issue.severity === 'critical' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
                    issue.severity === 'high' ? 'bg-orange-500/10 text-orange-600 border-orange-500/20' :
                    issue.severity === 'medium' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
                    'bg-blue-500/10 text-blue-600 border-blue-500/20'
                  }`}>
                    {issue.severity}
                  </span>
                  
                  <div className="h-1 w-1 rounded-full bg-border" />
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${
                    issue.status === 'open' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
                    issue.status === 'investigating' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
                    'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                  }`}>
                    {issue.status}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-row md:flex-col items-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-4">
                {issue.status === 'open' && (
                  <>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full justify-start text-amber-600 border-amber-500/20 hover:bg-amber-500/10"
                      disabled={loadingIssue === issue.id}
                      onClick={() => handleStatusChange(issue.id, "investigating")}
                    >
                      <AlertTriangle className="h-3.5 w-3.5 mr-2" /> Mark Investigating
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full justify-start text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/10"
                      disabled={loadingIssue === issue.id}
                      onClick={() => handleStatusChange(issue.id, "resolved")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark Resolved
                    </Button>
                  </>
                )}
                {issue.status === 'investigating' && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full justify-start text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/10"
                    disabled={loadingIssue === issue.id}
                    onClick={() => handleStatusChange(issue.id, "resolved")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark Resolved
                  </Button>
                )}
                {issue.status === 'resolved' && (
                  <div className="flex items-center gap-2 text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Resolved</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
