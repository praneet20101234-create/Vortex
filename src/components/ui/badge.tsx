import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    variant: {
      default: "bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/30",
      heat: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/30",
      good: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
      danger: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30",
      muted: "bg-slate-700/60 text-slate-300",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
