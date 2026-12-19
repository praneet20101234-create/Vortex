"use client";
import * as React from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { BUILDINGS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useVortex } from "./store";
import { Home } from "./home";
import { BillScan } from "./bill-scan";
import { PowerPlantView } from "./power-plant";
import { Ledger } from "./ledger";
import { SavingsStatement } from "./savings";
import { ZoneRanking } from "./zone-ranking";
import { AskVortex } from "./ask-vortex";
import { ShowroomShell, AtelierShell } from "./variants";

/** The homeowner sees one page. The detail screens stay one click away for building managers and judges. */
const DETAIL = [
  { id: "plant", label: "Daily load" },
  { id: "zones", label: "Every room" },
  { id: "savings", label: "Savings statement" },
  { id: "ledger", label: "Emissions report" },
] as const;
type View = "home" | "scan" | "ask" | (typeof DETAIL)[number]["id"];
const VIEWS: View[] = ["home", "scan", "ask", ...DETAIL.map((d) => d.id)];

// Old deep links (?tab=twin, ?tab=plan) land on the home page.
const ALIAS: Record<string, View> = { twin: "home", plan: "home" };

export function AppShell() {
  const { building, setBuildingId, demoMode } = useVortex();
  const [view, setViewState] = React.useState<View>("home");

  const setView = React.useCallback((v: View) => {
    setViewState(v);
    window.scrollTo({ top: 0 });
  }, []);

  React.useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (!t) return;
    const v = ALIAS[t] ?? (VIEWS.includes(t as View) ? (t as View) : null);
    if (v) setViewState(v);
  }, []);

  // Demo keys: 1 home, 2 scan, 3 ask, 4-7 detail screens.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= VIEWS.length) setView(VIEWS[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setView]);

  const detail = DETAIL.find((d) => d.id === view);

  // Showroom (lavender) is the shipped UI. ?v=atelier or ?v=classic still open the other layouts.
  const [variant, setVariant] = React.useState<string>("");
  React.useEffect(() => {
    const w = window as unknown as { __VORTEX_VARIANT__?: string };
    setVariant(new URLSearchParams(window.location.search).get("v") ?? w.__VORTEX_VARIANT__ ?? "showroom");
  }, []);
  const Variant = variant === "showroom" ? ShowroomShell : variant === "atelier" ? AtelierShell : null;
  if (Variant) {
    const goPlan = () => {
      setViewState("home");
      setTimeout(() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" }), 450);
    };
    return (
      <Variant view={view} setView={setView}>
        <div key={view} className="screen-in">
          {view === "scan" && <BillScan onDone={goPlan} />}
          {view === "ask" && <AskVortex />}
          {view === "plant" && <PowerPlantView />}
          {view === "zones" && <ZoneRanking />}
          {view === "savings" && <SavingsStatement />}
          {view === "ledger" && <Ledger />}
        </div>
      </Variant>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-hair bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto grid h-[72px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-6 md:px-10">
          <div className="relative inline-flex items-center justify-self-start">
            <select
              aria-label="Building"
              value={building.id}
              onChange={(e) => setBuildingId(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent py-1 pr-6 text-[13px] text-ink-2 [field-sizing:content] hover:text-ink"
            >
              {BUILDINGS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-muted" />
          </div>

          <button onClick={() => setView("home")} className="flex items-center gap-2" aria-label="Vortex home">
            <span className="font-display text-[22px] font-normal uppercase tracking-[0.32em] text-midnight">Vortex</span>
            <span
              title={demoMode ? "Offline demo data (Ctrl+Shift+D)" : "Live"}
              className={cn("h-1.5 w-1.5 rounded-full", demoMode ? "bg-[#c2ccd1]" : "bg-accent")}
            />
          </button>

          <nav className="flex items-center gap-7 justify-self-end text-[13px]" aria-label="Main">
            <button onClick={() => setView("scan")} className={cn("nav-link", view === "scan" && "is-active")}>
              Scan a bill
            </button>
            <button onClick={() => setView("ask")} className={cn("nav-link", view === "ask" && "is-active")}>
              Ask
            </button>
          </nav>
        </div>
      </header>

      {view === "home" ? (
        <main key="home" className="screen-in">
          <Home />
        </main>
      ) : (
        <main key={view} className="screen-in mx-auto max-w-[1200px] px-6 pb-24 pt-10 md:px-10">
          <button onClick={() => setView("home")} className="link-quiet mb-10 inline-flex items-center gap-2 !text-[13px]">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          {view === "scan" && (
            <BillScan
              onDone={() => {
                setViewState("home");
                setTimeout(() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" }), 450);
              }}
            />
          )}
          {view === "ask" && <AskVortex />}
          {detail && (
            <>
              {view === "plant" && <PowerPlantView />}
              {view === "zones" && <ZoneRanking />}
              {view === "savings" && <SavingsStatement />}
              {view === "ledger" && <Ledger />}
            </>
          )}
        </main>
      )}

      <footer className="bg-midnight text-white/60 print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-6 py-14 md:flex-row md:items-start md:justify-between md:px-10">
          <div>
            <p className="eyebrow !text-white/45">For building managers</p>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[14px]">
              {DETAIL.map((d) => (
                <li key={d.id}>
                  <button onClick={() => setView(d.id)} className={cn("hover:text-white", view === d.id && "text-white")}>
                    {d.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <p className="max-w-[44ch] text-[12.5px] leading-relaxed text-white/45 md:text-right">
            Sample data until pilot readings replace it.
          </p>
        </div>
      </footer>
    </div>
  );
}
