"use client";
import * as React from "react";
import { FileCheck2, Printer, ShieldCheck, Droplets, Leaf, Waves, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { fmt } from "@/lib/utils";
import { FACTORS } from "@/lib/factors";
import { useVortex } from "./store";

export function Ledger() {
  const { building } = useVortex();
  const rows = building.monthlyKwh.map((m) => {
    const cooling = (m.kwh * m.coolingPct) / 100;
    const water = cooling * FACTORS.waterLitresPerKwh;
    return {
      ...m,
      co2: m.kwh * FACTORS.co2KgPerKwh,
      water,
      brine: water * FACTORS.brineLitresPerLitre,
    };
  });
  const tot = rows.reduce(
    (s, r) => ({ kwh: s.kwh + r.kwh, aed: s.aed + r.aed, co2: s.co2 + r.co2, water: s.water + r.water, brine: s.brine + r.brine }),
    { kwh: 0, aed: 0, co2: 0, water: 0, brine: 0 }
  );

  return (
    <Card className="print:border-0 print:bg-white print:text-black">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-emerald-300" />
            <CardTitle>Vortex Ledger · 2026</CardTitle>
            <Badge variant="good">
              <ShieldCheck className="h-3 w-3" /> Decree-Law 11 ready
            </Badge>
          </div>
          <CardDescription className="mt-1">
            {building.name}, {building.area}. Scope 2 emissions plus the water and brine hidden in cooling, aligned to UAE
            Federal Decree-Law No. 11 of 2024 on reducing climate change effects (emissions measurement and reporting).
          </CardDescription>
        </div>
        <Button variant="secondary" onClick={() => window.print()} className="print:hidden">
          <Printer /> Export PDF
        </Button>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Electricity" icon={<Zap className="h-3.5 w-3.5" />} value={`${fmt(tot.kwh / 1000, 1)} MWh`} sub={`AED ${fmt(tot.aed)}`} />
          <Stat label="Scope 2 CO2e" tone="good" icon={<Leaf className="h-3.5 w-3.5" />} value={`${fmt(tot.co2 / 1000, 1)} t`} sub={`${FACTORS.co2KgPerKwh} kg/kWh grid factor`} />
          <Stat label="Desal water in cooling" tone="water" icon={<Droplets className="h-3.5 w-3.5" />} value={`${fmt(tot.water / 1000, 0)} m³`} sub={`${FACTORS.waterLitresPerKwh} L per cooling kWh`} />
          <Stat label="Brine to the Gulf" tone="water" icon={<Waves className="h-3.5 w-3.5" />} value={`${fmt(tot.brine / 1000, 0)} m³`} sub={`${FACTORS.brineLitresPerLitre} L per L desal`} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-right text-xs uppercase tracking-wider text-slate-400">
                <th className="py-2 text-left">Month</th>
                <th className="py-2">kWh</th>
                <th className="py-2">Cooling %</th>
                <th className="py-2">AED</th>
                <th className="py-2">CO2e kg</th>
                <th className="py-2">Water L</th>
                <th className="py-2">Brine L</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((r) => (
                <tr key={r.month} className="border-b border-slate-800/60 text-right text-slate-200">
                  <td className="py-2 text-left font-semibold text-white">{r.month}</td>
                  <td>{fmt(r.kwh)}</td>
                  <td>{r.coolingPct}%</td>
                  <td>{fmt(r.aed)}</td>
                  <td>{fmt(r.co2)}</td>
                  <td className="text-sky-300">{fmt(r.water)}</td>
                  <td className="text-sky-300">{fmt(r.brine)}</td>
                </tr>
              ))}
              <tr className="text-right font-bold text-white">
                <td className="py-2 text-left">Total</td>
                <td>{fmt(tot.kwh)}</td>
                <td />
                <td>{fmt(tot.aed)}</td>
                <td>{fmt(tot.co2)}</td>
                <td className="text-sky-300">{fmt(tot.water)}</td>
                <td className="text-sky-300">{fmt(tot.brine)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          Method: kWh from utility bills read by Claude and checked by the owner. CO2e = kWh × grid factor. Water = cooling kWh × water
          factor, traced to the Mirfa and Shuweihat desalination plants serving Al Dhafra. Factors and sources: docs/problem.md.
        </p>
      </CardContent>
    </Card>
  );
}
