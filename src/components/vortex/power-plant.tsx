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
    contentStyle: {
      background: "#ffffff",
      border: "1px solid #c6ded6",
      borderRadius: 8,
      color: "#102b3f",
      fontSize: 13,
      fontFamily: "var(--font-plex-sans)",
      boxShadow: "0 12px 28px -14px rgba(16,43,63,0.35)",
      padding: "8px 12px",
    },
    labelStyle: { color: "#5f7682", fontWeight: 600, marginBottom: 4 },
    itemStyle: { padding: 0, fontVariantNumeric: "tabular-nums" },
  },
  tick: { fontSize: 12, fill: "#5f7682", fontFamily: "var(--font-plex-sans)" },
};

function Key({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-ink-2">
      <span className="h-3 w-3 rounded-[3px] border border-[#8cc9b8]" style={{ background: color }} />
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
      <Card className="border-[#c4e6da] bg-mist">
        <CardContent className="grid grid-cols-2 gap-x-4 gap-y-6 py-6 lg:grid-cols-4">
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
            <CardDescription>Most of this power comes from plants that also make the drinking water.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex gap-5">
              <Key color={CHART.cooling} label="Cooling" />
              <Key color={CHART.other} label="Lights, plugs, kitchen" />
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={building.hourlyKw} margin={{ left: 0, right: 8, top: 4 }}>
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="hour" tick={CHART.tick} stroke={CHART.grid} tickLine={false} interval={3} tickMargin={8} />
                  <YAxis tick={CHART.tick} stroke="transparent" tickLine={false} unit=" kW" width={56} />
                  <Tooltip {...CHART.tooltip} cursor={{ stroke: "#20bfa9", strokeWidth: 1.5, strokeDasharray: "3 3" }} formatter={(v) => `${Number(v).toFixed(1)} kW`} />
                  <Area isAnimationActive={false} type="monotone" dataKey="base" name="Other" stackId="1" stroke={CHART.otherStroke} fill={CHART.other} fillOpacity={1} />
                  <Area isAnimationActive={false} type="monotone" dataKey="cooling" name="Cooling" stackId="1" stroke={CHART.cooling} strokeWidth={1.5} fill={CHART.cooling} fillOpacity={0.88} activeDot={{ r: 4, fill: "#20bfa9", stroke: "#fff", strokeWidth: 2 }} />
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
            <div className="mb-3 flex gap-5">
              <Key color={CHART.cooling} label="Cooling" />
              <Key color={CHART.other} label="Everything else" />
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={building.monthlyKwh.map((m) => ({
                    month: m.month,
                    Cooling: Math.round((m.kwh * m.coolingPct) / 100),
                    Other: Math.round((m.kwh * (100 - m.coolingPct)) / 100),
                  }))}
                  margin={{ left: 0, right: 8, top: 4 }}
                >
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="month" tick={CHART.tick} stroke={CHART.grid} tickLine={false} tickMargin={8} />
                  <YAxis tick={CHART.tick} stroke="transparent" tickLine={false} width={56} tickFormatter={(v) => `${Number(v) / 1000}k`} />
                  <Tooltip {...CHART.tooltip} cursor={{ fill: "#e3f0ec", opacity: 0.7 }} formatter={(v) => `${fmt(Number(v))} kWh`} />
                  <Bar isAnimationActive={false} dataKey="Other" stackId="a" fill={CHART.other} stroke={CHART.otherStroke} />
                  <Bar isAnimationActive={false} dataKey="Cooling" stackId="a" fill={CHART.cooling} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
