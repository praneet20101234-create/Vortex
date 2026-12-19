"use client";
import * as React from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowRight, Check, CheckCheck, X } from "lucide-react";
import { cn, fmt, sleep } from "@/lib/utils";
import { useVortex } from "./store";
import type { Bubble } from "./heat-plan";
import { AnimatedNumber } from "./animated-number";
import type { ZoneView, SceneColors } from "./twin-canvas";

const TwinCanvas = dynamic(() => import("./twin-canvas"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-[13px] tracking-wide text-white/50">Loading the building…</div>,
});

/** Share of the cooling bill each action recovers. Same factors as the what-if model in store.tsx. */
const ACTION_SHARE = { warmer: 0.12, rest: 0.07, shade: 0.04 } as const;
type ActionId = keyof typeof ACTION_SHARE;

function useBill() {
  const { building, scan } = useVortex();
  const dec = building.monthlyKwh[11];
  if (scan) {
    const month = new Date(scan.billing_month + "-01").toLocaleString("en-GB", { month: "long" });
    const tariff = scan.amount_aed / scan.kwh;
    return { month, aed: scan.amount_aed, coolingAed: scan.cooling_kwh * tariff, coolingKwh: scan.cooling_kwh, coolingPct: scan.cooling_share_pct, scanned: true };
  }
  const coolingKwh = (dec.kwh * dec.coolingPct) / 100;
  return { month: "December", aed: dec.aed, coolingAed: (dec.aed * dec.coolingPct) / 100, coolingKwh, coolingPct: dec.coolingPct, scanned: false };
}

export function usePlan() {
  const { building, setSetpointDelta, nightSetback, setNightSetback, shadeWest, setShadeWest, setpointDelta } = useVortex();
  const bill = useBill();
  const ranked = React.useMemo(() => [...building.zones].sort((a, z) => z.wasteScore - a.wasteScore), [building]);
  const worst = ranked[0];
  const allDay = ranked.find((z) => z.hoursOn >= 20) ?? ranked[1];
  const westRoom = ranked.find((z) => z.facing === "W" && z.id !== worst.id) ?? ranked[2];

  const on: Record<ActionId, boolean> = { warmer: setpointDelta >= 2, rest: nightSetback, shade: shadeWest };
  const set: Record<ActionId, (v: boolean) => void> = {
    warmer: (v) => setSetpointDelta(v ? 2 : 0),
    rest: setNightSetback,
    shade: setShadeWest,
  };
  const worth = (id: ActionId) => Math.round(bill.coolingAed * ACTION_SHARE[id]);
  const wasted = (Object.keys(ACTION_SHARE) as ActionId[]).reduce((s, id) => s + worth(id), 0);
  const chosen = (Object.keys(ACTION_SHARE) as ActionId[]).filter((id) => on[id]);
  const chosenAed = chosen.reduce((s, id) => s + worth(id), 0);

  const actions: { id: ActionId; title: string; why: string }[] = [
    { id: "warmer", title: "Set every AC two degrees warmer", why: `The ${worst.name.toLowerCase()} is set to ${worst.setpointC} °C. At ${worst.setpointC + 2} °C with a fan on, it feels the same.` },
    { id: "rest", title: "Let empty rooms rest", why: `The ${allDay.name.toLowerCase()} runs ${allDay.hoursOn} hours a day. Set it to 27 °C when nobody is in.` },
    { id: "shade", title: "Close the west curtains after 3 pm", why: `The afternoon sun heats the ${westRoom.name.toLowerCase()} wall. Curtains keep it out.` },
  ];

  const items = (chosen.length ? actions.filter((x) => on[x.id]) : actions).map((x) => ({ title: x.title, titleAr: AR[x.id], aed: worth(x.id) }));
  return { building, bill, actions, on, set, worth, wasted, chosen, chosenAed, items };
}

