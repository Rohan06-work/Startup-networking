import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-blue-600 text-white shadow hover:bg-blue-600/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        success:
          "border-transparent bg-emerald-500 text-white shadow hover:bg-emerald-500/80 dark:bg-emerald-600 dark:hover:bg-emerald-600/80",
        warning:
          "border-transparent bg-amber-500 text-white shadow hover:bg-amber-500/80 dark:bg-amber-600 dark:hover:bg-amber-600/80",
        destructive:
          "border-transparent bg-rose-500 text-white shadow hover:bg-rose-500/80 dark:bg-rose-600 dark:hover:bg-rose-600/80",
        outline: "text-foreground border-border bg-transparent hover:bg-muted/30",
        gradient: "border-transparent bg-gradient-to-r from-blue-600 via-emerald-500 to-rose-500 text-white shadow-sm hover:opacity-90 shimmer",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px]",
        default: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, size, dot, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span className="mr-1.5 flex h-1.5 w-1.5 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current"></span>
        </span>
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
