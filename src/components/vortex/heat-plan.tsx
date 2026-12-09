"use client";
import * as React from "react";
import { CheckCheck, Send, Phone, Video, MoreVertical, Languages, RotateCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, sleep } from "@/lib/utils";
import type { Building } from "@/lib/types";
import { useVortex } from "./store";

type Bubble = { from: "vortex" | "user"; text: string; time: string };
type Audience = "owner" | "tenant";

function planFor(b: Building, who: Audience, arabic: boolean): Bubble[] {
  const ranked = [...b.zones].sort((a, z) => z.wasteScore - a.wasteScore);
  const [z1, z2, z3] = ranked;
  const dec = b.monthlyKwh[11];
  const cooling = Math.round((dec.kwh * dec.coolingPct) / 100);
  const save = Math.round(cooling * 0.14);
  const aed = Math.round((save * dec.aed) / dec.kwh);
  const water = Math.round(save * 1.9);
  if (arabic) {
    return [
      { from: "vortex", time: "07:30", text: `صباح الخير ☀️ هذه خطة الحرارة لهذا الأسبوع لـ ${b.name}.` },
      { from: "vortex", time: "07:30", text: `١) ${z1.name} (${z1.id}): ارفع الحرارة إلى ${z1.setpointC + 2}° ✅\n٢) ${z2.name}: أطفئ التكييف عندما تكون الغرفة فارغة ⏰\n٣) أغلق الستائر في الجهة الغربية بعد الساعة ٣ 🌇` },
      { from: "vortex", time: "07:31", text: `التوفير المتوقع: ${aed} درهم و${water.toLocaleString()} لتر من الماء المحلّى هذا الشهر 💧` },
      { from: "user", time: "07:42", text: "تم 👍" },
      { from: "vortex", time: "07:42", text: "ممتاز! سنقيس التوفير من قراءة العداد القادمة. اكتب «تم» عند كل خطوة." },
    ];
  }
  if (who === "tenant") {
    return [
      { from: "vortex", time: "07:30", text: `Good morning ☀️ Your Heat Plan for this week at ${b.name}. Three small things, no discomfort:` },
      { from: "vortex", time: "07:30", text: `1️⃣ ${z1.name}: set it to ${z1.setpointC + 2} °C with the fan on. Feels the same.\n2️⃣ Leaving for school or work? Tap the AC off in ${z2.name}.\n3️⃣ Curtains shut on the west side after 3 pm 🌇` },
      { from: "vortex", time: "07:31", text: `Together that saves about ${water.toLocaleString()} L of desalinated water this month. That is ${Math.round(water / 1.5).toLocaleString()} bottles 💧` },
      { from: "user", time: "07:44", text: "Done for the majlis ✅" },
      { from: "vortex", time: "07:44", text: "Great job! You're #2 in Ruwais this week. Reply DONE for the next one." },
    ];
  }
  return [
    { from: "vortex", time: "07:30", text: `Good morning ${b.owner.split(" ")[0]} ☀️ Here's this week's Heat Plan for ${b.name}.` },
    { from: "vortex", time: "07:30", text: `🔥 Biggest leak: ${z1.id} ${z1.name}. ${z1.issue}.\n\n1️⃣ ${z1.name}: ${z1.setpointC} → ${z1.setpointC + 2} °C\n2️⃣ ${z2.name}: AC off 22:00–06:00 (${z2.issue.toLowerCase()})\n3️⃣ ${z3.name}: clean filter, check door seal` },
    { from: "vortex", time: "07:31", text: `💰 Expected: AED ${aed.toLocaleString()} off December\n💧 ${water.toLocaleString()} L desalinated water saved\n🌍 ${Math.round(save * 0.42).toLocaleString()} kg CO2 avoided` },
    { from: "user", time: "07:52", text: "Ok done 1 and 2. Filter on Thursday" },
    { from: "vortex", time: "07:52", text: "Logged ✅ I'll check your next meter reading on Sunday and send your Savings Statement." },
  ];
}

