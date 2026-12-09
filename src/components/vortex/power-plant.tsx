"use client";
import * as React from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Factory, Gauge, Snowflake, Zap, Droplets } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { fmt } from "@/lib/utils";
import { useVortex, useWhatIf } from "./store";
import { BillSurpriseAlert } from "./bill-alert";

const tooltipStyle = {
  contentStyle: { background: "#020617", border: "1px solid #334155", borderRadius: 10, color: "#fff" },
  labelStyle: { color: "#94a3b8" },
};

export function PowerPlantView() {
  const { building } = useVortex();
  const w = useWhatIf();
  const peak = Math.max(...building.hourlyKw.map((h) => h.cooling + h.base));
  const dailyKwh = building.hourlyKw.reduce((s, h) => s + h.cooling + h.base, 0);
  const coolingDaily = building.hourlyKw.reduce((s, h) => s + h.cooling, 0);
  // Desal plants use ~4 kWh per m3 for RO; we show the inverse link: homes per plant-hour equivalent
  const annual = building.monthlyKwh.reduce((s, m) => s + m.kwh, 0);

  return (
    <div className="space-y-5">
      <BillSurpriseAlert />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Peak load today" icon={<Gauge className="h-3.5 w-3.5" />} value={`${fmt(peak, 1)} kW`} sub="at 15:00, sun on west façade" tone="heat" />
        <Stat label="Cooling share" icon={<Snowflake className="h-3.5 w-3.5" />} value={`${Math.round((coolingDaily / dailyKwh) * 100)}%`} sub={`${fmt(coolingDaily)} of ${fmt(dailyKwh)} kWh today`} />
        <Stat label="Annual use" icon={<Zap className="h-3.5 w-3.5" />} value={`${fmt(annual / 1000, 0)} MWh`} sub={`AED ${fmt(building.monthlyKwh.reduce((s, m) => s + m.aed, 0))}/yr`} />
        <Stat label="Water in your AC" icon={<Droplets className="h-3.5 w-3.5" />} tone="water" value={`${fmt((w.coolingKwh * 1.9) / 1000, 1)} m³`} sub="desalinated, this month" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Factory className="h-5 w-5 text-orange-300" /> Your building as a power plant
            </CardTitle>
            <CardDescription>Every kW here is a kW a gas turbine and a desal plant must run for. Today, hour by hour.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={building.hourlyKw} margin={{ left: -10, right: 10 }}>
                <defs>
                  <linearGradient id="cool" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0.15} />
                  </linearGradient>
                  <linearGradient id="base" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e293b" vertical={false} />
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} interval={3} />
                <YAxis stroke="#94a3b8" fontSize={11} unit=" kW" />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
                <Area type="monotone" dataKey="base" name="Lights, plugs, kitchen" stackId="1" stroke="#22d3ee" fill="url(#base)" />
                <Area type="monotone" dataKey="cooling" name="Cooling" stackId="1" stroke="#f97316" fill="url(#cool)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>12 months of bills</CardTitle>
            <CardDescription>Cooling drives the summer spike. Winter is the cheap month to fix it.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={building.monthlyKwh.map((m) => ({
                  month: m.month,
                  Cooling: Math.round((m.kwh * m.coolingPct) / 100),
                  Other: Math.round((m.kwh * (100 - m.coolingPct)) / 100),
                }))}
                margin={{ left: -4, right: 10 }}
              >
                <CartesianGrid stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip {...tooltipStyle} cursor={{ fill: "#1e293b" }} />
                <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
                <Bar dataKey="Other" stackId="a" fill="#22d3ee" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Cooling" stackId="a" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
