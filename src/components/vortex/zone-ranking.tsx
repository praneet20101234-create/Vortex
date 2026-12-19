"use client";
import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, fmt } from "@/lib/utils";
import { useVortex } from "./store";

export function ZoneRanking() {
  const { building } = useVortex();
  const dec = building.monthlyKwh[11];
  // Same total as the home page: the three actions recover 23% of the cooling bill, split by each room's waste.
  const raw = (z: (typeof building.zones)[number]) => z.kwhToday * (z.wasteScore / 100);
  const rawSum = building.zones.reduce((s, z) => s + raw(z), 0);
  const wasted = ((dec.aed * dec.coolingPct) / 100) * 0.23;
  const worthOf = (z: (typeof building.zones)[number]) => Math.round((wasted * raw(z)) / rawSum);
  const ranked = [...building.zones].sort((a, z) => worthOf(z) - worthOf(a));
  const top3 = ranked.slice(0, 3).reduce((s, z) => s + worthOf(z), 0);
  const all = ranked.reduce((s, z) => s + worthOf(z), 0);
  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-end justify-between gap-4">
        <div>
          <CardTitle>Rooms, worst first</CardTitle>
          <CardDescription className="mt-1.5">Ranked by what fixing them is worth each month. The top three hold most of it.</CardDescription>
        </div>
        <div className="text-right">
          <div className="label">Top three, per month</div>
          <div className="num mt-1.5 text-[30px] font-semibold leading-none text-heat">
            <span className="unit-pre">AED</span>
            {fmt(top3)}
          </div>
          <div className="mt-1 text-[13px] text-muted">{Math.round((top3 / all) * 100)}% of what can be saved</div>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">
              <th className="w-10 py-2.5 pr-2">#</th>
              <th className="py-2.5 pr-4">Room</th>
              <th className="py-2.5 pr-4">What is wrong</th>
              <th className="py-2.5 text-right">Worth fixing / month</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((z, i) => {
              const worth = worthOf(z);
              return (
                <tr key={z.id} className={cn("border-b border-rule-2 transition-colors duration-150 last:border-0", i < 3 ? "bg-heat-soft/40 hover:bg-heat-soft/80" : "hover:bg-mist/50")}>
                  <td className="py-3.5 pr-2 pl-1">
                    <span className={cn("num flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold", i < 3 ? "bg-heat text-paper" : "bg-rule-2 text-ink-2")}>{i + 1}</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="text-[15px] font-semibold text-ink">
                      {z.name}
                    </div>
                    <div className="text-[13px] text-muted">
                      Room {z.id}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-[14.5px] text-ink-2">{z.issue === "Normal" ? "Nothing to fix" : z.issue}</td>
                  <td className="py-3.5 pr-1 text-right">
                    <span className={cn("num text-[15px]", i < 3 ? "font-semibold text-heat" : "text-ink-2")}><span className="mr-1 text-[12px] font-medium opacity-70">AED</span>{fmt(worth)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
