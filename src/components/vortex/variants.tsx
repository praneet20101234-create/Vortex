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
/* Showroom: black, full-bleed house, bold uppercase type.            */
/* ------------------------------------------------------------------ */

export function ShowroomShell({ view, setView, children }: ShellProps) {
  const { demoMode } = useVortex();
  const home = view === "home";
  const nav: { id: ShellView; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "scan", label: "Scan a bill" },
    { id: "ask", label: "Ask" },
    { id: "savings", label: "Reports" },
  ];
  return (
    <div className="min-h-screen bg-[#05090c] text-white">
      <header className={cn("inset-x-0 top-0 z-40 print:hidden", home ? "absolute" : "sticky border-b border-white/10 bg-[#05090c]")}>
        <div className="mx-auto grid h-[76px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-6 md:px-12">
          <button onClick={() => setView("home")} className="flex items-center gap-2 justify-self-start text-[15px] font-semibold uppercase tracking-[0.42em]">
            Vortex
            <span className={cn("h-1.5 w-1.5 rounded-full", demoMode ? "bg-white/30" : "bg-accent")} />
          </button>
          <nav className="hidden items-center gap-10 md:flex" aria-label="Main">
            {nav.map((n) => {
              const active = n.id === view || (n.id === "savings" && REPORTS.some((r) => r.id === view));
              return (
                <button
                  key={n.id}
                  onClick={() => setView(n.id)}
                  className={cn("border-b py-1.5 text-[12px] font-medium uppercase tracking-[0.2em] transition-colors", active ? "border-white text-white" : "border-transparent text-white/60 hover:text-white")}
                >
                  {n.label}
                </button>
              );
            })}
          </nav>
          <SitePicker className="justify-self-end text-[12px] uppercase tracking-[0.14em] text-white/70" />
        </div>
      </header>
      {home ? (
        <ShowroomHome setView={setView} />
      ) : (
        <main className="bg-[#f3f4f5] text-ink">
          <div className="mx-auto max-w-[1300px] px-6 pb-24 pt-12 md:px-12">
            {REPORTS.some((r) => r.id === view) && (
              <div className="mb-8 flex flex-wrap gap-8 border-b border-black/10">
                {REPORTS.map((r) => (
                  <button key={r.id} onClick={() => setView(r.id)} className={cn("-mb-px border-b-2 pb-3 text-[12px] font-semibold uppercase tracking-[0.16em]", view === r.id ? "border-[#05090c] text-[#05090c]" : "border-transparent text-black/45 hover:text-black")}>
                    {r.label}
                  </button>
                ))}
              </div>
            )}
            {children}
          </div>
        </main>
      )}
      <footer className="border-t border-white/10 px-6 py-10 text-[11px] uppercase tracking-[0.18em] text-white/40 md:px-12">
        <div className="mx-auto flex max-w-[1600px] flex-wrap justify-between gap-4">
          <span>Vortex · Al Dhafra</span>
          <span>Sample data until pilot readings replace it</span>
        </div>
      </footer>
    </div>
  );
}

function ShowroomHome({ setView }: { setView: (v: ShellView) => void }) {
  const { building, bill, actions, on, set, worth, wasted, chosen, chosenAed, items } = usePlan();
  const proof = useProof();
  const [phone, setPhone] = React.useState(false);
  return (
    <>
      <section className="relative h-screen min-h-[720px] overflow-hidden">
        <Twin theme="black" className="absolute inset-0" hint={false} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,9,12,0.65)_0%,rgba(5,9,12,0)_22%,rgba(5,9,12,0)_50%,rgba(5,9,12,0.92)_82%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-[150px] mx-auto max-w-[1600px] px-6 md:px-12">
          <p className="text-[12px] font-medium uppercase tracking-[0.24em] text-white/60">
            {bill.month} bill · {building.name}
          </p>
          <h1 className="num mt-4 text-[clamp(72px,9vw,136px)] font-bold uppercase leading-[0.9] tracking-[-0.035em]">
            <span className="mr-3 align-top text-[0.3em] font-semibold tracking-[0.08em]">AED</span>
            {fmt(Math.round(bill.aed))}
          </h1>
          <p className="mt-5 text-[15px] font-medium uppercase tracking-[0.16em] text-white/85">
            <span className="text-[#e08a5f]">AED {fmt(wasted)}</span> of it cooled rooms that didn&apos;t need it
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto grid max-w-[1600px] grid-cols-1 px-6 md:grid-cols-4 md:px-12">
            {actions.map((a, i) => (
              <button
                key={a.id}
                onClick={() => set[a.id](!on[a.id])}
                aria-pressed={on[a.id]}
                className={cn("group border-t-2 py-6 pr-6 text-left transition-colors", on[a.id] ? "border-accent" : "border-white/20 hover:border-white/60")}
              >
                <span className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                  {String(i + 1).padStart(2, "0")}
                  {on[a.id] && <Check className="h-3.5 w-3.5 text-accent" strokeWidth={3} />}
                </span>
                <span className={cn("mt-2 block text-[14px] font-semibold uppercase leading-snug tracking-[0.08em]", on[a.id] ? "text-white" : "text-white/75 group-hover:text-white")}>{a.title}</span>
                <span className="mt-1 block text-[13px] text-white/50">AED {worth(a.id)} a month</span>
              </button>
            ))}
            <div className="flex items-center justify-between gap-4 border-t-2 border-white/20 py-6 md:justify-end">
              <span className="text-right">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">You save</span>
                <span className="num block text-[26px] font-bold">
                  <AnimatedNumber value={chosenAed} prefix="AED " />
                </span>
              </span>
              <button onClick={() => setPhone(true)} className="inline-flex h-12 items-center gap-2 bg-white px-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#05090c] transition-colors hover:bg-accent">
                WhatsApp <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1600px] gap-16 px-6 py-28 md:grid-cols-2 md:px-12">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.24em] text-white/50">Since the plan started</p>
          <p className="num mt-4 text-[clamp(88px,11vw,168px)] font-bold leading-[0.85] tracking-[-0.04em]">
            −{proof.pct.toFixed(0)}
            <span className="text-[0.4em]">%</span>
          </p>
          <p className="mt-6 max-w-[36ch] text-[17px] leading-relaxed text-white/70">
            Less electricity than this home normally uses in this weather. AED {fmt(proof.aedSaved)} saved so far{chosen.length ? "" : ""}.
          </p>
        </div>
        <div className="flex flex-col justify-end">
          {[{ id: "scan" as ShellView, label: "Scan your own bill" }, ...REPORTS.slice(1, 3), { id: "ask" as ShellView, label: "Ask Vortex anything" }].map((r) => (
            <button key={r.id} onClick={() => setView(r.id)} className="group flex items-center justify-between border-b border-white/15 py-6 text-left">
              <span className="text-[20px] font-semibold uppercase tracking-[0.06em]">{r.label}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-[#05090c]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          ))}
        </div>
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
