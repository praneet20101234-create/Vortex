"use client";
import * as React from "react";
import { fmt } from "@/lib/utils";

export function AnimatedNumber({ value, digits = 0, prefix = "", suffix = "" }: { value: number; digits?: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = React.useState(value);
  const from = React.useRef(value);
  React.useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 500);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = a + (value - a) * eased;
      setDisplay(v);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span className="tabular-nums">
      {prefix && <span className="unit-pre">{prefix.trim()}</span>}
      {fmt(display, digits)}
      {suffix && <span className="unit">{suffix.trim()}</span>}
    </span>
  );
}
