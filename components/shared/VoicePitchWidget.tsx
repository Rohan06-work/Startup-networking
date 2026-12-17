"use client";

import { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX, Play, Pause, Sparkles, Radio } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

interface VoicePitchWidgetProps {
  founderName?: string;
  startupName?: string;
  durationSeconds?: number;
  audioSrc?: string;
  className?: string;
  compact?: boolean;
}

export function VoicePitchWidget({
  founderName = "Founder",
  startupName = "Startup",
  durationSeconds = 60,
  audioSrc,
  className,
  compact = false,
}: VoicePitchWidgetProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (audioSrc) {
      const audio = new Audio(audioSrc);
      audioRef.current = audio;
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
      audio.ontimeupdate = () => {
        setCurrentTime(Math.floor(audio.currentTime));
      };
      return () => {
        audio.pause();
        audio.onended = null;
        audio.ontimeupdate = null;
      };
    }
  }, [audioSrc]);

  // Synthetic playback simulation if no audio file is provided
  useEffect(() => {
    if (isPlaying && !audioSrc) {
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= durationSeconds) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, audioSrc, durationSeconds]);

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const progressPercent = Math.min(100, Math.round((currentTime / durationSeconds) * 100));

  if (compact) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2.5 rounded-full border border-emerald-200/80 dark:border-emerald-500/20 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-1.5 transition-all hover:border-emerald-500/40 shadow-xs",
          className
        )}
      >
        <button
          onClick={togglePlayback}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs transition-transform active:scale-95"
          aria-label={isPlaying ? "Pause pitch" : "Play 60s pitch"}
        >
          {isPlaying ? <Pause className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current ml-0.5" />}
        </button>

        <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
          <span>60s Pitch</span>
          <span className="text-[10px] font-mono text-emerald-700/80 dark:text-emerald-400">
            {formatTime(currentTime)}
          </span>
        </span>

        {/* Animated Sound Waves */}
        <div className="flex items-end gap-0.5 h-3.5 px-1">
          <span
            className={cn(
              "w-0.5 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-1 h-3" : "h-1"
            )}
          />
          <span
            className={cn(
              "w-0.5 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-2 h-3.5" : "h-2"
            )}
          />
          <span
            className={cn(
              "w-0.5 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-3 h-2" : "h-1.5"
            )}
          />
          <span
            className={cn(
              "w-0.5 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-2 h-3" : "h-1"
            )}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "card-surface relative overflow-hidden p-5 transition-all duration-300",
        "border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 via-white to-emerald-50/20 dark:from-[#111A16] dark:via-[#111622] dark:to-[#0B1410] dark:border-emerald-500/20",
        className
      )}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Radio className="h-4 w-4 animate-pulse" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Founder Audio Pitch
            </p>
            <p className="text-sm font-black text-foreground">{founderName} • {startupName}</p>
          </div>
        </div>

        {/* Live Duration Badge */}
        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
          {formatTime(currentTime)} / {formatTime(durationSeconds)}
        </span>
      </div>

      {/* Progress Line */}
      <div className="w-full h-1.5 bg-emerald-100 dark:bg-emerald-950/60 rounded-full overflow-hidden mb-4 relative">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Bottom Controls & Sound Wave Visualization */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlayback}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 active:scale-95 shadow-sm",
              isPlaying
                ? "bg-emerald-600 text-white shadow-emerald-600/30 shadow-md ring-2 ring-emerald-300 dark:ring-emerald-800"
                : "bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-700"
            )}
            aria-label={isPlaying ? "Pause audio pitch" : "Play audio pitch"}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current ml-0.5" />
            )}
          </button>

          <div>
            <p className="text-xs font-bold text-foreground">
              {isPlaying ? "Playing 60s Elevator Brief" : "Listen to Founder Pitch"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Product vision, traction & funding ask
            </p>
          </div>
        </div>

        {/* Dynamic Equalizer Bars */}
        <div className="flex items-end gap-1 h-5 px-2 bg-emerald-100/40 dark:bg-emerald-950/40 rounded-lg py-1">
          <span
            className={cn(
              "w-1 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-1 h-4" : "h-1.5"
            )}
          />
          <span
            className={cn(
              "w-1 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-2 h-5" : "h-3"
            )}
          />
          <span
            className={cn(
              "w-1 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-3 h-3.5" : "h-2"
            )}
          />
          <span
            className={cn(
              "w-1 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-2 h-4.5" : "h-1.5"
            )}
          />
          <span
            className={cn(
              "w-1 rounded-full bg-emerald-600 transition-all",
              isPlaying ? "animate-sound-wave-1 h-3" : "h-1"
            )}
          />
        </div>
      </div>
    </div>
  );
}
