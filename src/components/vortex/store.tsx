"use client";
import * as React from "react";
import { BUILDINGS, getBuilding } from "@/lib/data";
import type { Building, ScanResult } from "@/lib/types";

type Ctx = {
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  building: Building;
  setBuildingId: (id: string) => void;
  setpointDelta: number;
  setSetpointDelta: (v: number) => void;
  nightSetback: boolean;
  setNightSetback: (v: boolean) => void;
  shadeWest: boolean;
  setShadeWest: (v: boolean) => void;
  scan: ScanResult | null;
  setScan: (s: ScanResult | null) => void;
};

const VortexContext = React.createContext<Ctx | null>(null);

export function VortexProvider({ children }: { children: React.ReactNode }) {
  const [demoMode, setDemoModeState] = React.useState(false);
  const [buildingId, setBuildingId] = React.useState(BUILDINGS[0].id);
  const [setpointDelta, setSetpointDelta] = React.useState(0);
  const [nightSetback, setNightSetback] = React.useState(false);
  const [shadeWest, setShadeWest] = React.useState(false);
  const [scan, setScan] = React.useState<ScanResult | null>(null);

  React.useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("demo") === "1";
    const stored = window.localStorage.getItem("vortex-demo") === "1";
    const staticBuild = (window as unknown as { __VORTEX_STATIC__?: boolean }).__VORTEX_STATIC__ === true;
    setDemoModeState(staticBuild || fromUrl || stored);
  }, []);

  const setDemoMode = React.useCallback((v: boolean) => {
    setDemoModeState(v);
    window.localStorage.setItem("vortex-demo", v ? "1" : "0");
  }, []);

  // Hidden shortcut: Ctrl+Shift+D (or Cmd+Shift+D) toggles Demo Mode.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setDemoModeState((prev) => {
          const next = !prev;
          window.localStorage.setItem("vortex-demo", next ? "1" : "0");
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value: Ctx = {
    demoMode,
    setDemoMode,
    building: getBuilding(buildingId),
    setBuildingId: (id) => {
      setBuildingId(id);
      setSetpointDelta(0);
      setNightSetback(false);
      setShadeWest(false);
    },
    setpointDelta,
    setSetpointDelta,
    nightSetback,
    setNightSetback,
    shadeWest,
    setShadeWest,
    scan,
    setScan,
  };
  return <VortexContext.Provider value={value}>{children}</VortexContext.Provider>;
}

export function useVortex() {
  const ctx = React.useContext(VortexContext);
  if (!ctx) throw new Error("useVortex must be used inside VortexProvider");
  return ctx;
}

/** What-if model shared by the Live Twin, Power Plant View and Heat Plan. */
export function useWhatIf() {
  const { building, setpointDelta, nightSetback, shadeWest } = useVortex();
  const month = building.monthlyKwh[11];
  const coolingKwh = (month.kwh * month.coolingPct) / 100;
  let saving = setpointDelta * 0.06;
  if (nightSetback) saving += 0.07;
  if (shadeWest) saving += 0.04;
  saving = Math.max(-0.3, Math.min(0.4, saving));
  const savedKwh = Math.round(coolingKwh * saving);
  const tariff = month.aed / month.kwh;
  return {
    saving,
    savedKwh,
    savedAed: Math.round(savedKwh * tariff),
    savedWater: Math.round(savedKwh * 1.9),
    savedCo2: Math.round(savedKwh * 0.42),
    coolingKwh: Math.round(coolingKwh),
    monthKwh: month.kwh,
    monthAed: month.aed,
  };
}
