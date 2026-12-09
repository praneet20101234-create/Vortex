"use client";
import * as React from "react";
import { Printer } from "lucide-react";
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
                        <CardTitle>Emissions and water ledger, 2026</CardTitle>
            <Badge variant="good">Decree-Law 11/2024</Badge>
          </div>
          <CardDescription className="mt-1">
            {building.name}, {building.area}. Scope 2 emissions from the bills, plus the water and brine behind the cooling. Laid out for reporting under Federal
            Decree-Law No. 11 of 2024 on reducing the effects of climate change.
          </CardDescription>
        </div>
        <Button variant="secondary" onClick={() => window.print()} className="print:hidden">
          <Printer /> Save as PDF
        </Button>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-y-5 lg:grid-cols-4">
          <Stat label="Electricity" value={`${fmt(tot.kwh / 1000, 1)} MWh`} sub={`AED ${fmt(tot.aed)}`} />
          <Stat label="Scope 2 CO2e" tone="good" value={`${fmt(tot.co2 / 1000, 1)} t`} sub={`${FACTORS.co2KgPerKwh} kg/kWh grid factor`} />
          <Stat label="Desalinated water" tone="water" value={`${fmt(tot.water / 1000, 0)} m³`} sub={`${FACTORS.waterLitresPerKwh} L per cooling kWh`} />
          <Stat label="Brine to the Gulf" tone="water" value={`${fmt(tot.brine / 1000, 0)} m³`} sub={`${FACTORS.brineLitresPerLitre} L per L desal`} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-rule text-right text-xs uppercase tracking-wider text-muted">
                <th className="py-2 text-left">Month</th>
                <th className="py-2">kWh</th>
                <th className="py-2">Cooling %</th>
                <th className="py-2">AED</th>
                <th className="py-2">CO2e kg</th>
                <th className="py-2">Water L</th>
                <th className="py-2">Brine L</th>
              </tr>
            </thead>
            <tbody className="num text-[13px]">
              {rows.map((r) => (
                <tr key={r.month} className="border-b border-rule text-right text-ink">
                  <td className="py-2 text-left font-semibold text-ink">{r.month}</td>
                  <td>{fmt(r.kwh)}</td>
                  <td>{r.coolingPct}%</td>
                  <td>{fmt(r.aed)}</td>
                  <td>{fmt(r.co2)}</td>
                  <td className="text-water">{fmt(r.water)}</td>
                  <td className="text-water">{fmt(r.brine)}</td>
                </tr>
              ))}
              <tr className="text-right font-bold text-ink">
                <td className="py-2 text-left">Total</td>
                <td>{fmt(tot.kwh)}</td>
                <td />
                <td>{fmt(tot.aed)}</td>
                <td>{fmt(tot.co2)}</td>
                <td className="text-water">{fmt(tot.water)}</td>
                <td className="text-water">{fmt(tot.brine)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted">
          Method: kWh from utility bills read by Claude and checked by the owner. CO2e = kWh × grid factor. Water = cooling kWh × water
          factor, traced to the Mirfa and Shuweihat desalination plants serving Al Dhafra. Factors and sources: docs/problem.md.
        </p>
      </CardContent>
    </Card>
  );
}
