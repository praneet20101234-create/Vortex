import * as React from "react";
import { cn } from "@/lib/utils";

/** Splits "4,318 kWh" / "AED 1,428" / "50%" so the unit can be set smaller than the figure. */
export function Figure({ value, className }: { value: React.ReactNode; className?: string }) {
  if (typeof value !== "string") return <span className={className}>{value}</span>;
  const pre = value.match(/^(AED)\s(.+)$/);
  if (pre)
    return (
      <span className={className}>
        <span className="unit-pre">{pre[1]}</span>
        {pre[2]}
      </span>
    );
  const post = value.match(/^([−\-+]?[\d.,]+)\s?(\D.*)$/);
  if (post)
    return (
      <span className={className}>
        {post[1]}
        <span className="unit">{post[2]}</span>
      </span>
    );
  return <span className={className}>{value}</span>;
}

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
    <div className={cn("border-l-2 border-rule-2 pl-4", className)}>
      <div className="label">{label}</div>
      <Figure value={value} className={cn("num mt-2 block text-[30px] font-semibold leading-none", toneCls)} />
      {sub && <div className="mt-2 text-[13px] leading-snug text-muted">{sub}</div>}
    </div>
  );
}
