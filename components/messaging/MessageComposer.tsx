"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Bold, Italic, Code, Link2, Smile, Send, Paperclip, X } from "lucide-react";
import { getDraft, saveDraft, clearDraft } from "@/lib/actions/message-premium.actions";
import { MentionAutocomplete } from "./MentionAutocomplete";
import { EmojiPicker } from "./EmojiPicker";
import { cn } from "@/lib/utils/helpers";

interface MessageComposerProps {
  threadId: string;
  onSend: (content: string, attachments: any[]) => Promise<boolean>;
  replyingToMessage: any | null;
  onCancelReply: () => void;
  onTypingChange?: (isTyping: boolean) => void;
}

const DRAFT_STORAGE_PREFIX = "msg_draft_";

function readCachedDraft(threadId: string): { content: string; attachments: any[] } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(`${DRAFT_STORAGE_PREFIX}${threadId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.content === "string") {
      return { content: parsed.content, attachments: Array.isArray(parsed.attachments) ? parsed.attachments : [] };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeCachedDraft(threadId: string, content: string, attachments: any[]) {
  if (typeof window === "undefined") return;
  try {
    if (!content && attachments.length === 0) {
      sessionStorage.removeItem(`${DRAFT_STORAGE_PREFIX}${threadId}`);
    } else {
      sessionStorage.setItem(`${DRAFT_STORAGE_PREFIX}${threadId}`, JSON.stringify({ content, attachments }));
    }
  } catch {
    // Ignore storage errors
  }
}

export function MessageComposer({
  threadId,
  onSend,
  replyingToMessage,
  onCancelReply,
  onTypingChange,
}: MessageComposerProps) {
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState<any[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastTypingEmitRef = useRef<number>(0);
  const isTypingRef = useRef<boolean>(false);
  const draftHydratedRef = useRef<boolean>(false);

  // Auto-resize textarea
  const autoResize = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const maxHeight = 160; // ~6 lines
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, []);

  useEffect(() => {
    autoResize();
  }, [body, autoResize]);

  // Focus textarea when replying
  useEffect(() => {
    if (replyingToMessage) {
      textareaRef.current?.focus();
    }
  }, [replyingToMessage]);

  // Instant 0ms draft restore from sessionStorage + background sync from DB
  useEffect(() => {
    let active = true;
    draftHydratedRef.current = false;

    const cached = readCachedDraft(threadId);
    if (cached) {
      setBody(cached.content);
      setAttachments(cached.attachments);
    } else {
      setBody("");
      setAttachments([]);
    }

    getDraft(threadId).then((res) => {
      if (!active) return;
      if (res.data && !cached && (res.data.content || res.data.attachments?.length)) {
        setBody(res.data.content);
        setAttachments(res.data.attachments || []);
        writeCachedDraft(threadId, res.data.content, res.data.attachments || []);
      }
      draftHydratedRef.current = true;
    });

    return () => {
      active = false;
    };
  }, [threadId]);

  // Debounced auto-save draft (sessionStorage immediately + DB debounced)
  useEffect(() => {
    writeCachedDraft(threadId, body, attachments);
    if (!draftHydratedRef.current) return;

    if (!body && attachments.length === 0) {
      clearDraft(threadId);
      return;
    }
    const timer = setTimeout(() => {
      saveDraft(threadId, body, attachments);
    }, 900);

    return () => clearTimeout(timer);
  }, [body, attachments, threadId]);

  // Broadcast typing status over Supabase Realtime Presence (zero HTTP 404s)
  useEffect(() => {
    if (!onTypingChange) return;

    if (!body.trim()) {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        onTypingChange(false);
      }
      return;
    }

    const now = Date.now();
    if (!isTypingRef.current || now - lastTypingEmitRef.current > 2000) {
      isTypingRef.current = true;
      lastTypingEmitRef.current = now;
      onTypingChange(true);
    }

    const timer = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        onTypingChange(false);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [body, onTypingChange]);

  useEffect(() => {
    return () => {
      if (isTypingRef.current && onTypingChange) {
        isTypingRef.current = false;
        onTypingChange(false);
      }
    };
  }, [threadId, onTypingChange]);

  // Apply rich text formatting
  const applyFormat = (syntax: "bold" | "italic" | "code" | "link") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);

    let replacement = "";
    let selectStartOffset = 0;
    let selectEndOffset = 0;

    if (syntax === "bold") {
      const inner = selected || "bold text";
      replacement = `**${inner}**`;
      selectStartOffset = 2;
      selectEndOffset = 2 + inner.length;
    } else if (syntax === "italic") {
      const inner = selected || "italic text";
      replacement = `*${inner}*`;
      selectStartOffset = 1;
      selectEndOffset = 1 + inner.length;
    } else if (syntax === "code") {
      const inner = selected || "code";
      replacement = `\`${inner}\``;
      selectStartOffset = 1;
      selectEndOffset = 1 + inner.length;
    } else {
      const inner = selected || "link text";
      replacement = `[${inner}](https://)`;
      selectStartOffset = inner.length + 3;
      selectEndOffset = replacement.length - 1;
    }

    const newBody = text.substring(0, start) + replacement + text.substring(end);
    setBody(newBody);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + selectStartOffset, start + selectEndOffset);
    }, 0);
  };

  // Handle key inputs & mentions
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setBody(val);

    const selectionEnd = e.target.selectionEnd;
    const textBeforeCursor = val.substring(0, selectionEnd);
    const words = textBeforeCursor.split(/\s/);
    const lastWord = words[words.length - 1];

    if (lastWord.startsWith("@")) {
      setMentionQuery(lastWord.substring(1));
    } else {
      setMentionQuery(null);
    }
  };

  const handleMentionSelect = (username: string) => {
    if (!textareaRef.current) return;
    const val = body;
    const selectionEnd = textareaRef.current.selectionEnd;
    const textBeforeCursor = val.substring(0, selectionEnd);
    const textAfterCursor = val.substring(selectionEnd);

    const words = textBeforeCursor.split(/\s/);
    words[words.length - 1] = `@${username} `;
    
    const newTextBefore = words.join(" ");
    setBody(newTextBefore + textAfterCursor);
    setMentionQuery(null);

    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleSend = async () => {
    const trimmed = body.trim();
    if (!trimmed && attachments.length === 0) return;
    if (isSending) return;

    const outgoingBody = body;
    const outgoingAttachments = attachments;

    // Clear composer immediately for zero-latency optimistic send
    setBody("");
    setAttachments([]);
    setMentionQuery(null);
    writeCachedDraft(threadId, "", []);
    clearDraft(threadId);
    if (isTypingRef.current && onTypingChange) {
      isTypingRef.current = false;
      onTypingChange(false);
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.focus();
    }

    setIsSending(true);
    try {
      await onSend(outgoingBody, outgoingAttachments);
    } finally {
      setIsSending(false);
    }
  };

  const handleFileAttach = () => {
    const mockFile = {
      name: `attachment-${Date.now().toString().slice(-4)}.pdf`,
      url: "#",
      type: "application/pdf"
    };
    setAttachments((prev) => [...prev, mockFile]);
  };

  const hasContent = body.trim().length > 0 || attachments.length > 0;

  const formatButtons = [
    { key: "bold", icon: Bold, label: "Bold (⌘B)" },
    { key: "italic", icon: Italic, label: "Italic (⌘I)" },
    { key: "code", icon: Code, label: "Code" },
    { key: "link", icon: Link2, label: "Insert link" },
  ] as const;

  return (
    <div
      className={cn(
        "rounded-2xl border p-3 space-y-2 relative transition-all duration-300",
        isFocused
          ? "border-blue-500/40 bg-white/80 dark:bg-card/60 shadow-[0_0_0_3px_rgba(59,130,246,0.08),0_4px_20px_-4px_rgba(59,130,246,0.12)] dark:shadow-[0_0_0_3px_rgba(59,130,246,0.12),0_4px_20px_-4px_rgba(59,130,246,0.2)]"
          : "border-slate-200/80 dark:border-border/80 bg-white/50 dark:bg-card/40 shadow-sm"
      )}
    >
      {/* Reply-to preview */}
      {replyingToMessage && (
        <div className="flex items-center justify-between bg-blue-50/80 dark:bg-blue-950/30 border-l-[3px] border-blue-500 px-3 py-2 rounded-lg text-xs animate-in slide-in-from-bottom-2 duration-200">
          <div className="truncate min-w-0">
            <span className="font-bold text-blue-600 dark:text-blue-400 mr-1.5">Replying to</span>
            <span className="text-slate-600 dark:text-zinc-400">{replyingToMessage.body}</span>
          </div>
          <button onClick={onCancelReply} className="ml-2 shrink-0 text-muted-foreground hover:text-red-500 transition-colors p-0.5 rounded hover:bg-red-50 dark:hover:bg-red-950/30">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Attachments Preview */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-1">
          {attachments.map((file, idx) => (
            <div key={idx} className="flex items-center gap-1.5 bg-slate-100/80 dark:bg-zinc-800/60 border border-slate-200/60 dark:border-zinc-700/60 px-3 py-1.5 rounded-xl text-xs group/attachment hover:border-red-300 dark:hover:border-red-800 transition-colors">
              <Paperclip className="h-3 w-3 text-muted-foreground dark:text-zinc-500 shrink-0" />
              <span className="max-w-[120px] truncate font-medium text-slate-700 dark:text-zinc-300">{file.name}</span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                aria-label={`Remove ${file.name}`}
                className="text-muted-foreground hover:text-red-500 transition-colors opacity-100 sm:opacity-0 sm:group-hover/attachment:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Autocomplete */}
      {mentionQuery !== null && (
        <MentionAutocomplete query={mentionQuery} onSelect={handleMentionSelect} />
      )}

      {/* Input Textarea */}
      <textarea
        ref={textareaRef}
        placeholder="Type a message..."
        value={body}
        onChange={handleTextareaChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
            e.preventDefault();
            applyFormat("bold");
            return;
          }
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
            e.preventDefault();
            applyFormat("italic");
            return;
          }
          if (e.key === "Enter" && mentionQuery === null) {
            if (e.metaKey || e.ctrlKey || !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }
        }}
        rows={1}
        className="w-full text-sm bg-transparent outline-none border-none text-foreground placeholder:text-muted-foreground/70 dark:placeholder:text-zinc-500 resize-none min-h-[40px] max-h-[160px] leading-relaxed overflow-hidden"
      />

      {/* Formatting & Controls bar */}
      <div className="flex items-center justify-between pt-1.5 border-t border-slate-100/80 dark:border-border/60">
        <div className="flex items-center gap-0.5">
          {/* Formatting buttons */}
          {formatButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => applyFormat(btn.key)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-muted-foreground dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300 transition-all active:scale-90"
              title={btn.label}
            >
              <btn.icon className="h-4 w-4" />
            </button>
          ))}

          <span className="w-px h-5 bg-slate-200/80 dark:bg-zinc-700/80 mx-1" />

          {/* Attachments */}
          <button
            type="button"
            onClick={handleFileAttach}
            className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-muted-foreground dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300 transition-all active:scale-90"
            title="Attach file"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          {/* Emoji */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className={cn(
                "p-2 rounded-lg transition-all active:scale-90",
                showEmojiPicker
                  ? "bg-amber-100/80 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                  : "hover:bg-slate-100 dark:hover:bg-zinc-800 text-muted-foreground dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300"
              )}
              title="Add emoji"
            >
              <Smile className="h-4 w-4" />
            </button>
            {showEmojiPicker && (
              <EmojiPicker
                onSelectEmoji={(emoji) => {
                  setBody((prev) => prev + emoji);
                  setShowEmojiPicker(false);
                  textareaRef.current?.focus();
                }}
                onClose={() => setShowEmojiPicker(false)}
              />
            )}
          </div>
        </div>

        {/* Send Action */}
        <div className="flex items-center gap-2">
          {/* Keyboard shortcut hint */}
          {hasContent && (
            <span className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground dark:text-zinc-500 font-medium select-none">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-mono text-[9px]">⌘ ↵</kbd>
              send
            </span>
          )}
          <button
            type="button"
            onClick={handleSend}
            disabled={!hasContent || isSending}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200",
              hasContent && !isSending
                ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-[0_4px_12px_-2px_rgba(59,130,246,0.4)] hover:shadow-[0_6px_16px_-2px_rgba(59,130,246,0.5)] hover:scale-105 active:scale-95"
                : "bg-slate-100 dark:bg-zinc-800 text-muted-foreground dark:text-zinc-600 cursor-not-allowed"
            )}
          >
            <Send className={cn("h-4 w-4", isSending && "animate-pulse")} />
          </button>
        </div>
      </div>
    </div>
  );
}
