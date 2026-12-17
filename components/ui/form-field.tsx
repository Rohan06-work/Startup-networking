"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & { required?: boolean }
>(({ className, children, required, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      "text-xs sm:text-sm font-semibold text-foreground/90 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-1",
      className
    )}
    {...props}
  >
    {children}
    {required && <span className="text-rose-500 font-bold">*</span>}
  </LabelPrimitive.Root>
));
Label.displayName = LabelPrimitive.Root.displayName;

interface FormFieldProps {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  description,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label required={required}>
          {label}
        </Label>
      )}
      {children}
      {description && !error && (
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
      )}
      {error && (
        <p className="text-xs font-semibold text-rose-500 animate-in fade-in-50 duration-200">
          {error}
        </p>
      )}
    </div>
  );
}

export { Label };
