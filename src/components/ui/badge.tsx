import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider", {
  variants: {
    variant: {
      default: "bg-accent-soft text-accent",
      heat: "bg-heat-soft text-heat",
      good: "bg-[#dfeadb] text-good",
      danger: "bg-heat-soft text-heat",
      muted: "bg-rule-2 text-ink-2",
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
