"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Two-to-four way switch, used for owner / tenant style choices. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-lg border border-rule bg-sand p-1", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-md px-3.5 py-1.5 text-[13.5px] font-medium transition-[background-color,color,box-shadow] duration-150",
              on ? "bg-paper text-midnight shadow-[0_1px_3px_rgba(16,43,63,0.16)]" : "text-muted hover:text-ink"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
