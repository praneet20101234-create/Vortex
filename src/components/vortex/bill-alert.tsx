"use client";
import * as React from "react";
import { X } from "lucide-react";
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
    <div className="relative flex flex-col gap-3 border border-heat/40 border-l-4 border-l-heat bg-heat-soft/60 px-5 py-4 md:flex-row md:items-center">
      <div className="flex-1">
        <div className="label !text-heat">Bill alert · 9 Dec</div>
        <div className="mt-0.5 text-[17px] text-ink">
          December is running <span className="num font-semibold text-heat">AED {over.toLocaleString()}</span> over your usual bill.
        </div>
        <div className="text-sm text-ink-2">
          Most of it is room {worst.id}, the {worst.name.toLowerCase()}: {worst.issue.charAt(0).toLowerCase() + worst.issue.slice(1)}.
        </div>
      </div>
      {onPlan && (
        <Button variant="heat" onClick={onPlan}>
          Send a fix on WhatsApp
        </Button>
      )}
      <button aria-label="Dismiss" className="absolute right-3 top-3 text-muted hover:text-ink" onClick={() => setOpen(false)}>
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
