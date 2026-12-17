"use client";

import { useRef, useCallback, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils/helpers";

interface InteractiveBentoCardProps {
  children: ReactNode;
  className?: string;
  gradientClassName?: string;
}

export function InteractiveBentoCard({ children, className, gradientClassName }: InteractiveBentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<{ left: number; top: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseEnter = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rectRef.current = { left: rect.left, top: rect.top };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (!rectRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      rectRef.current = { left: rect.left, top: rect.top };
    }
    coordsRef.current = {
      x: e.clientX - rectRef.current.left,
      y: e.clientY - rectRef.current.top,
    };

    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (!cardRef.current) return;
      cardRef.current.style.setProperty("--mouse-x", `${coordsRef.current.x}px`);
      cardRef.current.style.setProperty("--mouse-y", `${coordsRef.current.y}px`);
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    rectRef.current = null;
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative overflow-hidden rounded-[2.2rem] transition-[border-color,box-shadow,transform] duration-200 ease-out",
        "border border-border/80 bg-card/95 dark:bg-card/85 shadow-sm hover:shadow-2xl hover:-translate-y-1",
        "hover:border-blue-500/40 dark:hover:border-blue-500/50",
        className
      )}
    >
      {/* Soft Radial Spotlight Glow */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(520px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(59, 130, 246, 0.09), rgba(139, 92, 246, 0.04) 45%, transparent 70%)",
        }}
      />

      {/* Subtle Ambient Card Gradient */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-0 opacity-40 transition-opacity duration-200 group-hover:opacity-100",
          gradientClassName
        )}
      />

      {/* Top Subtle Glass Border Highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent" />

      {/* Card Content */}
      <div className="relative z-10 flex flex-col h-full justify-between">
        {children}
      </div>
    </div>
  );
}
