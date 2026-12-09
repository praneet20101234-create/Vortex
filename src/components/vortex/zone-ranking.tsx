"use client";
import * as React from "react";
import { Trophy, Sun, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-300" /> Zone Ranking
        </CardTitle>
        <CardDescription>Rooms ranked by wasted cooling. Fix from the top: the first 3 rooms hold most of the savings.</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wider text-slate-400">
              <th className="py-2 pr-2">#</th>
              <th className="py-2 pr-2">Zone</th>
              <th className="py-2 pr-2">Waste score</th>
              <th className="py-2 pr-2">Setpoint</th>
              <th className="py-2 pr-2">AC on</th>
              <th className="py-2 pr-2">Why</th>
              <th className="py-2 text-right">Fix worth / month</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((z, i) => {
              const worth = Math.round(z.kwhToday * 30 * (z.wasteScore / 100) * 0.35 * tariff);
              return (
                <tr key={z.id} className={cn("border-b border-slate-800/60", i < 3 && "bg-orange-500/5")}>
                  <td className="py-3 pr-2 font-bold text-slate-400">{i + 1}</td>
                  <td className="py-3 pr-2">
                    <div className="font-semibold text-white">
                      {z.id} · {z.name}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Sun className="h-3 w-3" /> faces {z.facing}
                    </div>
                  </td>
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={cn("h-full rounded-full", z.wasteScore > 65 ? "bg-red-500" : z.wasteScore > 40 ? "bg-amber-400" : "bg-cyan-400")}
                          style={{ width: `${z.wasteScore}%` }}
                        />
                      </div>
                      <span className="tabular-nums text-white">{z.wasteScore}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-2 tabular-nums text-white">{z.setpointC} °C</td>
                  <td className="py-3 pr-2">
                    <span className="inline-flex items-center gap-1 tabular-nums text-white">
                      <Clock className="h-3 w-3 text-slate-400" /> {z.hoursOn} h
                    </span>
                  </td>
                  <td className="py-3 pr-2 text-slate-300">{z.issue}</td>
                  <td className="py-3 text-right">
                    <Badge variant={i < 3 ? "heat" : "muted"}>AED {fmt(worth)}</Badge>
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
