"use client";

import { cn } from "@/lib/utils/helpers";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  animate?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Logo({ className, iconOnly = false, animate = true, size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: { box: "h-7 w-7", text: "text-lg", dot: "h-1.5 w-1.5" },
    md: { box: "h-9 w-9", text: "text-xl", dot: "h-2 w-2" },
    lg: { box: "h-11 w-11", text: "text-2xl", dot: "h-2.5 w-2.5" },
    xl: { box: "h-14 w-14", text: "text-4xl", dot: "h-3.5 w-3.5" }
  };

  const currentSize = sizeClasses[size];

  return (
    <div className={cn("flex items-center gap-2 select-none", className)}>
      {/* Minimalist Electric Blue Logo Symbol (StartupSync style) */}
      <div 
        className={cn(
          "relative flex items-center justify-center shrink-0 rounded-2xl bg-blue-600 shadow-md shadow-blue-500/20 overflow-hidden",
          currentSize.box
        )}
      >
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className={cn("w-[55%] h-[55%] text-white", animate && "animate-logo-pulse")}
        >
          <path d="M 60 15 L 28 55 H 55 L 40 85 L 75 45 H 48 Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
 
      {/* Brand Text (StartupSync lowercase bold wordmark with electric accent dot) */}
      {!iconOnly && (
        <div className="flex items-center gap-1 leading-none">
          <span className={cn("font-display font-black tracking-tight text-blue-600 dark:text-blue-500 lowercase", currentSize.text)}>
            startupsync
          </span>
          <span className={cn("rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse", currentSize.dot)} />
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes logo-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
        .animate-logo-pulse {
          animation: logo-pulse 3s infinite ease-in-out;
        }
      `}} />
    </div>
  );
}
