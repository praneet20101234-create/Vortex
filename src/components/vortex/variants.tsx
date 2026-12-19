"use client";
import * as React from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { BUILDINGS } from "@/lib/data";
import { cn, fmt } from "@/lib/utils";
import { useVortex } from "./store";
import { usePlan, useProof, Twin, PhoneSheet } from "./home";
import { AnimatedNumber } from "./animated-number";

export type ShellView = "home" | "scan" | "ask" | "plant" | "zones" | "savings" | "ledger";
export const REPORTS: { id: ShellView; label: string }[] = [
  { id: "plant", label: "Daily load" },
  { id: "zones", label: "Every room" },
  { id: "savings", label: "Savings statement" },
  { id: "ledger", label: "Emissions report" },
];

type ShellProps = { view: ShellView; setView: (v: ShellView) => void; children: React.ReactNode };

function SitePicker({ className }: { className?: string }) {
  const { building, setBuildingId } = useVortex();
  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <select
        aria-label="Building"
        value={building.id}
        onChange={(e) => setBuildingId(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent py-1 pr-5 [field-sizing:content]"
      >
        {BUILDINGS.map((b) => (
          <option key={b.id} value={b.id} className="text-midnight">
            {b.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 opacity-60" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Showroom: dark, full-bleed house drawn like an architect's model.  */
/* ------------------------------------------------------------------ */

/** Colour themes. Pick one from the swatches in the header, or open ?p=saffron. */
export type Palette = {
  bg: string;
  fg?: string;
  hero?: string;
  accent: string;
  waste: string;
  scene: { bg: string; ground: string; sky: string; grid1: string; grid2: string; slab?: string };
};
export const PALETTES: Record<string, Palette> = {
  // Praneet's pick (15 Dec): lavender #B4A7D6 page, ink type, one deep olive for choices, terracotta once for waste.
  lavender: { bg: "#B4A7D6", fg: "#18161C", hero: "#18161C", accent: "#454720", waste: "#7E331A", scene: { bg: "#B4A7D6", ground: "#AA9CCF", sky: "#7C6FA8", grid1: "#9E90C6", grid2: "#A698CC", slab: "#F1ECE3" } },
  graphite: { bg: "#0a0d0f", accent: "#20bfa9", waste: "#e3875a", scene: { bg: "#0a0d0f", ground: "#0d1114", sky: "#2a3035", grid1: "#1f2a31", grid2: "#121a20" } },
  // Ink + lavender: mostly warm ink, bone text, a greyed lavender for the bill and ticks, terracotta once for waste.
  dusk: { bg: "#141315", fg: "#ece6da", hero: "#b9b0cc", accent: "#b9b0cc", waste: "#c9724f", scene: { bg: "#141315", ground: "#19171a", sky: "#4a4553", grid1: "#2c2930", grid2: "#1f1d22", slab: "#e8e2d6" } },
  // Lavender day: a dusty lavender page, ink type, one muted olive for the things you choose.
  lilac: { bg: "#c9c2d5", fg: "#18161c", hero: "#18161c", accent: "#5d5f2c", waste: "#a9492a", scene: { bg: "#c9c2d5", ground: "#beb6cc", sky: "#8c84a0", grid1: "#ada4be", grid2: "#b7afc8", slab: "#f1ece3" } },
};
export const DEFAULT_PALETTE = "voltage";

// Brighter themes for daylight screens and projectors.
PALETTES.voltage = { bg: "#1C1D1F", fg: "#F2EFE6", hero: "#FFC21A", accent: "#FFC21A", waste: "#FF6B3D", scene: { bg: "#1C1D1F", ground: "#222326", sky: "#4A4B4F", grid1: "#2E3033", grid2: "#26272A", slab: "#EDEAE2" } };
PALETTES.saffron = { bg: "#F2A541", fg: "#1A1410", hero: "#1A1410", accent: "#12355B", waste: "#8E2B12", scene: { bg: "#F2A541", ground: "#E89A35", sky: "#B86F1C", grid1: "#DC9030", grid2: "#E5973A", slab: "#FBF3E4" } };
PALETTES.gulf = { bg: "#0E6E6E", fg: "#F4EFE6", hero: "#F4EFE6", accent: "#F2C14E", waste: "#F07A55", scene: { bg: "#0E6E6E", ground: "#0C6363", sky: "#2E9A92", grid1: "#137777", grid2: "#106C6C", slab: "#F4EFE6" } };
PALETTES.coral = { bg: "#EE6C5B", fg: "#1B1414", hero: "#1B1414", accent: "#1F4E3D", waste: "#5A1A0D", scene: { bg: "#EE6C5B", ground: "#E36252", sky: "#B4473A", grid1: "#DB5D4E", grid2: "#E66556", slab: "#FBEFE8" } };

export const THEMES: { id: string; label: string }[] = [
  { id: "voltage", label: "Voltage" },
  { id: "lavender", label: "Lavender" },
  { id: "saffron", label: "Saffron" },
  { id: "gulf", label: "Gulf" },
  { id: "coral", label: "Coral" },
  { id: "dusk", label: "Dusk" },
];

function usePalette(): [string, (n: string) => void] {
  const [name, setName] = React.useState(DEFAULT_PALETTE);
  React.useEffect(() => {
    const w = window as unknown as { __VORTEX_PALETTE__?: string };
    let saved: string | null = null;
    try { saved = localStorage.getItem("vortex-theme"); } catch {}
    const n = new URLSearchParams(window.location.search).get("p") ?? saved ?? w.__VORTEX_PALETTE__;
    if (n && PALETTES[n]) setName(n);
  }, []);
  const choose = (n: string) => {
    setName(n);
    try { localStorage.setItem("vortex-theme", n); } catch {}
  };
  return [name, choose];
}

function ThemePicker({ value, onChange }: { value: string; onChange: (n: string) => void }) {
  return (
    <div className="hidden items-center gap-1.5 lg:flex" role="radiogroup" aria-label="Colour theme">
      {THEMES.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={value === t.id}
          title={t.label}
          onClick={() => onChange(t.id)}
          className={cn(
            "h-4 w-4 border border-[var(--sr-fg)]/30 transition-transform hover:scale-110",
            value === t.id && "outline outline-1 outline-offset-2 outline-[var(--sr-fg)]"
          )}
          style={{ background: PALETTES[t.id].bg }}
        />
      ))}
    </div>
  );
}

function paletteVars(p: Palette) {
  return { "--sr-bg": p.bg, "--sr-fg": p.fg ?? "#ffffff", "--sr-hero": p.hero ?? p.fg ?? "#ffffff", "--sr-accent": p.accent, "--sr-waste": p.waste } as React.CSSProperties;
}

const COORDS: Record<string, string> = {
  "ruwais-villa": "24.11°N 52.73°E",
  "mz-school": "23.68°N 53.71°E",
  "liwa-camp": "23.13°N 53.77°E",
};

export function ShowroomShell({ view, setView, children }: ShellProps) {
  const { demoMode } = useVortex();
  const [paletteName, setPaletteName] = usePalette();
  const palette = PALETTES[paletteName];
  const home = view === "home";
  const nav: { id: ShellView; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "scan", label: "Scan a bill" },
    { id: "ask", label: "Ask" },
    { id: "savings", label: "Reports" },
  ];
  return (
    <div className="min-h-screen bg-[var(--sr-bg)] text-[var(--sr-fg)]" style={paletteVars(palette)}>
      <header className={cn("inset-x-0 top-0 z-40 print:hidden", home ? "absolute" : "sticky border-b border-[var(--sr-fg)]/10 bg-[var(--sr-bg)]")}>
        <div className="mx-auto grid h-[68px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-6 md:px-12">
          <button onClick={() => setView("home")} className="justify-self-start text-[21px] font-semibold tracking-[-0.03em]" title={demoMode ? "Offline demo data" : "Live"}>
            vortex<span className={cn("ml-px align-super text-[13px] font-medium", demoMode ? "text-[var(--sr-fg)]/40" : "text-[var(--sr-accent)]")}>°</span>
          </button>
          <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
            {nav.map((n) => {
              const active = n.id === view || (n.id === "savings" && REPORTS.some((r) => r.id === view));
              return (
                <button key={n.id} onClick={() => setView(n.id)} className={cn("text-[14px] transition-colors", active ? "text-[var(--sr-fg)]" : "text-[var(--sr-fg)]/70 hover:text-[var(--sr-fg)]")}>
                  {n.label}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-6 justify-self-end">
            <ThemePicker value={paletteName} onChange={setPaletteName} />
            <SitePicker className="text-[14px] text-[var(--sr-fg)]/75" />
          </div>
        </div>
      </header>
      {home ? (
        <ShowroomHome setView={setView} palette={palette} />
      ) : (
        <main className="bg-[#f3f4f5] text-ink">
          <div className="mx-auto max-w-[1300px] px-6 pb-24 pt-12 md:px-12">
            {REPORTS.some((r) => r.id === view) && (
              <div className="mb-8 flex flex-wrap gap-8 border-b border-black/10">
                {REPORTS.map((r) => (
                  <button key={r.id} onClick={() => setView(r.id)} className={cn("-mb-px border-b pb-3 text-[14px]", view === r.id ? "border-[var(--sr-bg)] text-[var(--sr-bg)]" : "border-transparent text-black/45 hover:text-black")}>
                    {r.label}
                  </button>
                ))}
              </div>
            )}
            {children}
          </div>
        </main>
      )}
      <footer className="border-t border-[var(--sr-fg)]/10 px-6 py-8 font-mono text-[11px] text-[var(--sr-fg)]/60 md:px-12">
        <div className="mx-auto flex max-w-[1600px] flex-wrap justify-between gap-4">
          <span>vortex° — Ruwais / Madinat Zayed / Liwa</span>
          <span>Sample readings until the pilot meters report</span>
        </div>
      </footer>
    </div>
  );
}

function ShowroomHome({ setView, palette }: { setView: (v: ShellView) => void; palette: Palette }) {
  const { building, bill, actions, on, set, worth, wasted, chosenAed, items } = usePlan();
  const proof = useProof();
  const [phone, setPhone] = React.useState(false);
  const dec = building.monthlyKwh[11];
  const kwh = bill.scanned ? Math.round(bill.coolingKwh / (bill.coolingPct / 100)) : dec.kwh;
  const fils = Math.round((bill.aed / kwh) * 100);
  return (
    <>
      <section className="relative flex h-screen min-h-[760px] flex-col">
        <div className="relative min-h-0 flex-1">
          <Twin theme="black" className="absolute inset-0" hint={false} colors={palette.scene} />
          <div className="pointer-events-none absolute left-6 top-[84px] font-mono text-[11px] leading-[1.7] text-[var(--sr-fg)]/65 md:left-12">
            {building.area.toUpperCase()} &nbsp; {COORDS[building.id]}
            <br />
            {building.outsideC} °C OUTSIDE &nbsp; METER READ SUN 14 DEC, 07:30
          </div>
          <div className="pointer-events-none absolute bottom-10 left-6 md:left-12">
            <h1 className="num text-[var(--sr-hero)] text-[clamp(72px,8.5vw,128px)] font-semibold leading-[0.88] tracking-[-0.045em]">
              <span className="mr-2 font-mono text-[0.17em] font-normal tracking-normal text-[var(--sr-fg)]/60">AED</span>
              {fmt(Math.round(bill.aed))}
            </h1>
            <p className="mt-5 max-w-[30ch] text-[21px] leading-snug text-[var(--sr-fg)]/85">
              Your {bill.month} bill. <span className="text-[var(--sr-waste)]">AED {fmt(wasted)}</span> of it cooled rooms nobody was using.
            </p>
            <p className="mt-3 font-mono text-[11.5px] text-[var(--sr-fg)]/65">
              {fmt(kwh)} kWh &nbsp;·&nbsp; {bill.coolingPct}% on cooling &nbsp;·&nbsp; {fils} fils/kWh
            </p>
          </div>
          <p className="pointer-events-none absolute bottom-10 right-6 font-mono text-[11px] text-[var(--sr-fg)]/60 md:right-12">Drag to turn · tap a room</p>
        </div>
        <div className="border-t border-[var(--sr-fg)]/12 bg-[var(--sr-bg)]">
          <div className="mx-auto grid max-w-[1600px] md:grid-cols-[1fr_1fr_1fr_1.1fr]">
            {actions.map((a) => (
              <button
                key={a.id}
                onClick={() => set[a.id](!on[a.id])}
                aria-pressed={on[a.id]}
                className="group flex items-start gap-3.5 border-b border-[var(--sr-fg)]/10 px-6 py-6 text-left transition-colors hover:bg-[var(--sr-fg)]/[0.03] md:border-b-0 md:border-r md:px-8 md:first:pl-12"
              >
                <span className={cn("mt-[3px] flex h-[15px] w-[15px] shrink-0 items-center justify-center border transition-colors", on[a.id] ? "border-[var(--sr-accent)] bg-[var(--sr-accent)] text-[var(--sr-bg)]" : "border-[var(--sr-fg)]/40 group-hover:border-[var(--sr-fg)]")}>
                  {on[a.id] && <Check className="h-3 w-3" strokeWidth={3.5} />}
                </span>
                <span>
                  <span className={cn("block text-[15px] font-medium leading-snug", on[a.id] ? "text-[var(--sr-fg)]" : "text-[var(--sr-fg)]/80")}>{a.title}</span>
                  <span className="mt-1.5 block font-mono text-[11.5px] text-[var(--sr-fg)]/65">−AED {worth(a.id)} / month</span>
                </span>
              </button>
            ))}
            <div className="flex items-center justify-between gap-6 px-6 py-5 md:pr-12">
              <span>
                <span className="block font-mono text-[11px] text-[var(--sr-fg)]/65">If you do these</span>
                <span className="num block text-[30px] font-semibold leading-tight tracking-[-0.02em] text-[var(--sr-accent)]">
                  <AnimatedNumber value={chosenAed} prefix="AED " />
                  <span className="ml-1 text-[14px] font-normal text-[var(--sr-fg)]/65">/mo</span>
                </span>
              </span>
              <button onClick={() => setPhone(true)} className="inline-flex h-11 items-center gap-2 border border-[var(--sr-accent)] px-4 text-[14px] text-[var(--sr-accent)] transition-colors hover:bg-[var(--sr-accent)] hover:text-[var(--sr-bg)]">
                Send to WhatsApp <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] gap-16 border-t border-[var(--sr-fg)]/10 px-6 py-24 md:grid-cols-[1.2fr_1fr] md:px-12">
        <div>
          <p className="font-mono text-[11.5px] text-[var(--sr-fg)]/65">SINCE THE PLAN STARTED · 10 DEC</p>
          <p className="num mt-5 text-[clamp(96px,11vw,170px)] font-semibold leading-[0.82] tracking-[-0.05em]">
            −{proof.pct.toFixed(0)}
            <span className="text-[0.42em] tracking-normal">%</span>
          </p>
          <p className="mt-7 max-w-[34ch] text-[18px] leading-relaxed text-[var(--sr-fg)]/70">
            Compared with what this house normally uses in the same weather. AED {fmt(proof.aedSaved)} back so far, and the next meter photo is due Sunday.
          </p>
        </div>
        <ol className="self-end">
          {[{ id: "scan" as ShellView, label: "Scan your own bill" }, { id: "zones" as ShellView, label: "Every room, worst first" }, { id: "savings" as ShellView, label: "Savings statement" }, { id: "ask" as ShellView, label: "Ask a question" }].map((r, i) => (
            <li key={r.id}>
              <button onClick={() => setView(r.id)} className="group grid w-full grid-cols-[40px_1fr_auto] items-baseline border-t border-[var(--sr-fg)]/12 py-5 text-left">
                <span className="font-mono text-[11px] text-[var(--sr-fg)]/60">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[20px] tracking-[-0.01em] text-[var(--sr-fg)]/85 group-hover:text-[var(--sr-fg)]">{r.label}</span>
                <ArrowRight className="h-4 w-4 text-[var(--sr-fg)]/40 transition-transform group-hover:translate-x-1 group-hover:text-[var(--sr-fg)]" />
              </button>
            </li>
          ))}
        </ol>
      </section>
      {phone && <PhoneSheet onClose={() => setPhone(false)} owner={building.owner.split(" ")[0]} items={items} />}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Atelier: warm cream, serif, framed panels, rounded pills.          */
/* ------------------------------------------------------------------ */

const ROMAN = ["I", "II", "III"];

export function AtelierShell({ view, setView, children }: ShellProps) {
  const { demoMode } = useVortex();
  const nav: { id: ShellView; label: string }[] = [
    { id: "home", label: "Your home" },
    { id: "scan", label: "Scan a bill" },
    { id: "ask", label: "Ask" },
    { id: "savings", label: "Reports" },
  ];
  return (
    <div className="min-h-screen bg-[#f5f0e8] text-midnight">
      <header className="sticky top-0 z-40 border-b border-[#e2d8c8] bg-[#f5f0e8]/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 pt-5 text-[12.5px] text-[#6d6252] md:px-10">
          <SitePicker />
          <span>Al Dhafra · Sample data</span>
        </div>
        <button onClick={() => setView("home")} className="mx-auto mt-1 flex items-center justify-center gap-2.5">
          <span className={cn("h-5 w-5 rounded-full border-[3px]", demoMode ? "border-[#b9ad9a]" : "border-accent")} />
          <span className="font-display text-[34px] font-normal leading-none tracking-[-0.01em]">Vortex</span>
        </button>
        <nav className="mx-auto mt-4 flex max-w-[1320px] items-center justify-center gap-10 pb-4" aria-label="Main">
          {nav.map((n) => {
            const active = n.id === view || (n.id === "savings" && REPORTS.some((r) => r.id === view));
            return (
              <button key={n.id} onClick={() => setView(n.id)} className={cn("text-[14px] transition-colors", active ? "text-midnight underline decoration-accent decoration-2 underline-offset-[10px]" : "text-[#6d6252] hover:text-midnight")}>
                {n.label}
              </button>
            );
          })}
        </nav>
      </header>
      {view === "home" ? (
        <AtelierHome setView={setView} />
      ) : (
        <main className="mx-auto max-w-[1240px] px-6 pb-24 pt-12 md:px-10">
          {REPORTS.some((r) => r.id === view) && (
            <div className="mb-10 flex flex-wrap justify-center gap-3">
              {REPORTS.map((r) => (
                <button key={r.id} onClick={() => setView(r.id)} className={cn("rounded-full border px-5 py-2 text-[13.5px] transition-colors", view === r.id ? "border-midnight bg-midnight text-white" : "border-[#d6cbb8] text-[#6d6252] hover:border-midnight hover:text-midnight")}>
                  {r.label}
                </button>
              ))}
            </div>
          )}
          {children}
        </main>
      )}
      <footer className="bg-midnight px-6 py-14 text-center text-white/60">
        <span className="font-display text-[26px] text-white">Vortex</span>
        <p className="mt-3 text-[13px]">Cooling, water and money for homes in Al Dhafra. Sample data until pilot readings replace it.</p>
      </footer>
    </div>
  );
}

function AtelierHome({ setView }: { setView: (v: ShellView) => void }) {
  const { building, bill, actions, on, set, worth, wasted, chosen, chosenAed, items } = usePlan();
  const proof = useProof();
  const [phone, setPhone] = React.useState(false);
  return (
    <>
      <section className="mx-auto grid max-w-[1320px] items-stretch gap-0 px-6 py-12 md:px-10 lg:grid-cols-[1.25fr_1fr]">
        <Twin theme="light" className="h-[560px] lg:h-[640px]" />
        <div className="flex flex-col justify-center bg-[#fbf8f3] px-8 py-14 md:px-14">
          <p className="font-display text-[18px] italic text-accent-ink">Your {bill.month} bill</p>
          <h1 className="mt-4 font-display text-[clamp(60px,6.4vw,92px)] font-normal leading-none tracking-[-0.02em]">
            <span className="mr-2 text-[0.36em] tracking-[0.06em]">AED</span>
            {fmt(Math.round(bill.aed))}
          </h1>
          <p className="mt-6 max-w-[34ch] text-[18px] leading-relaxed text-[#4c4438]">
            Of this, <span className="font-semibold text-heat">AED {fmt(wasted)}</span> went on cooling rooms that didn&apos;t need it. Three small changes this week bring it back.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a href="#plan" className="inline-flex h-12 items-center gap-2 rounded-full bg-midnight px-7 text-[14px] font-medium text-white transition-colors hover:bg-[#0b2132]">
              See this week&apos;s plan <ArrowRight className="h-4 w-4" />
            </a>
            <button onClick={() => setView("scan")} className="text-[14px] text-[#4c4438] underline decoration-[#cbbfa9] underline-offset-[6px] hover:text-midnight">
              Scan your own bill
            </button>
          </div>
        </div>
      </section>

      <section id="plan" className="scroll-mt-[150px] bg-[#ece4d6] py-24">
        <div className="mx-auto max-w-[1320px] px-6 md:px-10">
          <div className="text-center">
            <h2 className="font-display text-[clamp(40px,4vw,56px)] font-normal leading-tight">This week&apos;s plan</h2>
            <p className="mt-3 font-display text-[19px] italic text-[#6d6252]">for {building.name}</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {actions.map((a, i) => (
              <div key={a.id} className={cn("flex flex-col bg-[#fbf8f3] p-9 transition-shadow", on[a.id] && "shadow-[inset_0_0_0_2px_#20bfa9]")}>
                <span className="font-display text-[44px] italic leading-none text-accent-ink">{ROMAN[i]}</span>
                <h3 className="mt-6 font-display text-[24px] leading-snug">{a.title}</h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#5b5244]">{a.why}</p>
                <div className="mt-8 flex items-center justify-between border-t border-[#e6dccb] pt-5">
                  <span className="font-display text-[20px]">AED {worth(a.id)} <span className="text-[14px] text-[#7d7262]">a month</span></span>
                  <button
                    onClick={() => set[a.id](!on[a.id])}
                    aria-pressed={on[a.id]}
                    className={cn("inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] transition-colors", on[a.id] ? "border-accent bg-accent text-midnight" : "border-[#cbbfa9] text-[#4c4438] hover:border-midnight")}
                  >
                    {on[a.id] ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={3} /> Added
                      </>
                    ) : (
                      "Add to plan"
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-col items-center gap-6 text-center">
            <p className="font-display text-[26px]">
              {chosen.length ? (
                <>
                  Together, <AnimatedNumber value={chosenAed} prefix="AED " /> a month off your bill.
                </>
              ) : (
                "Add the changes you'll make this week."
              )}
            </p>
            <button onClick={() => setPhone(true)} className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-[14px] font-medium text-midnight transition-colors hover:bg-[#3fd0bc]">
              Send the plan to WhatsApp <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[900px] px-6 py-24 text-center">
        <p className="font-display text-[18px] italic text-accent-ink">Since the plan started on 10 December</p>
        <p className="mt-5 font-display text-[clamp(64px,7vw,96px)] leading-none">{proof.pct.toFixed(0)}% less</p>
        <p className="mx-auto mt-5 max-w-[40ch] text-[18px] leading-relaxed text-[#4c4438]">
          electricity than this home normally uses in this weather. AED {fmt(proof.aedSaved)} saved so far.
        </p>
      </section>
      {phone && <PhoneSheet onClose={() => setPhone(false)} owner={building.owner.split(" ")[0]} items={items} />}
    </>
  );
}
