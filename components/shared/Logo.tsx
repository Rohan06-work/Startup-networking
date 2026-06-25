"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/helpers";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  animate?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Logo({ className, iconOnly = false, animate = true, size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: { box: "h-8 w-8", text: "text-base" },
    md: { box: "h-10 w-10", text: "text-xl" },
    lg: { box: "h-12 w-12", text: "text-2xl" },
    xl: { box: "h-16 w-16", text: "text-4xl" }
  };

  const currentSize = sizeClasses[size];

  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      {/* Premium Minimalist Brand Symbol */}
      <div 
        className={cn(
          "relative flex items-center justify-center shrink-0 rounded-xl bg-slate-950 dark:bg-zinc-950 border border-slate-800/40 dark:border-zinc-800/60 shadow-md overflow-hidden",
          currentSize.box
        )}
      >
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className={cn("w-[70%] h-[70%]", animate && "animate-logo-float")}
        >
          <defs>
            <linearGradient id="s-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" /> {/* Cyan */}
              <stop offset="50%" stopColor="#3b82f6" /> {/* Blue */}
              <stop offset="100%" stopColor="#8b5cf6" /> {/* Violet */}
            </linearGradient>
            
            <filter id="simple-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Glowing Shadow / Backdrop */}
          <path 
            d="M 32 32 C 32 20, 68 20, 68 42 C 68 58, 32 42, 32 58 C 32 80, 68 80, 68 68" 
            stroke="url(#s-gradient)" 
            strokeWidth="11" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            opacity="0.3"
            filter="url(#simple-glow)"
          />

          {/* Main S Monogram Path */}
          <path 
            d="M 32 32 C 32 20, 68 20, 68 42 C 68 58, 32 42, 32 58 C 32 80, 68 80, 68 68" 
            stroke="url(#s-gradient)" 
            strokeWidth="10" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />

          {/* Minimalist Terminal Nodes */}
          <circle cx="32" cy="32" r="3.5" fill="#ffffff" />
          <circle cx="68" cy="68" r="3.5" fill="#ffffff" />
        </svg>
      </div>

      {/* Brand Text */}
      {!iconOnly && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1 leading-none">
            <span className={cn("font-display font-extrabold tracking-tight text-slate-900 dark:text-zinc-100", currentSize.text)}>
              Startup<span className="text-cyan-500">Sync</span>
            </span>
          </div>
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500 mt-1 leading-none">
            Startup Network
          </span>
        </div>
      )}

      {/* Subtle floating animation */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes logo-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        .animate-logo-float {
          animation: logo-float 4s infinite ease-in-out;
        }
      `}} />
    </div>
  );
}
