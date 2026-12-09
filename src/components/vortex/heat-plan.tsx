"use client";
import * as React from "react";
import { CheckCheck, Send, Phone, Video, MoreVertical, RotateCcw } from "lucide-react";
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
      { from: "vortex", time: "07:30", text: `صباح الخير. هذه خطة هذا الأسبوع لـ ${b.name}:` },
      { from: "vortex", time: "07:30", text: `١) ${z1.name} (${z1.id}): ارفع الحرارة إلى ${z1.setpointC + 2}°\n٢) ${z2.name}: أطفئ التكييف عندما تكون الغرفة فارغة\n٣) أغلق الستائر في الجهة الغربية بعد الساعة ٣` },
      { from: "vortex", time: "07:31", text: `التوفير المتوقع: ${aed} درهم و${water.toLocaleString()} لتر من الماء المحلّى هذا الشهر.` },
      { from: "user", time: "07:42", text: "تم" },
      { from: "vortex", time: "07:42", text: "ممتاز! سنقيس التوفير من قراءة العداد القادمة. اكتب «تم» عند كل خطوة." },
    ];
  }
  if (who === "tenant") {
    return [
      { from: "vortex", time: "07:30", text: `Morning. Three things for this week at ${b.name}. None of them should make the house less comfortable:` },
      { from: "vortex", time: "07:30", text: `1. ${z1.name}: ${z1.setpointC + 2} °C with the fan on. It feels about the same.\n2. ${z2.name}: AC off when everyone leaves in the morning.\n3. West-side curtains closed after 3 pm.` },
      { from: "vortex", time: "07:31", text: `That's about ${water.toLocaleString()} L of desalinated water this month, roughly ${Math.round(water / 1.5).toLocaleString()} big bottles.` },
      { from: "user", time: "07:44", text: "done the majlis" },
      { from: "vortex", time: "07:44", text: "Thanks. I'll compare Sunday's meter reading with last week and send you the result." },
    ];
  }
  return [
    { from: "vortex", time: "07:30", text: `Morning ${b.owner.split(" ")[0]}. This week's plan for ${b.name}:` },
    { from: "vortex", time: "07:30", text: `Biggest waste is ${z1.id}, the ${z1.name.toLowerCase()}. ${z1.issue}.\n\n1. ${z1.name}: ${z1.setpointC} → ${z1.setpointC + 2} °C\n2. ${z2.name}: AC off 22:00 to 06:00\n3. ${z3.name}: clean the filter, check the door seal` },
    { from: "vortex", time: "07:31", text: `If all three are done: about AED ${aed.toLocaleString()} off December, ${water.toLocaleString()} L less desalinated water, ${Math.round(save * 0.42).toLocaleString()} kg less CO2.` },
    { from: "user", time: "07:52", text: "ok did 1 and 2. filter on thursday" },
    { from: "vortex", time: "07:52", text: "Noted. Send me a meter photo on Sunday and I'll show you what changed." },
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
          <CardTitle>This week&apos;s Heat Plan</CardTitle>
          <CardDescription>
            Every Sunday the owner or tenant gets three things to do this week, on WhatsApp. No app to install and no new hardware. Replies are logged so we know what was done.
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
              العربية
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["01", "A photo comes in", "The owner sends a bill or a meter reading."],
              ["02", "Three actions go out", "Picked by money and water saved, in plain words."],
              ["03", "We check the meter", "The next reading goes into the savings statement."],
            ].map(([n, t, d]) => (
              <div key={n} className="border-t-2 border-accent pt-2">
                <div className="num text-sm text-accent-ink">{n}</div>
                <div className="text-sm font-semibold text-ink">{t}</div>
                <div className="text-xs text-muted">{d}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="whatsapp" size="lg" onClick={send} disabled={sending}>
              <Send /> Send the plan
            </Button>
            <Button variant="ghost" size="lg" onClick={() => { runId.current++; setShown([]); setSending(false); setTyping(false); }}>
              <RotateCcw /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="mx-auto w-full max-w-[370px] rounded-[2.2rem] border-[9px] border-[#2a2622] bg-[#2a2622] shadow-[0_20px_40px_-24px_rgba(29,26,22,0.6)]">
        <div className="overflow-hidden rounded-[1.9rem]">
          <div className="flex items-center gap-3 bg-[#f0f2f5] px-4 py-3 text-[#111b21]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-display text-sm text-paper">V</div>
            <div className="flex-1">
              <div className="text-sm font-semibold">Vortex</div>
              <div className="text-[11px] text-[#667781]">{typing ? "typing…" : "online"}</div>
            </div>
            <Video className="h-4 w-4" />
            <Phone className="h-4 w-4" />
            <MoreVertical className="h-4 w-4" />
          </div>
          <div
            ref={scroller}
            dir={arabic ? "rtl" : "ltr"}
            className="h-[480px] space-y-2 overflow-y-auto bg-[#efeae2] p-3"
          >
            {shown.length === 0 && !typing && (
              <div className="mx-auto mt-40 w-fit rounded-md bg-[#fff8c5] px-3 py-1.5 text-center text-xs text-[#54656f]">
                Press “Send the plan”
              </div>
            )}
            {shown.map((b, i) => (
              <div key={i} className={cn("flex", b.from === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-[13px] leading-snug text-[#111b21] shadow-sm",
                    b.from === "user" ? "rounded-tr-none bg-[#d9fdd3]" : "rounded-tl-none bg-white"
                  )}
                >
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
    </div>
  );
}
