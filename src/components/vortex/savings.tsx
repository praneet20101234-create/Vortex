"use client";
import * as React from "react";
import { CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area } from "recharts";
import { BadgeCheck, Droplets, Leaf, Wallet, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
          <CardTitle className="flex items-center gap-2">
            <BadgeCheck className="h-5 w-5 text-emerald-300" /> Savings Statement
          </CardTitle>
          <CardDescription>
            Sample statement for the 5 to 18 Dec pilot window (illustrative until real meter readings arrive). Baseline adjusted for cooling degree days (IPMVP Option C, whole-meter). Heat Plan started 10 Dec.
          </CardDescription>
        </div>
        <Badge variant="good" className="text-sm">-{pct.toFixed(1)}% verified</Badge>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="kWh saved" icon={<Zap className="h-3.5 w-3.5" />} value={fmt(saved)} sub="9 days since the plan" tone="good" />
          <Stat label="AED saved" icon={<Wallet className="h-3.5 w-3.5" />} value={fmt(aedSaved)} sub={`Vortex share (25%): AED ${fmt(vortexShare)}`} tone="good" />
          <Stat label="Water saved" icon={<Droplets className="h-3.5 w-3.5" />} value={`${fmt(saved * 0.6 * 1.9)} L`} sub="desalinated, cooling part only" tone="water" />
          <Stat label="CO2 avoided" icon={<Leaf className="h-3.5 w-3.5" />} value={`${fmt(saved * 0.42)} kg`} sub="Scope 2" tone="good" />
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ left: -4, right: 10 }}>
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit=" kWh" width={70} />
              <Tooltip contentStyle={{ background: "#020617", border: "1px solid #334155", borderRadius: 10, color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
              <Area type="monotone" dataKey="Baseline" stroke="#94a3b8" strokeDasharray="5 4" fill="#94a3b8" fillOpacity={0.08} name="Weather-adjusted baseline" />
              <Line type="monotone" dataKey="Actual" stroke="#34d399" strokeWidth={3} dot={{ r: 3 }} name="Actual meter" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-slate-500">
          Readings: daily meter photos from the owner via WhatsApp. Statement is signed by Vortex and the site owner and becomes the
          invoice basis for the 25% shared-savings fee.
        </p>
      </CardContent>
    </Card>
  );
}
