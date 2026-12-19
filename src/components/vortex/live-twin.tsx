"use client";
import * as React from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { useVortex, useWhatIf } from "./store";
import { Toggle } from "./toggle";
import { AnimatedNumber } from "./animated-number";
import type { ZoneView } from "./twin-canvas";

const TwinCanvas = dynamic(() => import("./twin-canvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-[13px] text-[#9fb6c2]">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-accent" />
      Building the 3D model…
    </div>
  ),
});

function Figure({ label, children, sub, tone = "text-ink", idle }: { label: string; children: React.ReactNode; sub: string; tone?: string; idle?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-3 border-t border-[#bfe0d5] py-3">
      <div>
        <div className="text-[15px] font-medium text-ink-2">{label}</div>
        <div className="text-[13px] text-muted">{sub}</div>
      </div>
      <span className={cn("num text-[28px] font-semibold leading-none transition-colors duration-300", idle ? "text-[#8aa5b0]" : tone)}>{children}</span>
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
  const idle = Math.round(w.savedAed) === 0;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card className="relative flex flex-col overflow-hidden border-midnight bg-midnight">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 bg-paper px-6 py-5">
          <div>
            <h1 className="font-display text-[30px] font-medium leading-[1.1] tracking-[-0.015em] text-midnight">{building.name}</h1>
            <p className="mt-1 text-[14.5px] text-muted">
              {building.type} · {building.area} · {building.outsideC} °C outside
            </p>
          </div>
          <p className="text-[14.5px] text-ink-2">
            {hotCount === 0 ? (
              <span className="font-medium text-good">No rooms over-cooling right now.</span>
            ) : (
              <span className="font-medium">
                <span className="text-heat">{hotCount} of {zones.length} rooms</span> are over-cooling.
              </span>
            )}{" "}
            <span className="text-muted">Click a room to see why.</span>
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
        <div className="flex items-center gap-3 border-t border-white/10 bg-midnight px-6 py-3 text-[13px] text-[#9fb6c2]">
          <span>Cooling waste</span>
          <span className="text-[12px]">low</span>
          <span className="h-2 w-32 rounded-full bg-gradient-to-r from-[#d9f0e9] via-[#dcae94] to-[#b0603a]" />
          <span className="text-[12px]">high</span>
          <span className="ml-auto hidden text-[12px] sm:inline">Drag to turn the model</span>
        </div>
        {sel && (
          <div key={sel.id} className="animate-in absolute right-4 top-[108px] z-10 w-72 rounded-lg border border-rule/80 bg-paper p-4 shadow-[0_18px_40px_-16px_rgba(16,43,63,0.45)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="label">Room {sel.id}</div>
                <div className="font-display text-[20px] leading-tight text-midnight">{sel.name}</div>
              </div>
              <button aria-label="Close" onClick={() => setSelected(null)} className="-mr-1 -mt-1 rounded-md p-1 text-muted transition-colors hover:bg-rule-2 hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule-2">
                <div className={cn("h-full rounded-full", sel.heat > 0.65 ? "bg-heat" : sel.heat > 0.4 ? "bg-[#dcae94]" : "bg-accent")} style={{ width: `${Math.round(sel.heat * 100)}%` }} />
              </div>
              <span className={cn("num text-[13px] font-semibold", sel.heat > 0.65 ? "text-heat" : "text-ink-2")}>{Math.round(sel.heat * 100)} waste</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[13px]">
              <dt className="text-muted">Room temp</dt>
              <dd className="num text-right">{sel.tempC.toFixed(1)} °C</dd>
              <dt className="text-muted">Setpoint</dt>
              <dd className="num text-right">{sel.setpointC + setpointDelta} °C</dd>
              <dt className="text-muted">AC running</dt>
              <dd className="num text-right">{sel.hoursOn} h/day</dd>
              <dt className="text-muted">Used today</dt>
              <dd className="num text-right">{sel.kwhToday} kWh</dd>
            </dl>
            <p className="mt-3 border-t border-rule-2 pt-3 text-[14px] leading-snug text-ink">{sel.issue}</p>
          </div>
        )}
      </Card>

      <Card className="flex flex-col border-[#c4e6da] bg-mist">
        <div className="border-b border-[#bfe0d5] px-6 py-5">
          <h2 className="font-display text-[24px] font-medium leading-tight text-midnight">Try a change</h2>
          <p className="mt-1 text-[14.5px] leading-snug text-muted">Each degree warmer cuts roughly 6% of the cooling bill.</p>
        </div>
        <div className="px-6 pt-5">
          <div className="flex items-baseline justify-between">
            <span className="text-[15px] font-medium text-ink-2">All setpoints</span>
            <span className={cn("num text-[28px] font-semibold leading-none", setpointDelta === 0 ? "text-ink-2" : setpointDelta > 0 ? "text-accent-ink" : "text-heat")}>
              {setpointDelta === 0 ? (
                <span className="text-[20px] font-medium">as now</span>
              ) : (
                <>
                  {setpointDelta > 0 ? "+" : "−"}
                  {Math.abs(setpointDelta)}
                  <span className="unit">°C</span>
                </>
              )}
            </span>
          </div>
          <Slider className="mt-1" min={-2} max={4} step={1} value={[setpointDelta]} onValueChange={(v) => setSetpointDelta(v[0])} aria-label="Change all setpoints" />
          <div className="relative h-4 text-[12px] text-muted">
            {[-2, -1, 0, 1, 2, 3, 4].map((v) => (
              <span
                key={v}
                className={cn("num absolute -translate-x-1/2", v === setpointDelta && "font-semibold text-ink")}
                style={{ left: `calc(12px + (100% - 24px) * ${(v + 2) / 6})` }}
              >
                {v === 0 ? "now" : v > 0 ? `+${v}` : `−${-v}`}
              </span>
            ))}
          </div>
          <div className="mt-4">
            <Toggle checked={nightSetback} onChange={setNightSetback} label="Set back empty rooms" hint="Rooms that run all day go to 27 °C when nobody is in." />
            <Toggle checked={shadeWest} onChange={setShadeWest} label="Shade the west side" hint="Curtains or fins against the afternoon sun." />
          </div>
        </div>
        <div className="mt-auto px-6 pb-5">
          <div className="mb-1 flex items-baseline justify-between border-t-2 border-[#9fcfc1] pt-4">
            <span className="label !text-ink-2">This month, if you do it</span>
            {idle && <span className="text-[12px] text-muted">Move the slider to see it</span>}
          </div>
          <Figure idle={idle} label="Off the bill" sub={`${Math.round(w.saving * 100)}% of cooling`} tone={w.savedAed >= 0 ? "text-good" : "text-heat"}>
            <AnimatedNumber value={w.savedAed} prefix="AED " />
          </Figure>
          <Figure idle={idle} label="Electricity" sub={`of ${w.coolingKwh.toLocaleString()} kWh used for cooling`}>
            <AnimatedNumber value={w.savedKwh} suffix=" kWh" />
          </Figure>
          <Figure idle={idle} label="Desalinated water" sub="estimate, see docs/sources.md" tone="text-water">
            <AnimatedNumber value={w.savedWater} suffix=" litres" />
          </Figure>
          <Figure idle={idle} label="CO₂" sub="Abu Dhabi grid" tone="text-good">
            <AnimatedNumber value={w.savedCo2} suffix=" kg" />
          </Figure>
        </div>
      </Card>
    </div>
  );
}