export function Home() {
  const { building, bill, actions, on, set, worth, wasted, chosen, chosenAed, items } = usePlan();
  const [phone, setPhone] = React.useState(false);

  return (
    <>
      {/* 1. The bill, in one sentence */}
      <section className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1100px] flex-col items-center justify-center px-6 py-20 text-center">
        <p className="eyebrow">
          {building.name} · {bill.month} bill{bill.scanned ? " (scanned)" : ""}
        </p>
        <h1 className="display mt-8 text-[clamp(72px,11vw,148px)] leading-[0.95] text-midnight">
          <span className="mr-[0.12em] align-[0.42em] text-[0.32em] tracking-[0.08em]">AED</span>
          {fmt(Math.round(bill.aed))}
        </h1>
        <p className="mt-8 max-w-[22ch] font-display text-[clamp(24px,2.6vw,34px)] font-light leading-[1.25] text-ink">
          <span className="text-heat">AED {fmt(wasted)}</span> of it cooled rooms that didn&apos;t need it.
        </p>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <a href="#plan" className="btn-primary">
            Show me what to do <ArrowDown className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* 2. Where, and what to do */}
      <section id="plan" className="scroll-mt-[72px] bg-midnight text-white">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[1.15fr_1fr]">
          <Twin />
          <div className="flex flex-col justify-center px-6 py-16 md:px-14 lg:py-20">
            <p className="eyebrow !text-white/55">This week</p>
            <h2 className="display mt-4 text-[clamp(36px,3.6vw,52px)] leading-[1.05]">Three things to do</h2>
            <ol className="mt-10 border-t border-white/15">
              {actions.map((a, i) => (
                <li key={a.id} className="border-b border-white/15">
                  <button
                    onClick={() => set[a.id](!on[a.id])}
                    aria-pressed={on[a.id]}
                    className="group grid w-full grid-cols-[44px_1fr_auto] items-start gap-4 py-6 text-left"
                  >
                    <span className="display pt-0.5 text-[22px] text-white/40">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block text-[18px] font-medium leading-snug">{a.title}</span>
                      <span className="mt-1.5 block text-[14.5px] leading-relaxed text-white/60">{a.why}</span>
                    </span>
                    <span className="flex flex-col items-end gap-3">
                      <span className="num text-[18px]">
                        <span className="unit-pre">AED</span>
                        {worth(a.id)}
                      </span>
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full border transition-colors duration-200",
                          on[a.id] ? "border-accent bg-accent text-midnight" : "border-white/35 text-transparent group-hover:border-white/70"
                        )}
                      >
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow !text-white/55">Off your bill each month</p>
                <p className="display mt-2 text-[44px] leading-none text-accent">
                  <AnimatedNumber value={chosenAed} prefix="AED " />
                </p>
                <p className="mt-2 text-[14px] text-white/55">
                  {chosen.length === 0 ? "Tick the ones you'll do." : `That's AED ${fmt(chosenAed * 12)} a year.`}
                </p>
              </div>
              <button onClick={() => setPhone(true)} className="btn-accent">
                Send it to WhatsApp <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Proof */}
      <Proof />

      {phone && (
        <PhoneSheet
          onClose={() => setPhone(false)}
          owner={building.owner.split(" ")[0]}
          items={items}
        />
      )}
    </>
  );
}

export function Twin({ theme = "dark", className, hint = true, colors }: { theme?: "dark" | "black" | "light"; className?: string; hint?: boolean; colors?: SceneColors }) {
  const { building, setpointDelta, nightSetback, shadeWest } = useVortex();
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
  return (
    <div className={cn("relative", className ?? "h-[520px] lg:h-auto lg:min-h-[760px]")}>
      <TwinCanvas zones={zones} floors={building.floors} cols={building.cols} selected={selected} onSelect={setSelected} shadeWest={shadeWest} theme={theme} colors={colors} />
      {hint && (
        <p className={cn("pointer-events-none absolute bottom-6 left-6 text-[13px] md:left-10", theme === "light" ? "text-ink/50" : "text-white/45")}>
          Tap a room to see why.
        </p>
      )}
      {sel && (
        <div key={sel.id} className="animate-in absolute left-6 top-6 w-72 bg-white p-5 text-ink md:left-10 md:top-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Room {sel.id}</p>
              <p className="mt-1 font-display text-[22px] leading-tight text-midnight">{sel.name}</p>
            </div>
            <button aria-label="Close" onClick={() => setSelected(null)} className="-mr-1 -mt-1 p-1 text-muted hover:text-ink">
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-[15px] leading-snug">{sel.issue === "Normal" ? "Nothing to fix here." : sel.issue + "."}</p>
          <p className="mt-3 text-[13px] text-muted">
            {sel.tempC.toFixed(1)} °C now · AC on {sel.hoursOn} h a day
          </p>
        </div>
      )}
    </div>
  );
}

export function useProof() {
  const { building } = useVortex();
  const avgCdd = building.cdd.reduce((s, c) => s + c, 0) / building.cdd.length;
  const after = building.baselineKwh.slice(5).map((b, k) => ({ expected: Math.round(b * (0.7 + 0.3 * (building.cdd[k + 5] / avgCdd))), actual: building.actualKwh[k + 5] }));
  const saved = after.reduce((s, d) => s + (d.expected - d.actual), 0);
  const pct = (saved / after.reduce((s, d) => s + d.expected, 0)) * 100;
  const dec = building.monthlyKwh[11];
  return { pct, aedSaved: saved * (dec.aed / dec.kwh) };
}