export function HeatPlan() {
  const { building } = useVortex();
  const [who, setWho] = React.useState<Audience>("owner");
  const [arabic, setArabic] = React.useState(false);
  const [shown, setShown] = React.useState<Bubble[]>([]);
  const [typing, setTyping] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const scroller = React.useRef<HTMLDivElement>(null);
  const runId = React.useRef(0);

  React.useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  React.useEffect(() => {
    runId.current++;
    setShown([]);
    setTyping(false);
    setSending(false);
  }, [building.id, who, arabic]);

  async function send() {
    const id = ++runId.current;
    setSending(true);
    setShown([]);
    for (const b of planFor(building, who, arabic)) {
      if (b.from === "vortex") {
        setTyping(true);
        await sleep(900);
      } else {
        await sleep(1100);
      }
      if (runId.current !== id) return;
      setTyping(false);
      setShown((s) => [...s, b]);
      await sleep(250);
    }
    if (runId.current === id) setSending(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
      <Card>
        <CardHeader>
          <CardTitle>WhatsApp Heat Plan</CardTitle>
          <CardDescription>
            No app, no smart thermostat, no BMS. Every Sunday Vortex sends 3 actions on WhatsApp and tracks who did them.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["owner", "tenant"] as Audience[]).map((a) => (
              <Button key={a} variant={who === a ? "default" : "secondary"} size="sm" onClick={() => setWho(a)}>
                {a === "owner" ? `Owner (${building.owner})` : `Tenant (${building.tenant})`}
              </Button>
            ))}
            <Button variant={arabic ? "default" : "outline"} size="sm" onClick={() => setArabic(!arabic)}>
              <Languages /> العربية
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["1", "Bill or meter photo in", "Owner sends a bill photo or a meter reading."],
              ["2", "3 actions out", "Ranked by AED and litres saved, in plain words."],
              ["3", "Savings proven", "Next reading becomes a weather-adjusted Savings Statement."],
            ].map(([n, t, d]) => (
              <div key={n} className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                <div className="text-2xl font-black text-cyan-300">{n}</div>
                <div className="text-sm font-semibold text-white">{t}</div>
                <div className="text-xs text-slate-400">{d}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="whatsapp" size="lg" onClick={send} disabled={sending}>
              <Send /> Send this week&apos;s Heat Plan
            </Button>
            <Button variant="ghost" size="lg" onClick={() => { runId.current++; setShown([]); setSending(false); setTyping(false); }}>
              <RotateCcw /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="mx-auto w-full max-w-[380px] rounded-[2.5rem] border-[10px] border-slate-800 bg-slate-800 shadow-2xl">
        <div className="overflow-hidden rounded-[1.9rem]">
          <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400 text-sm font-black text-slate-950">V</div>
            <div className="flex-1">
              <div className="text-sm font-semibold">Vortex Heat Coach</div>
              <div className="text-[11px] text-emerald-100">{typing ? "typing…" : "online"}</div>
            </div>
            <Video className="h-4 w-4" />
            <Phone className="h-4 w-4" />
            <MoreVertical className="h-4 w-4" />
          </div>
          <div
            ref={scroller}
            dir={arabic ? "rtl" : "ltr"}
            className="h-[480px] space-y-2 overflow-y-auto bg-[#0b141a] bg-[radial-gradient(#1f2c33_1px,transparent_1px)] p-3 [background-size:16px_16px]"
          >
            {shown.length === 0 && !typing && (
              <div className="mx-auto mt-40 w-fit rounded-lg bg-[#182229] px-3 py-1.5 text-center text-xs text-slate-300">
                Tap “Send this week&apos;s Heat Plan”
              </div>
            )}
            {shown.map((b, i) => (
              <div key={i} className={cn("flex", b.from === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-[13px] leading-snug text-white shadow",
                    b.from === "user" ? "rounded-tr-none bg-[#005c4b]" : "rounded-tl-none bg-[#202c33]"
                  )}
                >
                  {b.text}
                  <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                    {b.time}
                    {b.from === "user" && <CheckCheck className="h-3 w-3 text-sky-400" />}
                  </div>
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex">
                <div className="flex gap-1 rounded-lg rounded-tl-none bg-[#202c33] px-3 py-3">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d * 120}ms` }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
