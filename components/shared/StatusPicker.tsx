"use client";

import { useState } from "react";
import { X, Calendar, Focus, Flame, Coffee, Home, Smile } from "lucide-react";
import { setUserStatus } from "@/lib/actions/message-premium.actions";
import { useUserStore } from "@/stores/useUserStore";
import { cn } from "@/lib/utils/helpers";
import { toast } from "@/components/ui/use-toast";

interface StatusPickerProps {
  onClose: () => void;
}

const PRESETS = [
  { text: "In a meeting", emoji: "📅", icon: Calendar, duration: 60 },
  { text: "Focusing", emoji: "🔨", icon: Focus, duration: 120 },
  { text: "Building products", emoji: "🔥", icon: Flame, duration: 240 },
  { text: "Coffee break", emoji: "☕", icon: Coffee, duration: 15 },
  { text: "Working remotely", emoji: "🏠", icon: Home, duration: 480 },
];

export function StatusPicker({ onClose }: StatusPickerProps) {
  const { profile, setProfile } = useUserStore();
  const [statusText, setStatusText] = useState(profile?.custom_status_text || "");
  const [statusEmoji, setStatusEmoji] = useState(profile?.custom_status_emoji || "💬");
  const [duration, setDuration] = useState("today"); // '30m', '1h', '4h', 'today', 'never'
  const [loading, setLoading] = useState(false);

  const handlePresetSelect = (preset: typeof PRESETS[number]) => {
    setStatusText(preset.text);
    setStatusEmoji(preset.emoji);
  };

  const handleSave = async () => {
    setLoading(true);
    let expiresAt: string | null = null;
    const now = new Date();

    if (duration === "30m") {
      expiresAt = new Date(now.getTime() + 30 * 60 * 1000).toISOString();
    } else if (duration === "1h") {
      expiresAt = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
    } else if (duration === "4h") {
      expiresAt = new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString();
    } else if (duration === "today") {
      const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      expiresAt = endOfDay.toISOString();
    }

    const finalTxt = statusText.trim() || null;
    const finalEmoji = (finalTxt || statusEmoji) ? statusEmoji : null;

    const res = await setUserStatus(finalTxt, finalEmoji, expiresAt);
    setLoading(false);

    if (res.error) {
      toast({
        title: "Error setting status",
        description: res.error,
        variant: "destructive",
      });
    } else {
      if (profile) {
        setProfile({
          ...profile,
          custom_status_text: finalTxt,
          custom_status_emoji: finalEmoji,
        });
      }
      toast({
        title: "Status updated",
        description: "Your custom status has been updated.",
      });
      onClose();
    }
  };

  const handleClear = async () => {
    setLoading(true);
    const res = await setUserStatus(null, null, null);
    setLoading(false);

    if (res.error) {
      toast({
        title: "Error clearing status",
        description: res.error,
        variant: "destructive",
      });
    } else {
      if (profile) {
        setProfile({
          ...profile,
          custom_status_text: null,
          custom_status_emoji: null,
        });
      }
      toast({
        title: "Status cleared",
        description: "Your custom status has been cleared.",
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md overflow-hidden rounded-[1.5rem] border border-border/80 bg-background/90 shadow-depth-3 backdrop-blur-2xl animate-scale-bounce">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-6 py-4">
          <h3 className="font-display text-lg font-bold text-foreground">Set a status</h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Custom Status Inputs */}
          <div className="flex gap-2">
            <div className="relative">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/80 bg-secondary/30 text-lg hover:bg-secondary/60 transition-all"
                onClick={() => {
                  // Cycle some fun status emojis for quick custom picker
                  const emojis = ["💬", "🚀", "💻", "📚", "💤", "🍕", "💡", "🎯"];
                  const currentIdx = emojis.indexOf(statusEmoji);
                  setStatusEmoji(emojis[(currentIdx + 1) % emojis.length]);
                }}
              >
                {statusEmoji}
              </button>
            </div>
            <input
              type="text"
              placeholder="What's your status?"
              value={statusText}
              onChange={(e) => setStatusText(e.target.value)}
              className="flex-1 rounded-xl border border-border/80 bg-secondary/20 px-4 text-sm outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all placeholder:text-muted-foreground/60"
              maxLength={80}
            />
          </div>

          {/* Preset options */}
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/80">Presets</p>
            <div className="grid grid-cols-1 gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.text}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-secondary/40 transition-all border border-transparent hover:border-border/40"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm leading-none">{preset.emoji}</span>
                    <span className="font-medium text-foreground">{preset.text}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Expiration Select */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/80">Clear after</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-xl border border-border/85 bg-secondary/20 px-3 py-2 text-xs outline-none focus:border-blue-500/50 transition-all text-foreground"
            >
              <option value="30m">30 minutes</option>
              <option value="1h">1 hour</option>
              <option value="4h">4 hours</option>
              <option value="today">Today</option>
              <option value="never">Don't clear</option>
            </select>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-border/60 bg-secondary/10 px-6 py-4">
          <button
            type="button"
            onClick={handleClear}
            disabled={loading || (!profile?.custom_status_text && !profile?.custom_status_emoji && !statusText.trim())}
            className="text-xs font-bold text-muted-foreground hover:text-red-500 disabled:opacity-40 transition-colors"
          >
            Clear status
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:bg-secondary transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading || (!statusText.trim() && !statusEmoji)}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-glow-blue hover:bg-blue-700 disabled:opacity-50 transition-all"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
