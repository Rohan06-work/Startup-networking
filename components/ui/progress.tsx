import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0-100
  max?: number;
  variant?: "default" | "gradient" | "success" | "warning";
  size?: "sm" | "default" | "lg";
  showLabel?: boolean;
  animated?: boolean; // shimmer animation
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value = 0,
      max = 100,
      variant = "default",
      size = "default",
      showLabel = false,
      animated = false,
      ...props
    },
    ref
  ) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    const sizeClasses = {
      sm: "h-1.5",
      default: "h-2.5",
      lg: "h-4",
    };

    const variantBarClasses = {
      default: "bg-blue-600 dark:bg-blue-500",
      success: "bg-emerald-500",
      warning: "bg-amber-500",
      gradient: "bg-gradient-to-r from-blue-600 via-emerald-500 to-rose-500",
    };

    // If variant is gradient and we want dynamic color transitions, we can do it via CSS or use the gradient class.
    // Let's implement a standard css transition for width.
    return (
      <div className={cn("w-full", className)} ref={ref} {...props}>
        <div className="flex items-center justify-between mb-1.5">
          {showLabel && (
            <span className="text-xs font-semibold text-muted-foreground ml-auto">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
        <div className={cn("w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative", sizeClasses[size])}>
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out relative",
              variantBarClasses[variant],
              animated && "shimmer"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }
);
Progress.displayName = "Progress";

interface CircularProgressProps extends React.HTMLAttributes<SVGSVGElement> {
  value: number;
  size?: number; // diameter in px
  strokeWidth?: number;
  variant?: "default" | "gradient";
  showLabel?: boolean;
}

const CircularProgress = React.forwardRef<SVGSVGElement, CircularProgressProps>(
  (
    {
      className,
      value = 0,
      size = 60,
      strokeWidth = 6,
      variant = "default",
      showLabel = false,
      ...props
    },
    ref
  ) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;

    return (
      <div className="inline-flex items-center justify-center relative" style={{ width: size, height: size }}>
        <svg
          ref={ref}
          className={cn("transform -rotate-90", className)}
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          {...props}
        >
          {/* Background circle */}
          <circle
            className="text-slate-100 dark:text-slate-800"
            stroke="currentColor"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Foreground circle */}
          <circle
            className={cn(
              "transition-all duration-500 ease-out",
              variant === "default" ? "text-blue-600 dark:text-blue-500" : "stroke-blue-600"
            )}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: strokeDashoffset,
              ...(variant === "gradient" && {
                stroke: "url(#circular-progress-grad)",
              }),
            }}
            stroke="currentColor"
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {variant === "gradient" && (
            <defs>
              <linearGradient id="circular-progress-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="50%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#f43f5e" />
              </linearGradient>
            </defs>
          )}
        </svg>
        {showLabel && (
          <span className="absolute text-xs font-bold text-foreground">
            {Math.round(value)}%
          </span>
        )}
      </div>
    );
  }
);
CircularProgress.displayName = "CircularProgress";

export { Progress, CircularProgress };
