import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-blue-600 text-white shadow hover:bg-blue-600/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        success:
          "border-transparent bg-emerald-600 text-white shadow hover:bg-emerald-600/90",
        warning:
          "border-transparent bg-amber-500 text-amber-950 font-bold shadow hover:bg-amber-500/90",
        destructive:
          "border-transparent bg-rose-600 text-white shadow hover:bg-rose-600/90",
        danger:
          "border-transparent bg-rose-600 text-white shadow hover:bg-rose-600/90",
        outline: "text-foreground border-border bg-transparent hover:bg-muted/30",
        gradient: "border-transparent bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs hover:opacity-95",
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
        <span className="mr-1.5 inline-flex h-1.5 w-1.5 rounded-full bg-current opacity-85" />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
