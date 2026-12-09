"use client";
import * as React from "react";
import { BellRing, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVortex } from "./store";

export function BillSurpriseAlert({ onPlan }: { onPlan?: () => void }) {
  const { building } = useVortex();
  const [open, setOpen] = React.useState(true);
  if (!open) return null;
  const dec = building.monthlyKwh[11];
  const worst = [...building.zones].sort((a, z) => z.wasteScore - a.wasteScore)[0];
  const over = Math.round(dec.aed * 0.19);
  return (
    <div className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-orange-500/40 bg-gradient-to-r from-orange-500/20 via-rose-500/10 to-transparent p-4 md:flex-row md:items-center">
      <span className="absolute inset-y-0 left-0 w-1 bg-orange-500" />
      <div className="flex h-11 w-11 shrink-0 animate-pulse items-center justify-center rounded-full bg-orange-500/20">
        <BellRing className="h-5 w-5 text-orange-300" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-bold uppercase tracking-wider text-orange-300">Bill Surprise Alert</div>
        <div className="text-base font-semibold text-white md:text-lg">
          December is tracking <span className="text-orange-300">AED {over.toLocaleString()} above</span> your normal bill.
        </div>
        <div className="text-sm text-slate-300">
          Cause: {worst.id} {worst.name}. {worst.issue}. Caught 3 weeks before the bill arrives.
        </div>
      </div>
      {onPlan && (
        <Button variant="heat" onClick={onPlan}>
          Fix it with a Heat Plan
        </Button>
      )}
      <button aria-label="Dismiss" className="absolute right-3 top-3 text-slate-400 hover:text-white" onClick={() => setOpen(false)}>
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
