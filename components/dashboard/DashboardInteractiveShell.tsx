"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Lightweight mouse-spotlight shell.
 * Caches bounding coordinates on pointer enter and throttles DOM variable
 * updates via requestAnimationFrame to prevent layout thrashing and frame drops.
 */
export function DashboardInteractiveShell({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<{ left: number; top: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const enabledRef = useRef(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const finePointer = window.matchMedia?.("(pointer: fine)")?.matches;
    enabledRef.current = !reducedMotion && finePointer !== false;

    const invalidateRect = () => {
      rectRef.current = null;
    };
    window.addEventListener("resize", invalidateRect, { passive: true });
    return () => {
      window.removeEventListener("resize", invalidateRect);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseEnter = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabledRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    rectRef.current = { left: rect.left, top: rect.top };
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "1";
    }
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = "0";
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabledRef.current) return;
    if (!rectRef.current && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      rectRef.current = { left: rect.left, top: rect.top };
    }
    const rect = rectRef.current;
    if (!rect) return;

    pointerPosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (!spotlightRef.current) return;
      spotlightRef.current.style.setProperty("--mouse-x", `${pointerPosRef.current.x}px`);
      spotlightRef.current.style.setProperty("--mouse-y", `${pointerPosRef.current.y}px`);
    });
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-screen overflow-x-clip group/dashboard"
    >
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(680px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(59,130,246,0.055), transparent 75%)",
        }}
      />
      {children}
    </div>
  );
}
