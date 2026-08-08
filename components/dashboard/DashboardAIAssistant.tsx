"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, RefreshCw, AlertTriangle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function DashboardAIAssistant({ billingTier = "builder" }: { billingTier?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const initialPrompts: Record<string, string[]> = {
    builder: [
      "How do I edit my startup profile?",
      "Where are my matches located?",
      "What are the benefits of upgrading to Founder tier?"
    ],
    founder: [
      "Critique my pitch deck strategy.",
      "How can I get warm introductions to investors?",
      "What co-founder matching criteria does SyncHub use?"
    ],
    recruiter: [
      "Draft a warm recruiting outreach message for a software developer.",
      "Summarize local startup hiring trends.",
      "How do I analyze candidates on the platform?"
    ]
  };

  const prompts = initialPrompts[billingTier] || initialPrompts.builder;

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const handleSubmit = async (e: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const textToSend = customPrompt || input;
    if (!textToSend.trim() || loading) return;

    setError(null);
    setInput("");
    const newMessages = [...messages, { role: "user", content: textToSend } as Message];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      setMessages([...newMessages, { role: "assistant", content: data.message?.content || "" }]);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="mb-4 h-[500px] w-[380px] rounded-2xl border border-border/80 bg-card/90 shadow-2xl backdrop-blur-md flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary/10 border-b border-border/80 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-left">
                <span className="p-1 rounded-lg bg-primary/20 text-primary">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs font-black text-foreground">SyncHub AI</h4>
                  <span className="text-[9px] font-black uppercase tracking-wider text-muted-foreground">
                    Plan: {billingTier.toUpperCase()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-4 text-left">
                  <div className="rounded-xl bg-muted/40 p-3.5 text-xs text-muted-foreground leading-relaxed border border-border/40">
                    Welcome! I am your <strong>SyncHub Assistant</strong>. Ask me anything about the platform or strategies tailored for your subscription tier.
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Suggested Prompts</p>
                    <div className="flex flex-col gap-1.5">
                      {prompts.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={(e) => handleSubmit(e, p)}
                          className="w-full text-left rounded-xl border border-border/60 hover:border-primary/40 bg-card/50 hover:bg-primary/5 px-3 py-2 text-[11px] text-foreground transition-all duration-200"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} text-left`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground font-medium"
                        : "bg-muted/65 text-foreground border border-border/45"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start items-center gap-1.5 text-xs text-muted-foreground">
                  <RefreshCw className="h-3 w-3 animate-spin text-primary" />
                  <span>Thinking...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[11px] text-red-500 flex items-start gap-2 text-left">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => handleSubmit(e)}
              className="border-t border-border/80 p-3 flex gap-2 bg-card"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me a question..."
                className="flex-1 rounded-xl border border-border bg-background/50 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Button type="submit" size="icon" className="h-9 w-9 shrink-0 rounded-xl" disabled={loading || !input.trim()}>
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 w-12 rounded-full bg-primary hover:bg-primary/95 text-primary-foreground shadow-2xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 border border-primary/20"
      >
        <MessageSquare className="h-5 w-5" />
      </button>
    </div>
  );
}
