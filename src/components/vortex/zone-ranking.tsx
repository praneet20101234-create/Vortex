"use client";
import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, fmt } from "@/lib/utils";
import { useVortex } from "./store";

export function ZoneRanking() {
  const { building } = useVortex();
  const dec = building.monthlyKwh[11];
  const tariff = dec.aed / dec.kwh;
  const ranked = [...building.zones].sort((a, z) => z.wasteScore - a.wasteScore);
  const worthOf = (z: (typeof ranked)[number]) => Math.round(z.kwhToday * 30 * (z.wasteScore / 100) * 0.35 * tariff);
  const top3 = ranked.slice(0, 3).reduce((s, z) => s + worthOf(z), 0);
  const all = ranked.reduce((s, z) => s + worthOf(z), 0);
  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-end justify-between gap-4">
        <div>
          <CardTitle>Rooms, worst first</CardTitle>
          <CardDescription className="mt-1.5">Ranked by how much cooling is wasted. The top three usually hold most of the savings.</CardDescription>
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
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">
              <th className="w-10 py-2.5 pr-2">#</th>
              <th className="py-2.5 pr-4">Room</th>
              <th className="py-2.5 pr-4">Waste</th>
              <th className="py-2.5 pr-4">Setpoint</th>
              <th className="py-2.5 pr-4">AC on</th>
              <th className="py-2.5 pr-4">Why</th>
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
                      Room {z.id} · faces {({ N: "north", S: "south", E: "east", W: "west" } as Record<string, string>)[z.facing] ?? z.facing}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-rule-2">
                        <div
                          className={cn("h-full rounded-full", z.wasteScore > 65 ? "bg-heat" : z.wasteScore > 40 ? "bg-[#dcae94]" : "bg-accent")}
                          style={{ width: `${z.wasteScore}%` }}
                        />
                      </div>
                      <span className="num w-6 font-medium text-ink">{z.wasteScore}</span>
                    </div>
                  </td>
                  <td className="num py-3.5 pr-4 text-ink">{z.setpointC} °C</td>
                  <td className="py-3.5 pr-4">
                    <span className="num text-ink">
                      {z.hoursOn} h
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-[14.5px] text-ink-2">{z.issue}</td>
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
