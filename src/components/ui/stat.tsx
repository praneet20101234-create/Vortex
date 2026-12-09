import * as React from "react";
import { cn } from "@/lib/utils";

/** Number-first figure: small label, big tabular number, one line of context. */
export function Stat({
  label,
  value,
  sub,
  tone = "default",
  className,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "default" | "heat" | "good" | "water";
  className?: string;
}) {
  const toneCls = { default: "text-ink", heat: "text-heat", good: "text-good", water: "text-water" }[tone];
  return (
    <div className={cn("border-l border-rule pl-4", className)}>
      <div className="label">{label}</div>
      <div className={cn("num mt-1 text-[28px] font-medium leading-none", toneCls)}>{value}</div>
      {sub && <div className="mt-1.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}
