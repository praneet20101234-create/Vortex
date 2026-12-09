"use client";
import * as React from "react";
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
  { id: "twin", label: "Building" },
  { id: "scan", label: "Scan a bill" },
  { id: "plant", label: "Load" },
  { id: "zones", label: "Rooms" },
  { id: "plan", label: "Heat Plan" },
  { id: "savings", label: "Savings" },
  { id: "ledger", label: "Ledger" },
  { id: "ask", label: "Ask" },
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
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= TABS.length) setTab(TABS[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-midnight text-white print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-end gap-x-8 gap-y-3 px-5 pt-4 md:px-8">
          <div className="flex items-baseline gap-2 pb-3">
            <span className="font-display text-[26px] font-semibold leading-none tracking-tight text-white">Vortex</span>
            <span
              title={demoMode ? "Offline demo data (Ctrl+Shift+D)" : "Live"}
              className={cn("h-1.5 w-1.5 translate-y-[-2px] rounded-full", demoMode ? "bg-[#e3c9a3]" : "bg-accent")}
            />
          </div>

          <div className="pb-3">
            <div className="label !text-[#9fb6c2]">Site</div>
            <select
              aria-label="Building"
              value={building.id}
              onChange={(e) => setBuildingId(e.target.value)}
              className="-ml-0.5 bg-transparent pr-1 text-[15px] font-medium text-white focus:outline-none"
            >
              {BUILDINGS.map((b) => (
                <option key={b.id} value={b.id} className="text-midnight">
                  {b.name}, {b.area.replace(", Al Dhafra", "")}
                </option>
              ))}
            </select>
          </div>

          <div className="ml-auto pb-3">
            <DesertDrop />
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1440px] gap-6 overflow-x-auto px-5 [scrollbar-width:none] md:px-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "-mb-px shrink-0 border-b-2 pb-2.5 pt-1 text-[14px] font-medium transition-colors",
                tab === t.id ? "border-accent text-white" : "border-transparent text-[#9fb6c2] hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-6 px-5 py-6 md:px-8">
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

      <footer className="mx-auto max-w-[1440px] border-t border-rule px-5 py-5 text-xs text-muted md:px-8 print:hidden">
        Tatweer Edition 2, Environment track. The buildings and readings shown are sample data until our pilot readings come in on 14 Dec.
      </footer>
    </div>
  );
}
