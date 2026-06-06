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
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5",
        lg: "h-12 px-8 py-3 text-base",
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
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
