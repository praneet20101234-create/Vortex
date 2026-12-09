import * as React from "react";
import { cn } from "@/lib/utils";

export function Stat({
  label,
  value,
  sub,
  icon,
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
  const toneCls = {
    default: "text-white",
    heat: "text-orange-300",
    good: "text-emerald-300",
    water: "text-sky-300",
  }[tone];
  return (
    <div className={cn("rounded-xl border border-slate-800 bg-slate-950/60 p-4", className)}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
        {icon}
        {label}
      </div>
      <div className={cn("mt-1 text-2xl font-extrabold tabular-nums", toneCls)}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-400">{sub}</div>}
    </div>
  );
}