function Proof() {
  const { building } = useVortex();
  const avgCdd = building.cdd.reduce((s, c) => s + c, 0) / building.cdd.length;
  const after = building.baselineKwh.slice(5).map((b, k) => {
    const i = k + 5;
    return { expected: Math.round(b * (0.7 + 0.3 * (building.cdd[i] / avgCdd))), actual: building.actualKwh[i] };
  });
  const saved = after.reduce((s, d) => s + (d.expected - d.actual), 0);
  const pct = (saved / after.reduce((s, d) => s + d.expected, 0)) * 100;
  const dec = building.monthlyKwh[11];
  const aedSaved = saved * (dec.aed / dec.kwh);
  return (
    <section className="mx-auto max-w-[900px] px-6 py-32 text-center">
      <p className="eyebrow">Since the plan started on 10 December</p>
      <p className="display mt-8 text-[clamp(72px,9vw,120px)] leading-none text-midnight">
        {pct.toFixed(0)}
        <span className="text-[0.45em]">% less</span>
      </p>
      <p className="mx-auto mt-6 max-w-[34ch] font-display text-[clamp(22px,2.2vw,28px)] font-light leading-snug text-ink">
        than this home normally uses in this weather. AED {fmt(aedSaved)} saved so far.
      </p>
    </section>
  );
}

const AR: Record<ActionId, string> = {
  warmer: "ارفع حرارة كل مكيف درجتين",
  rest: "اضبط الغرف الفارغة على ٢٧ درجة",
  shade: "أغلق الستائر الغربية بعد الساعة ٣",
};

type PlanItem = { title: string; titleAr: string; aed: number };

function bubbles(owner: string, items: PlanItem[], arabic: boolean): Bubble[] {
  const total = items.reduce((s, i) => s + i.aed, 0);
  if (arabic)
    return [
      { from: "vortex", time: "07:30", text: `صباح الخير ${owner}. خطة هذا الأسبوع:` },
      { from: "vortex", time: "07:30", text: items.map((it, n) => `${n + 1}. ${it.titleAr}`).join("\n") },
      { from: "vortex", time: "07:31", text: `التوفير المتوقع: ${total} درهم هذا الشهر.` },
      { from: "user", time: "07:42", text: "تم" },
      { from: "vortex", time: "07:42", text: "ممتاز. أرسل صورة العداد يوم الأحد وسأريك الفرق." },
    ];
  return [
    { from: "vortex", time: "07:30", text: `Morning ${owner}. Here's this week's plan:` },
    { from: "vortex", time: "07:30", text: items.map((it, n) => `${n + 1}. ${it.title}`).join("\n") },
    { from: "vortex", time: "07:31", text: `Do ${items.length === 1 ? "this" : items.length === 2 ? "both" : "all three"} and your bill drops by about AED ${total} a month.` },
    { from: "user", time: "07:52", text: "ok, done the first one" },
    { from: "vortex", time: "07:52", text: "Great. Send me a meter photo on Sunday and I'll show you what changed." },
  ];
}

export function PhoneSheet({ onClose, owner, items }: { onClose: () => void; owner: string; items: PlanItem[] }) {
  const [arabic, setArabic] = React.useState(false);
  const [shown, setShown] = React.useState<Bubble[]>([]);
  const [typing, setTyping] = React.useState(false);
  const scroller = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let live = true;
    setShown([]);
    (async () => {
      await sleep(300);
      for (const b of bubbles(owner, items, arabic)) {
        if (!live) return;
        if (b.from === "vortex") {
          setTyping(true);
          await sleep(800);
        } else await sleep(1000);
        if (!live) return;
        setTyping(false);
        setShown((s) => [...s, b]);
        await sleep(200);
      }
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arabic]);

  React.useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  React.useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-midnight/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="animate-in flex flex-col items-center gap-5" onClick={(e) => e.stopPropagation()}>
        <div className="w-[360px] max-w-full overflow-hidden rounded-[2.2rem] border-[9px] border-[#0a1d2b] bg-[#0a1d2b]">
          <div className="overflow-hidden rounded-[1.7rem]">
            <div className="flex items-center gap-3 bg-[#f0f2f5] px-4 py-3 text-[#111b21]">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-midnight font-display text-sm text-white">V</div>
              <div>
                <div className="text-sm font-semibold">Vortex</div>
                <div className="text-[11px] text-[#667781]">{typing ? "typing…" : "online"}</div>
              </div>
            </div>
            <div ref={scroller} dir={arabic ? "rtl" : "ltr"} className="h-[min(460px,62vh)] space-y-2 overflow-y-auto bg-[#efeae2] p-3">
              {shown.map((b, i) => (
                <div key={i} className={cn("flex", b.from === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-[13px] leading-snug text-[#111b21] shadow-sm", b.from === "user" ? "rounded-tr-none bg-[#d9fdd3]" : "rounded-tl-none bg-white")}>
                    {b.text}
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                      {b.time}
                      {b.from === "user" && <CheckCheck className="h-3 w-3 text-[#53bdeb]" />}
                    </div>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex">
                  <div className="flex gap-1 rounded-lg rounded-tl-none bg-white px-3 py-3 shadow-sm">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-[#8696a0]" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-8 text-[14px] text-white/80">
          <button onClick={() => setArabic((a) => !a)} className="underline-offset-4 hover:text-white hover:underline">
            {arabic ? "English" : "العربية"}
          </button>
          <button onClick={onClose} className="underline-offset-4 hover:text-white hover:underline">
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
