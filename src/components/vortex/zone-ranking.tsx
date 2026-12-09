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
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rooms, worst first</CardTitle>
        <CardDescription>Ranked by how much cooling is wasted. The top three usually hold most of the savings.</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-xs uppercase tracking-wider text-muted">
              <th className="py-2 pr-2">#</th>
              <th className="py-2 pr-2">Zone</th>
              <th className="py-2 pr-2">Waste</th>
              <th className="py-2 pr-2">Setpoint</th>
              <th className="py-2 pr-2">AC on</th>
              <th className="py-2 pr-2">Why</th>
              <th className="py-2 text-right">Worth fixing / month</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((z, i) => {
              const worth = Math.round(z.kwhToday * 30 * (z.wasteScore / 100) * 0.35 * tariff);
              return (
                <tr key={z.id} className={cn("border-b border-rule", i < 3 && "bg-heat-soft/40")}>
                  <td className="py-3 pr-2 font-bold text-muted">{i + 1}</td>
                  <td className="py-3 pr-2">
                    <div className="font-semibold text-ink">
                      {z.id} · {z.name}
                    </div>
                    <div className="text-xs text-muted">
                      faces {z.facing}
                    </div>
                  </td>
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 bg-rule-2">
                        <div
                          className={cn("h-full", z.wasteScore > 65 ? "bg-heat" : z.wasteScore > 40 ? "bg-[#d6a465]" : "bg-[#8aa5a3]")}
                          style={{ width: `${z.wasteScore}%` }}
                        />
                      </div>
                      <span className="num text-ink">{z.wasteScore}</span>
                    </div>
                  </td>
                  <td className="num py-3 pr-2 text-ink">{z.setpointC} °C</td>
                  <td className="py-3 pr-2">
                    <span className="num text-ink">
                      {z.hoursOn} h
                    </span>
                  </td>
                  <td className="py-3 pr-2 text-ink-2">{z.issue}</td>
                  <td className="py-3 text-right">
                    <span className={cn("num", i < 3 ? "font-semibold text-heat" : "text-ink-2")}>AED {fmt(worth)}</span>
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
