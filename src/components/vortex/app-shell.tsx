"use client";
import * as React from "react";
import { ChevronDown } from "lucide-react";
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
              className={cn("h-2 w-2 translate-y-[-3px] rounded-full", demoMode ? "bg-[#9fb6c2]" : "bg-accent shadow-[0_0_0_3px_rgba(32,191,169,0.25)]")}
            />
          </div>

          <div className="pb-3">
            <div className="label !text-[#8fb0bf]">Site</div>
            <div className="relative mt-0.5 inline-flex items-center">
            <select
              aria-label="Building"
              value={building.id}
              onChange={(e) => setBuildingId(e.target.value)}
              className="-ml-2 cursor-pointer appearance-none [field-sizing:content] rounded-md bg-transparent py-1 pl-2 pr-7 text-[15px] font-medium text-white transition-colors hover:bg-white/10"
            >
              {BUILDINGS.map((b) => (
                <option key={b.id} value={b.id} className="text-midnight">
                  {b.name}, {b.area.replace(", Al Dhafra", "")}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-1.5 h-4 w-4 text-[#8fb0bf]" />
            </div>
          </div>

          <div className="ml-auto pb-3">
            <DesertDrop />
          </div>
        </div>
        <nav aria-label="Screens" className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-3 [scrollbar-width:none] md:px-6">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              title={`Press ${i + 1}`}
              className={cn(
                "relative shrink-0 rounded-t-md px-2.5 pb-3 pt-1.5 text-[14.5px] font-medium transition-colors duration-150 focus-visible:-outline-offset-2",
                "after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:rounded-t-full after:transition-colors after:duration-200",
                tab === t.id ? "text-white after:bg-accent" : "text-[#9fb6c2] after:bg-transparent hover:text-white hover:after:bg-white/20"
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main key={tab} className="screen-in mx-auto max-w-[1440px] space-y-6 px-5 py-7 md:px-8">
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

      <footer className="mx-auto max-w-[1440px] border-t border-rule-2 px-5 py-6 text-[13px] text-muted md:px-8 print:hidden">
        Tatweer Edition 2, Environment track. The buildings and readings shown are sample data until our pilot readings come in on 14 Dec.
      </footer>
    </div>
  );
}
