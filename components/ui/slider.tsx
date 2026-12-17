"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (values: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  name?: string;
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      className,
      value,
      defaultValue = [0],
      onValueChange,
      min = 0,
      max = 100,
      step = 1,
      disabled = false,
      name,
      ...props
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState<number[]>(
      isControlled ? value : defaultValue
    );

    const currentValues = isControlled ? value : internalValue;
    const currentValue = currentValues[0] ?? min;

    const percentage = Math.min(
      100,
      Math.max(0, ((currentValue - min) / (max - min)) * 100)
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVal = Number(e.target.value);
      const newValues = [newVal];
      if (!isControlled) {
        setInternalValue(newValues);
      }
      onValueChange?.(newValues);
    };

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex w-full touch-none select-none items-center py-2",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          className
        )}
        {...props}
      >
        {/* Track */}
        <div className="relative h-2 w-full grow overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          {/* Active Range Fill */}
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-75"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Visual Thumb */}
        <div
          className="pointer-events-none absolute block h-5 w-5 rounded-full border-2 border-emerald-600 bg-white dark:bg-slate-900 shadow-md ring-offset-background transition-transform duration-75 -translate-x-1/2"
          style={{ left: `${percentage}%` }}
        />

        {/* Accessible Range Input Overlay */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={currentValue}
          onChange={handleChange}
          disabled={disabled}
          name={name}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={currentValue}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    );
  }
);

Slider.displayName = "Slider";

export { Slider };
