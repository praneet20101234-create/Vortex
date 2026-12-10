"use client";
import * as React from "react";
import dynamic from "next/dynamic";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useVortex, useWhatIf } from "./store";
import { Toggle } from "./toggle";
import { AnimatedNumber } from "./animated-number";
import type { ZoneView } from "./twin-canvas";

const TwinCanvas = dynamic(() => import("./twin-canvas"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm text-muted">Loading model…</div>,
});

function Figure({ label, children, sub, tone = "text-ink" }: { label: string; children: React.ReactNode; sub: string; tone?: string }) {
  return (
    <div className="border-t border-[#bfe0d5] py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-ink-2">{label}</span>
        <span className={`num text-[26px] font-medium leading-none ${tone}`}>{children}</span>
      </div>
      <div className="mt-1 text-right text-xs text-muted">{sub}</div>
    </div>
  );
}

export function LiveTwin() {
  const { building, setpointDelta, setSetpointDelta, nightSetback, setNightSetback, shadeWest, setShadeWest } = useVortex();
  const w = useWhatIf();
  const [selected, setSelected] = React.useState<string | null>(null);

  const zones: ZoneView[] = React.useMemo(
    () =>
      building.zones.map((z) => {
        let heat = z.wasteScore / 100;
        heat *= 1 - Math.max(0, setpointDelta) * 0.12;
        if (shadeWest && z.facing === "W") heat -= 0.18;
        if (nightSetback && z.hoursOn >= 20) heat -= 0.3;
        if (nightSetback) heat -= 0.04;
        return { ...z, tempC: z.tempC + setpointDelta, heat: Math.max(0.02, Math.min(1, heat)) };
      }),
    [building, setpointDelta, nightSetback, shadeWest]
  );
  const sel = zones.find((z) => z.id === selected) ?? null;
  const hotCount = zones.filter((z) => z.heat > 0.65).length;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card className="relative flex flex-col overflow-hidden bg-midnight">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule-2 bg-paper px-5 py-4">
          <div>
            <h1 className="font-display text-[26px] font-medium leading-tight tracking-tight text-midnight">{building.name}</h1>
            <p className="text-sm text-muted">
              {building.type} · {building.area} · {building.outsideC} °C outside
            </p>
          </div>
          <p className="text-sm text-ink-2">
            {hotCount === 0 ? "No rooms over-cooling right now." : `${hotCount} of ${zones.length} rooms are over-cooling.`}{" "}
            <span className="text-muted">Click a room for the reason.</span>
          </p>
        </div>
        <div className="h-[460px] w-full flex-1 md:min-h-[540px]">
          <TwinCanvas
            zones={zones}
            floors={building.floors}
            cols={building.cols}
            selected={selected}
            onSelect={setSelected}
            shadeWest={shadeWest}
          />
        </div>
        <div className="flex items-center gap-3 bg-midnight px-5 py-2.5 text-xs text-[#9fb6c2]">
          <span>Cooling waste</span>
          <span className="h-1.5 w-28 bg-gradient-to-r from-[#d9f0e9] via-[#dcae94] to-[#b0603a]" />
          <span>low → high</span>
        </div>
        {sel && (
          <div className="absolute right-4 top-24 z-10 w-64 border border-rule bg-paper p-4 shadow-[0_8px_24px_-12px_rgba(16,43,63,0.35)]">
            <div className="flex items-baseline justify-between">
              <div className="font-display text-lg">
                {sel.id} · {sel.name}
              </div>
              <span className="num text-sm text-heat">{Math.round(sel.heat * 100)}</span>
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
              <dt className="text-muted">Room temp</dt>
              <dd className="num text-right">{sel.tempC.toFixed(1)} °C</dd>
              <dt className="text-muted">Setpoint</dt>
              <dd className="num text-right">{sel.setpointC + setpointDelta} °C</dd>
              <dt className="text-muted">AC running</dt>
              <dd className="num text-right">{sel.hoursOn} h/day</dd>
              <dt className="text-muted">Used today</dt>
              <dd className="num text-right">{sel.kwhToday} kWh</dd>
            </dl>
            <p className="mt-3 border-t border-rule-2 pt-2 text-sm text-ink-2">{sel.issue}</p>
          </div>
        )}
      </Card>

      <Card className="flex flex-col border-mist bg-mist">
        <div className="border-b border-[#bfe0d5] px-5 py-4">
          <h2 className="font-display text-[22px] font-medium text-midnight">Try a change</h2>
          <p className="text-sm text-muted">Each degree warmer cuts roughly 6% of the cooling bill.</p>
        </div>
        <div className="px-5 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-ink-2">All setpoints</span>
            <span className="num text-[26px] font-medium text-accent-ink">
              {setpointDelta > 0 ? "+" : ""}
              {setpointDelta} °C
            </span>
          </div>
          <Slider min={-2} max={4} step={1} value={[setpointDelta]} onValueChange={(v) => setSetpointDelta(v[0])} />
          <div className="num flex justify-between text-[11px] text-muted">
            <span>−2</span>
            <span>now</span>
            <span>+4</span>
          </div>
          <div className="mt-3">
            <Toggle checked={nightSetback} onChange={setNightSetback} label="Set back empty rooms" hint="Rooms that run all day go to 27 °C when nobody is in." />
            <Toggle checked={shadeWest} onChange={setShadeWest} label="Shade the west side" hint="Curtains or fins against the afternoon sun." />
          </div>
        </div>
        <div className="mt-auto px-5 pb-4">
          <div className="label mb-1 border-t border-[#9fcfc1] pt-4">This month, if you do it</div>
          <Figure label="Off the bill" sub={`${Math.round(w.saving * 100)}% of cooling`} tone={w.savedAed >= 0 ? "text-good" : "text-heat"}>
            <AnimatedNumber value={w.savedAed} prefix="AED " />
          </Figure>
          <Figure label="Electricity" sub={`of ${w.coolingKwh.toLocaleString()} kWh used for cooling`}>
            <AnimatedNumber value={w.savedKwh} suffix=" kWh" />
          </Figure>
          <Figure label="Desalinated water" sub="from Mirfa and Shuweihat" tone="text-water">
            <AnimatedNumber value={w.savedWater} suffix=" L" />
          </Figure>
          <Figure label="CO2" sub="Abu Dhabi grid" tone="text-good">
            <AnimatedNumber value={w.savedCo2} suffix=" kg" />
          </Figure>
        </div>
      </Card>
    </div>
  );
}
