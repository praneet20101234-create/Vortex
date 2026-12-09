"use client";
import * as React from "react";
import { CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { fmt } from "@/lib/utils";
import { useVortex } from "./store";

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
        <div className="text-right"><div className="label">Change vs baseline</div><div className="num text-[28px] font-medium text-good">−{pct.toFixed(1)}%</div></div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-y-5 lg:grid-cols-4">
          <Stat label="kWh saved" value={fmt(saved)} sub="9 days since the plan" tone="good" />
          <Stat label="AED saved" value={fmt(aedSaved)} sub={`Vortex share (25%): AED ${fmt(vortexShare)}`} tone="good" />
          <Stat label="Water saved" value={`${fmt(saved * 0.6 * 1.9)} L`} sub="desalinated, cooling part only" tone="water" />
          <Stat label="CO2 avoided" value={`${fmt(saved * 0.42)} kg`} sub="Scope 2" tone="good" />
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ left: -4, right: 10 }}>
              <CartesianGrid stroke="#e9e2d5" vertical={false} />
              <XAxis dataKey="day" stroke="#ddd4c4" tick={{ fontSize: 11, fill: "#7a7064" }} />
              <YAxis stroke="#ddd4c4" tick={{ fontSize: 11, fill: "#7a7064" }} unit=" kWh" width={70} />
              <Tooltip contentStyle={{ background: "#fbf9f4", border: "1px solid #ddd4c4", borderRadius: 2, color: "#1d1a16", fontSize: 12 }} />
              <Legend wrapperStyle={{ color: "#3d372f", fontSize: 12 }} />
              <Area isAnimationActive={false} type="monotone" dataKey="Baseline" stroke="#7a7064" strokeDasharray="5 4" fill="#7a7064" fillOpacity={0.06} name="Weather-adjusted baseline" />
              <Line isAnimationActive={false} type="monotone" dataKey="Actual" stroke="#0e4f52" strokeWidth={2.5} dot={{ r: 2.5, fill: "#0e4f52" }} name="Actual meter" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-muted">
          Readings: daily meter photos from the owner via WhatsApp. Statement is signed by Vortex and the site owner and becomes the
          invoice basis for the 25% shared-savings fee.
        </p>
      </CardContent>
    </Card>
  );
}
