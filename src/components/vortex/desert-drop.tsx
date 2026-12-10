"use client";
import * as React from "react";
import { NETWORK } from "@/lib/data";

export function DesertDrop() {
  const [litres, setLitres] = React.useState(NETWORK.litresSavedAtStart);
  React.useEffect(() => {
    const start = Date.now();
    const base = NETWORK.litresSavedAtStart;
    const id = setInterval(() => {
      // Sped up so the number visibly moves during a 3-minute demo.
      setLitres(base + ((Date.now() - start) / 1000) * NETWORK.litresPerSecond * 600);
    }, 250);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="text-right leading-tight" title="Desert Drop: desalinated water saved across pilot buildings since 5 Dec">
      <div className="label !text-[#8fb0bf]">Water saved since 5 Dec</div>
      <div className="num mt-1 text-[22px] font-semibold leading-none text-accent">
        {Math.floor(litres).toLocaleString("en-US")}
        <span className="unit">litres</span>
      </div>
    </div>
  );
}
