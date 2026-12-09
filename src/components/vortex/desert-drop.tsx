"use client";
import * as React from "react";
import { Droplet } from "lucide-react";
import { NETWORK } from "@/lib/data";

export function DesertDrop() {
  const [litres, setLitres] = React.useState(NETWORK.litresSavedAtStart);
  React.useEffect(() => {
    const start = Date.now();
    const base = NETWORK.litresSavedAtStart;
    const id = setInterval(() => {
      // Accelerated x60 so the counter visibly ticks during a demo.
      setLitres(base + ((Date.now() - start) / 1000) * NETWORK.litresPerSecond * 60 * 10);
    }, 100);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1.5" title="Desert Drop: desalinated water saved across all Vortex buildings since the pilot started">
      <Droplet className="h-4 w-4 animate-bounce fill-sky-400 text-sky-300" />
      <span className="text-xs font-medium uppercase tracking-wider text-sky-200">Desert Drop</span>
      <span className="font-mono text-sm font-bold tabular-nums text-white">
        {Math.floor(litres).toLocaleString("en-US")} L
      </span>
    </div>
  );
}
