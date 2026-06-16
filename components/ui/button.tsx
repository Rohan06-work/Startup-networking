import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold tracking-[-0.01em] ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/15 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985]",
  {
    variants: {
      variant: {
        default:
          "border border-blue-600 bg-blue-600 text-white shadow-[0_12px_24px_-18px_rgba(37,99,235,0.7)] hover:border-blue-700 hover:bg-blue-700 hover:shadow-[0_16px_30px_-20px_rgba(37,99,235,0.75)]",
        destructive:
          "border border-rose-600 bg-rose-600 text-white shadow-[0_12px_24px_-18px_rgba(225,29,72,0.7)] hover:bg-rose-700",
        outline:
          "border border-border bg-white dark:bg-card/50 text-foreground shadow-[0_8px_18px_-16px_rgba(15,23,42,0.25)] hover:border-blue-200 dark:hover:border-blue-900/60 hover:bg-blue-50/70 dark:hover:bg-blue-950/20 hover:text-blue-700 dark:hover:text-blue-400",
        secondary:
          "border border-transparent bg-secondary text-secondary-foreground hover:bg-slate-200/80 dark:hover:bg-slate-800",
        ghost: "text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        gradient: "relative overflow-hidden border-0 bg-gradient-to-r from-blue-600 via-emerald-500 to-rose-500 text-white shadow-[0_12px_28px_-18px_rgba(37,99,235,0.6)] hover:shadow-[0_16px_32px_-18px_rgba(37,99,235,0.7)] before:absolute before:inset-0 before:bg-gradient-to-r before:from-blue-700 before:via-emerald-600 before:to-rose-600 before:opacity-0 before:transition-opacity hover:before:opacity-100",
        glow: "border border-blue-500/30 bg-blue-600 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] hover:bg-blue-700",
        premium: "border border-white/10 bg-slate-900 text-white shadow-[0_12px_24px_-18px_rgba(0,0,0,0.5)] hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:border-slate-200 dark:hover:bg-slate-100",
        success: "border border-emerald-600 bg-emerald-600 text-white shadow-[0_12px_24px_-18px_rgba(16,185,129,0.7)] hover:bg-emerald-700 hover:border-emerald-700",
        danger: "border border-rose-500/80 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800 dark:hover:bg-rose-950/50"
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5",
        lg: "h-12 px-8 py-3 text-base",
        xl: "h-14 px-10 py-3.5 text-base rounded-2xl",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  pulse?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, pulse = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size, className }),
          loading && "opacity-80 pointer-events-none",
          pulse && "relative before:absolute before:inset-0 before:rounded-xl before:animate-pulse-ring before:pointer-events-none"
        )}
        ref={ref}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading ? (
          <>
            <svg className="mr-2 h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
