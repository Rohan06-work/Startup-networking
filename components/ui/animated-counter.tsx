"use client";

import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedCounterProps {
  value: number;
  duration?: number; // ms, default 1000
  format?: "number" | "percentage" | "currency";
  prefix?: string;
  suffix?: string;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function AnimatedCounter({
  value,
  duration = 1000,
  format = "number",
  prefix = "",
  suffix = "",
  trend,
  className,
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const elementRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  useEffect(() => {
    if (value === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          animateValue();
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [value, duration]);

  const animateValue = () => {
    const start = 0;
    const end = value;
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic formula
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = start + easeProgress * (end - start);

      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(step);
  };

  const formatValue = (val: number) => {
    const rounded = Math.round(val * 100) / 100;
    
    let formatted = "";
    if (format === "currency") {
      formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: val % 1 === 0 ? 0 : 2,
      }).format(rounded);
    } else if (format === "percentage") {
      formatted = `${rounded.toLocaleString(undefined, { maximumFractionDigits: 2 })}%`;
    } else {
      formatted = rounded.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }

    return `${prefix}${formatted}${suffix}`;
  };

  return (
    <div ref={elementRef} className={cn("inline-flex items-center gap-1.5 font-display", className)}>
      <span className="animate-counter-up tabular-nums">
        {formatValue(displayValue)}
      </span>
      {trend && (
        <span
          className={cn(
            "inline-flex items-center text-xs font-semibold rounded-full px-1.5 py-0.5",
            trend === "up" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            trend === "down" && "bg-rose-500/10 text-rose-600 dark:text-rose-400",
            trend === "neutral" && "bg-slate-500/10 text-slate-600 dark:text-slate-400"
          )}
        >
          {trend === "up" && <ArrowUpRight className="h-3 w-3 mr-0.5" />}
          {trend === "down" && <ArrowDownRight className="h-3 w-3 mr-0.5" />}
          {trend === "neutral" && <Minus className="h-3 w-3 mr-0.5" />}
          {trend.toUpperCase()}
        </span>
      )}
    </div>
  );
}
