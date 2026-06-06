"use client";

import { useState } from "react";
import { addComment } from "@/lib/actions/social.actions";
import { Button } from "../ui/button";
import { Send, Smile } from "lucide-react";

interface CommentFormProps {
  postId: string;
}

export function CommentForm({ postId }: CommentFormProps) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await addComment(postId, content.trim());
      if (res.error) {
        setError(res.error);
      } else {
        setContent("");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-2xl border border-border/40 bg-card/25 backdrop-blur-md space-y-3">
      {error && (
        <div className="text-xs font-semibold text-rose-400 bg-rose-500/10 p-2 rounded-xl border border-rose-500/20">
          {error}
        </div>
      )}

      <div className="flex gap-3 items-start">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts or ask a question..."
          rows={2}
          className="flex-1 w-full p-3 rounded-xl border border-border/40 bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all resize-none"
          disabled={submitting}
        />
      </div>

      <div className="flex items-center justify-between border-t border-border/20 pt-3">
        <button
          type="button"
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
        >
          <Smile className="h-5 w-5" />
        </button>

        <Button
          type="submit"
          disabled={submitting || !content.trim()}
          className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 px-4 h-9 shadow-sm"
        >
          {submitting ? "Sending..." : <>Post <Send className="h-3.5 w-3.5" /></>}
        </Button>
      </div>
    </form>
  );
}
