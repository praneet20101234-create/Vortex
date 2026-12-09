"use client";
import * as React from "react";
import { Box, ScanLine, Factory, MessageCircle, FileCheck2, BadgeCheck, Trophy, Bot, Wind, MapPin } from "lucide-react";
import { BUILDINGS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useVortex } from "./store";
import { DesertDrop } from "./desert-drop";
import { LiveTwin } from "./live-twin";
import { BillScan } from "./bill-scan";
import { PowerPlantView } from "./power-plant";
import { HeatPlan } from "./heat-plan";
import { Ledger } from "./ledger";
import { SavingsStatement } from "./savings";
import { ZoneRanking } from "./zone-ranking";
import { AskVortex } from "./ask-vortex";
import { BillSurpriseAlert } from "./bill-alert";

const TABS = [
  { id: "twin", label: "Live Twin", icon: Box },
  { id: "scan", label: "Bill Scan", icon: ScanLine },
  { id: "plant", label: "Power Plant View", icon: Factory },
  { id: "zones", label: "Zone Ranking", icon: Trophy },
  { id: "plan", label: "Heat Plan", icon: MessageCircle },
  { id: "savings", label: "Savings", icon: BadgeCheck },
  { id: "ledger", label: "Ledger", icon: FileCheck2 },
  { id: "ask", label: "Ask Vortex", icon: Bot },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function AppShell() {
  const { building, setBuildingId, demoMode } = useVortex();
  const [tab, setTab] = React.useState<TabId>("twin");

  React.useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t && TABS.some((x) => x.id === t)) setTab(t as TabId);
  }, []);

  // Number keys 1-8 jump between screens during the live demo.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= TABS.length) setTab(TABS[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#0c4a6e33,_transparent_60%)]">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/85 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-sky-600 shadow-[0_0_24px_-4px_rgba(34,211,238,0.8)]">
              <Wind className="h-5 w-5 text-slate-950" />
            </div>
            <div className="leading-tight">
              <div className="text-lg font-black tracking-tight text-white">VORTEX</div>
              <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">Cool less · Save water</div>
            </div>
          </div>

          <div className="ml-2 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-2 py-1">
            <MapPin className="h-4 w-4 text-orange-300" />
            <select
              aria-label="Building"
              value={building.id}
              onChange={(e) => setBuildingId(e.target.value)}
              className="bg-transparent py-1 text-sm font-semibold text-white focus:outline-none"
            >
              {BUILDINGS.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900">
                  {b.name} · {b.area}
                </option>
              ))}
            </select>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <DesertDrop />
            <span
              title={demoMode ? "Demo Mode on (Ctrl+Shift+D)" : "Live mode"}
              className={cn("h-2 w-2 rounded-full", demoMode ? "bg-amber-400" : "bg-emerald-400")}
            />
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1500px] gap-1 overflow-x-auto px-4 pb-2 md:px-6">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  tab === t.id ? "bg-cyan-400 text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
                <span className={cn("hidden text-[10px] font-mono lg:inline", tab === t.id ? "text-slate-800" : "text-slate-600")}>{i + 1}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 md:px-6">
        {tab === "twin" && (
          <>
            <BillSurpriseAlert onPlan={() => setTab("plan")} />
            <LiveTwin />
          </>
        )}
        {tab === "scan" && <BillScan onDone={() => setTab("twin")} />}
        {tab === "plant" && <PowerPlantView />}
        {tab === "zones" && <ZoneRanking />}
        {tab === "plan" && <HeatPlan />}
        {tab === "savings" && <SavingsStatement />}
        {tab === "ledger" && <Ledger />}
        {tab === "ask" && <AskVortex />}
      </main>

      <footer className="mx-auto max-w-[1500px] px-6 pb-8 text-xs text-slate-600 print:hidden">
        Vortex · Tatweer Edition 2 · Environment track · Al Dhafra, UAE. Buildings, bills and pilot readings shown are sample data for the demo; real pilot readings replace them from 14 Dec.
      </footer>
    </div>
  );
}
