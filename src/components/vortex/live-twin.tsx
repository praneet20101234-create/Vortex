"use client";
import * as React from "react";
import dynamic from "next/dynamic";
import { Droplets, Flame, Leaf, Wallet, Thermometer, Moon, SunMedium, MousePointerClick } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { useVortex, useWhatIf } from "./store";
import { Toggle } from "./toggle";
import { AnimatedNumber } from "./animated-number";
import type { ZoneView } from "./twin-canvas";

const TwinCanvas = dynamic(() => import("./twin-canvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-slate-400">Loading 3D twin…</div>
  ),
});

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
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <Card className="relative overflow-hidden">
        <div className="absolute left-5 top-4 z-10 flex flex-wrap items-center gap-2">
          <Badge variant="default">LIVE TWIN</Badge>
          <Badge variant="muted">{building.name}</Badge>
          <Badge variant={hotCount > 0 ? "heat" : "good"}>
            <Flame className="h-3 w-3" /> {hotCount} zone{hotCount === 1 ? "" : "s"} wasting cooling
          </Badge>
        </div>
        <div className="absolute bottom-4 left-5 z-10 flex items-center gap-2 text-xs text-slate-300">
          <span>Efficient</span>
          <span className="h-2 w-32 rounded-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-red-500" />
          <span>Wasting</span>
          <span className="ml-3 hidden items-center gap-1 text-slate-400 md:flex">
            <MousePointerClick className="h-3 w-3" /> click a room
          </span>
        </div>
        <div className="h-[460px] w-full md:h-[560px]">
          <TwinCanvas
            zones={zones}
            floors={building.floors}
            cols={building.cols}
            selected={selected}
            onSelect={setSelected}
            shadeWest={shadeWest}
          />
        </div>
        {sel && (
          <div className="absolute right-4 top-4 z-10 w-64 rounded-xl border border-slate-700 bg-slate-950/90 p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-white">
                {sel.id} · {sel.name}
              </div>
              <Badge variant={sel.heat > 0.65 ? "heat" : sel.heat > 0.35 ? "muted" : "good"}>
                {Math.round(sel.heat * 100)}/100
              </Badge>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-300">
              <div>Temp: <b className="text-white">{sel.tempC.toFixed(1)} °C</b></div>
              <div>Setpoint: <b className="text-white">{sel.setpointC + setpointDelta} °C</b></div>
              <div>AC on: <b className="text-white">{sel.hoursOn} h/day</b></div>
              <div>Today: <b className="text-white">{sel.kwhToday} kWh</b></div>
            </div>
            <p className="mt-2 rounded-lg bg-orange-500/10 p-2 text-xs text-orange-200">{sel.issue}</p>
          </div>
        )}
      </Card>

      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader>
            <CardTitle>What if…</CardTitle>
            <CardDescription>Drag the setpoint. Every +1 °C saves about 6% of cooling energy.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 font-semibold text-white">
                  <Thermometer className="h-4 w-4 text-orange-300" /> Setpoint change
                </span>
                <span className="text-xl font-extrabold text-cyan-300 tabular-nums">
                  {setpointDelta > 0 ? "+" : ""}
                  {setpointDelta} °C
                </span>
              </div>
              <Slider min={-2} max={4} step={1} value={[setpointDelta]} onValueChange={(v) => setSetpointDelta(v[0])} />
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Colder (-2)</span>
                <span>Today</span>
                <span>Warmer (+4)</span>
              </div>
            </div>
            <Toggle
              checked={nightSetback}
              onChange={setNightSetback}
              label="Night and empty-room setback"
              hint="Rooms idle 24/7 go to 27 °C when nobody is in"
            />
            <Toggle
              checked={shadeWest}
              onChange={setShadeWest}
              label="Shade the west façade"
              hint="Curtains or fins on the afternoon-sun side"
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Stat
            label="Saved / month"
            tone={w.savedAed >= 0 ? "good" : "heat"}
            icon={<Wallet className="h-3.5 w-3.5" />}
            value={<AnimatedNumber value={w.savedAed} prefix="AED " />}
            sub={`${Math.round(w.saving * 100)}% of cooling`}
          />
          <Stat
            label="kWh saved"
            icon={<SunMedium className="h-3.5 w-3.5" />}
            value={<AnimatedNumber value={w.savedKwh} />}
            sub={`of ${w.coolingKwh.toLocaleString()} cooling kWh`}
          />
          <Stat
            label="Water saved"
            tone="water"
            icon={<Droplets className="h-3.5 w-3.5" />}
            value={<AnimatedNumber value={w.savedWater} suffix=" L" />}
            sub="desalinated, Mirfa / Shuweihat"
          />
          <Stat
            label="CO2 avoided"
            tone="good"
            icon={<Leaf className="h-3.5 w-3.5" />}
            value={<AnimatedNumber value={w.savedCo2} suffix=" kg" />}
            sub={nightSetback ? (
              <span className="inline-flex items-center gap-1"><Moon className="h-3 w-3" /> setback on</span>
            ) : "per month"}
          />
        </div>
      </div>
    </div>
  );
}
