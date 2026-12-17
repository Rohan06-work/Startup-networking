"use client";

import { useState } from "react";
import { Sparkles, X, Wand2, Loader2, CheckCircle2, FileText } from "lucide-react";
import { parseJobDescriptionAction, ParsedJobDescription } from "@/lib/actions/job-parser.actions";
import { toast } from "@/components/ui/use-toast";

interface JobAiParseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyParsedData: (data: ParsedJobDescription) => void;
}

export function JobAiParseModal({
  isOpen,
  onClose,
  onApplyParsedData,
}: JobAiParseModalProps) {
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleParse = async () => {
    if (!rawText.trim()) return;
    setLoading(true);

    try {
      const res = await parseJobDescriptionAction(rawText);
      if (res.error || !res.data) {
        toast({ title: "Parsing error", description: res.error || "Could not parse text", variant: "destructive" });
      } else {
        onApplyParsedData(res.data);
        toast({
          title: "✨ Job Description Parsed!",
          description: `Extracted role title "${res.data.title}", compensation & skills automatically.`,
        });
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-white/95 dark:bg-background/80 backdrop-blur-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 text-left">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-border/60 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-md">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>AI Job Description Auto-Fill</span>
              </h3>
              <p className="text-xs text-muted-foreground dark:text-zinc-500">
                Paste any raw job posting text or internal spec to auto-populate all form fields
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-600 dark:hover:text-zinc-300 transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1.5 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-indigo-500" />
              <span>Paste Raw Job Description / Notes</span>
            </label>
            <textarea
              placeholder="Paste job posting from LinkedIn, Notion, PDF, or email draft here... (e.g. We are hiring a Lead Fullstack Engineer in SF/Remote paying $140k-$190k + 0.5% equity...)"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={8}
              className="w-full text-xs font-medium p-3.5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-card/50 text-slate-900 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-border/60">
            <span className="text-[10px] text-muted-foreground dark:text-zinc-500 flex items-center gap-1 font-semibold">
              <Wand2 className="h-3 w-3 text-purple-500" />
              Powered by Gemini AI Parser
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleParse}
                disabled={loading || !rawText.trim()}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 transition-all active:scale-95 flex items-center gap-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Auto-Fill Form</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
