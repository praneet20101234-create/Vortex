"use client";
import * as React from "react";
import { TriangleAlert, X } from "lucide-react";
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
    <div role="status" className="animate-in relative flex flex-col gap-4 rounded-lg border border-heat/25 bg-heat-soft/70 py-4 pl-5 pr-12 md:flex-row md:items-center">
      <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-heat/10 text-heat md:flex">
        <TriangleAlert className="h-5 w-5" />
      </span>
      <div className="flex-1">
        <div className="label !text-heat">Bill alert · 9 Dec</div>
        <div className="mt-1 text-[18px] leading-snug text-ink">
          December is running <span className="num font-semibold text-heat">AED {over.toLocaleString()}</span> over your usual bill.
        </div>
        <div className="mt-0.5 text-[14.5px] text-ink-2">
          Most of it is room {worst.id}, the {worst.name.toLowerCase()}: {worst.issue.charAt(0).toLowerCase() + worst.issue.slice(1)}.
        </div>
      </div>
      {onPlan && (
        <Button variant="heat" onClick={onPlan}>
          Send a fix on WhatsApp
        </Button>
      )}
      <button aria-label="Dismiss" className="absolute right-3 top-3 rounded-md p-1 text-muted transition-colors hover:bg-heat/10 hover:text-ink" onClick={() => setOpen(false)}>
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
