"use client";
import * as React from "react";
import { CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, Area } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { fmt } from "@/lib/utils";
import { useVortex } from "./store";
import { CHART } from "./power-plant";

export function SavingsStatement() {
  const { building } = useVortex();
  const avgCdd = building.cdd.reduce((s, c) => s + c, 0) / building.cdd.length;
  const data = building.baselineKwh.map((b, i) => {
    const adj = Math.round(b * (0.7 + 0.3 * (building.cdd[i] / avgCdd)));
    return { day: `Dec ${5 + i}`, Baseline: adj, Actual: building.actualKwh[i], plan: i >= 5 };
  });
  const after = data.filter((d) => d.plan);
  const saved = after.reduce((s, d) => s + (d.Baseline - d.Actual), 0);
  const baseSum = after.reduce((s, d) => s + d.Baseline, 0);
  const pct = (saved / baseSum) * 100;
  const dec = building.monthlyKwh[11];
  const tariff = dec.aed / dec.kwh;
  const aedSaved = saved * tariff;
  const vortexShare = aedSaved * 0.25;

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Savings statement</CardTitle>
          <CardDescription>
            Sample statement for the 5 to 18 Dec pilot window (illustrative until real meter readings arrive). Baseline adjusted for cooling degree days (IPMVP Option C, whole-meter). Heat Plan started 10 Dec.
          </CardDescription>
        </div>
        <div className="rounded-lg bg-mist px-5 py-3 text-right">
          <div className="label !text-ink-2">Change vs baseline</div>
          <div className="num mt-1 text-[34px] font-semibold leading-none text-good">
            −{pct.toFixed(1)}
            <span className="unit">%</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          <Stat label="Electricity saved" value={`${fmt(saved)} kWh`} sub="9 days since the plan" tone="good" />
          <Stat label="Money saved" value={`AED ${fmt(aedSaved)}`} sub={`Vortex share (25%): AED ${fmt(vortexShare)}`} tone="good" />
          <Stat label="Water saved" value={`${fmt(saved * 0.6 * 1.9)} litres`} sub="desalinated, cooling part only" tone="water" />
          <Stat label="CO₂ avoided" value={`${fmt(saved * 0.42)} kg`} sub="Scope 2" tone="good" />
        </div>
        <div>
          <div className="mb-3 flex flex-wrap gap-5 text-[13px] text-ink-2">
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-5 border-t-2 border-dashed border-midnight" /> Expected without Vortex (weather-adjusted)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-[3px] w-5 rounded-full bg-accent" /> Actual meter
            </span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ left: 0, right: 12, top: 18 }}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="day" stroke={CHART.grid} tick={CHART.tick} tickLine={false} tickMargin={8} interval={1} />
                <YAxis
                  stroke="transparent"
                  tick={CHART.tick}
                  tickLine={false}
                  unit=" kWh"
                  width={72}
                  domain={[(min: number) => Math.floor((min - 15) / 10) * 10, (max: number) => Math.ceil((max + 5) / 10) * 10]}
                />
                <Tooltip {...CHART.tooltip} cursor={{ stroke: "#20bfa9", strokeWidth: 1.5, strokeDasharray: "3 3" }} formatter={(v) => `${fmt(Number(v))} kWh`} />
                <ReferenceLine
                  x="Dec 10"
                  stroke="#0b7d6e"
                  strokeWidth={1.5}
                  label={{ value: "Heat Plan starts", position: "top", fill: "#0b7d6e", fontSize: 12, fontWeight: 600 }}
                />
                <Area isAnimationActive={false} type="monotone" dataKey="Baseline" stroke="#102b3f" strokeWidth={1.5} strokeDasharray="5 4" fill="#d9f0e9" fillOpacity={0.55} name="Expected" />
                <Line
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="Actual"
                  stroke="#20bfa9"
                  strokeWidth={3}
                  dot={{ r: 3.5, fill: "#20bfa9", stroke: "#fff", strokeWidth: 1.5 }}
                  activeDot={{ r: 5.5, fill: "#20bfa9", stroke: "#fff", strokeWidth: 2 }}
                  name="Actual"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        <p className="border-t border-rule-2 pt-4 text-[13px] leading-relaxed text-muted">
          Readings: daily meter photos from the owner via WhatsApp. Statement is signed by Vortex and the site owner and becomes the
          invoice basis for the 25% shared-savings fee.
        </p>
      </CardContent>
    </Card>
  );
}
