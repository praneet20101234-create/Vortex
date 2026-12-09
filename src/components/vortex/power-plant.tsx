"use client";
import * as React from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { fmt } from "@/lib/utils";
import { useVortex, useWhatIf } from "./store";
import { BillSurpriseAlert } from "./bill-alert";

export const CHART = {
  cooling: "#102b3f",
  other: "#d9f0e9",
  otherStroke: "#8cc9b8",
  grid: "#e3f0ec",
  axis: "#5f7682",
  tooltip: {
    contentStyle: { background: "#ffffff", border: "1px solid #c6ded6", borderRadius: 2, color: "#102b3f", fontSize: 12 },
    labelStyle: { color: "#5f7682" },
  },
  tick: { fontSize: 11, fill: "#5f7682", fontFamily: "var(--font-plex-mono)" },
};

function Key({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-2">
      <span className="h-2.5 w-2.5 border border-[#8cc9b8]" style={{ background: color }} />
      {label}
    </span>
  );
}

export function PowerPlantView() {
  const { building } = useVortex();
  const w = useWhatIf();
  const peakHour = building.hourlyKw.reduce((a, h) => (h.cooling + h.base > a.cooling + a.base ? h : a));
  const peak = peakHour.cooling + peakHour.base;
  const dailyKwh = building.hourlyKw.reduce((s, h) => s + h.cooling + h.base, 0);
  const coolingDaily = building.hourlyKw.reduce((s, h) => s + h.cooling, 0);
  const annual = building.monthlyKwh.reduce((s, m) => s + m.kwh, 0);
  const annualAed = building.monthlyKwh.reduce((s, m) => s + m.aed, 0);

  return (
    <div className="space-y-6">
      <BillSurpriseAlert />
      <Card className="border-mist bg-mist">
        <CardContent className="grid grid-cols-2 gap-y-5 py-5 lg:grid-cols-4">
          <Stat label="Peak today" value={`${fmt(peak, 1)} kW`} sub={`at ${peakHour.hour}`} tone="heat" />
          <Stat label="Cooling today" value={`${Math.round((coolingDaily / dailyKwh) * 100)}%`} sub={`${fmt(coolingDaily)} of ${fmt(dailyKwh)} kWh`} />
          <Stat label="Last 12 months" value={`${fmt(annual / 1000, 1)} MWh`} sub={`AED ${fmt(annualAed)}`} />
          <Stat label="Water behind the AC" value={`${fmt((w.coolingKwh * 1.9) / 1000, 1)} m³`} sub="this month, desalinated" tone="water" />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Today, hour by hour</CardTitle>
            <CardDescription>Every kilowatt here has to be generated, and most of it comes from plants that also desalinate water.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex gap-4">
              <Key color={CHART.cooling} label="Cooling" />
              <Key color={CHART.other} label="Lights, plugs, kitchen" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={building.hourlyKw} margin={{ left: -12, right: 8, top: 4 }}>
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="hour" tick={CHART.tick} stroke={CHART.grid} interval={3} />
                  <YAxis tick={CHART.tick} stroke={CHART.grid} unit=" kW" />
                  <Tooltip {...CHART.tooltip} />
                  <Area isAnimationActive={false} type="monotone" dataKey="base" name="Other" stackId="1" stroke={CHART.otherStroke} fill={CHART.other} fillOpacity={1} />
                  <Area isAnimationActive={false} type="monotone" dataKey="cooling" name="Cooling" stackId="1" stroke={CHART.cooling} fill={CHART.cooling} fillOpacity={0.9} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Twelve months of bills</CardTitle>
            <CardDescription>Summer is mostly air conditioning. Winter is when it is cheapest to fix.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-2 flex gap-4">
              <Key color={CHART.cooling} label="Cooling kWh" />
              <Key color={CHART.other} label="Everything else" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={building.monthlyKwh.map((m) => ({
                    month: m.month,
                    Cooling: Math.round((m.kwh * m.coolingPct) / 100),
                    Other: Math.round((m.kwh * (100 - m.coolingPct)) / 100),
                  }))}
                  margin={{ left: -4, right: 8, top: 4 }}
                >
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="month" tick={CHART.tick} stroke={CHART.grid} />
                  <YAxis tick={CHART.tick} stroke={CHART.grid} />
                  <Tooltip {...CHART.tooltip} cursor={{ fill: "#e3f0ec" }} />
                  <Bar isAnimationActive={false} dataKey="Other" stackId="a" fill={CHART.other} stroke={CHART.otherStroke} />
                  <Bar isAnimationActive={false} dataKey="Cooling" stackId="a" fill={CHART.cooling} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
