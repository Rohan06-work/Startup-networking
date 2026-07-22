"use client";

import { useState } from "react";
import { Plus, Trash2, X, BarChart } from "lucide-react";
import { createPoll } from "@/lib/actions/community-premium.actions";
import { toast } from "@/components/ui/use-toast";

interface PollCreatorProps {
  channelId: string;
  onPollCreated: (poll: any) => void;
  onClose: () => void;
}

export function PollCreator({ channelId, onPollCreated, onClose }: PollCreatorProps) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [loading, setLoading] = useState(false);

  const handleAddOption = () => {
    if (options.length < 8) {
      setOptions((prev) => [...prev, ""]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, idx) => idx !== index));
    }
  };

  const handleOptionChange = (index: number, val: string) => {
    setOptions((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleSave = async () => {
    if (!question.trim()) {
      toast({ title: "Validation error", description: "Question is required", variant: "destructive" });
      return;
    }

    const validOptions = options.map((o) => o.trim()).filter(Boolean);
    if (validOptions.length < 2) {
      toast({ title: "Validation error", description: "At least 2 choices are required", variant: "destructive" });
      return;
    }

    setLoading(true);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const res = await createPoll(channelId, question, validOptions, expiresAt);
    setLoading(false);

    if (res.error) {
      toast({ title: "Error creating poll", description: res.error, variant: "destructive" });
    } else {
      toast({ title: "Poll created", description: "Your poll has been published to this channel." });
      onPollCreated(res.data);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-sm overflow-hidden rounded-[1.5rem] border border-border/80 bg-background/90 shadow-depth-3 backdrop-blur-2xl animate-scale-bounce p-5 space-y-4 text-left">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-1.5 text-blue-600 font-bold text-sm">
            <BarChart className="h-4.5 w-4.5" />
            <span>Create a Poll</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Form */}
        <div className="space-y-3.5">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/80">Question</label>
            <input
              type="text"
              placeholder="Ask a question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full text-xs rounded-xl border border-border bg-secondary/20 px-3.5 py-2.5 outline-none focus:border-blue-500/50 transition-all text-foreground"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/80">Options</label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {options.map((opt, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    placeholder={`Choice ${idx + 1}`}
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    className="flex-1 text-xs rounded-xl border border-border bg-secondary/20 px-3.5 py-2.5 outline-none focus:border-blue-500/50 transition-all text-foreground"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 rounded-xl transition-all border border-transparent hover:border-red-500/25 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {options.length < 8 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="w-full flex items-center justify-center gap-1 py-2 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-secondary/45 border border-dashed border-border/80 rounded-xl transition-all"
              >
                <Plus className="h-4 w-4" /> Add option
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-border/60 pt-4 bg-transparent">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground hover:bg-secondary transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-glow-blue hover:bg-blue-700 disabled:opacity-50 transition-all"
          >
            {loading ? "Publishing..." : "Create Poll"}
          </button>
        </div>
      </div>
    </div>
  );
}
