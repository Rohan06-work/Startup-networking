"use client";

import { useRef, useState, useCallback, type ReactNode } from "react";
import { cn } from "@/lib/utils/helpers";

interface InteractiveBentoCardProps {
  children: ReactNode;
  className?: string;
  gradientClassName?: string;
}

export function InteractiveBentoCard({ children, className, gradientClassName }: InteractiveBentoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Spotlight glow position
    cardRef.current.style.setProperty("--mouse-x", `${x}px`);
    cardRef.current.style.setProperty("--mouse-y", `${y}px`);

    // Border glow angle — traces the perimeter based on cursor position
    const angle = Math.atan2(y - centerY, x - centerX) * (180 / Math.PI);
    cardRef.current.style.setProperty("--border-angle", `${angle + 90}deg`);

    // 3D tilt (max 5deg for stronger depth feel)
    const rotateY = ((x - centerX) / centerX) * 5;
    const rotateX = ((centerY - y) / centerY) * 5;
    cardRef.current.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "glow-card-container relative overflow-hidden transition-all duration-500 ease-out",
        "bg-white/50 dark:bg-zinc-900/40 backdrop-blur-2xl border border-white/40 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.12)]",
        isHovered && "gradient-border shadow-2xl shadow-blue-500/10 dark:shadow-blue-900/20",
        className,
      )}
      style={{ willChange: 'transform' }}
    >
      {/* Animated border glow that follows cursor angle */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-500",
          isHovered ? "opacity-100" : "opacity-0",
        )}
        style={{
          background: isHovered
            ? `conic-gradient(from var(--border-angle, 0deg) at 50% 50%, transparent 0%, rgba(99,102,241,0.4) 10%, rgba(59,130,246,0.5) 20%, transparent 40%)`
            : undefined,
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          padding: "1.5px",
        }}
      />

      {/* Vivid spotlight glow — larger radial gradient */}
      <div
        className={cn(
          "glow-card-bg pointer-events-none transition-opacity duration-300",
          isHovered ? "opacity-100" : "opacity-0",
          gradientClassName,
        )}
        style={{
          background: isHovered
            ? "radial-gradient(700px circle at var(--mouse-x) var(--mouse-y), rgba(59,130,246,0.18), rgba(139,92,246,0.10) 40%, transparent 70%)"
            : undefined,
        }}
      />

      {/* Diagonal shine sweep on hover */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10",
          isHovered ? "animate-shine-sweep" : "opacity-0",
        )}
        style={{
          background:
            "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.06) 45%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 55%, transparent 60%)",
          backgroundSize: "200% 100%",
        }}
      />

      {children}
    </div>
  );
}
