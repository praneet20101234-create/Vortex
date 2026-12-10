import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em]", {
  variants: {
    variant: {
      default: "bg-mist text-midnight",
      heat: "bg-heat-soft text-heat",
      good: "bg-mist text-good",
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
