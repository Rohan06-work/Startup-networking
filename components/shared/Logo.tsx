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
          "relative flex items-center justify-center shrink-0 rounded-[28%] bg-blue-600 shadow-sm overflow-hidden",
          currentSize.box
        )}
      >
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className={cn("w-[50%] h-[50%] text-white", animate && "animate-logo-float")}
        >
          <path d="M 60 20 L 32 55 H 55 L 42 80 L 70 45 H 48 Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
 
      {/* Brand Text */}
      {!iconOnly && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1 leading-none">
            <span className={cn("font-display font-bold tracking-tight text-slate-900 dark:text-white", currentSize.text)}>
              StartupSync
            </span>
          </div>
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
