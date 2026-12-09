"use client";
import * as React from "react";
import { Bot, Send, User, Building2, Home } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import { useVortex } from "./store";
import { fallbackAnswer } from "@/lib/chat-fallback";
import { sleep } from "@/lib/utils";

const SUGGESTIONS: Record<"owner" | "tenant", string[]> = {
  owner: ["Why is my December bill so high?", "Which room should I fix first?", "How much desal water does my AC use?"],
  tenant: ["I feel hot at 24 °C, what can I do?", "What can I do without spending money?", "كيف أوفر في فاتورة الكهرباء؟"],
};

export function AskVortex() {
  const { building, demoMode } = useVortex();
  const [role, setRole] = React.useState<"owner" | "tenant">("owner");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const bottom = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  React.useEffect(() => setMessages([]), [building.id, role]);

  async function ask(text: string) {
    if (!text.trim() || busy) return;
    const next: ChatMessage[] = [...messages, { role: "user", content: text.trim() }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const local = async () => {
      // Offline / Demo Mode: stream the cached answer word by word.
      const text = fallbackAnswer(building, role, text0);
      let acc = "";
      for (const w of text.split(/(\s+)/)) {
        acc += w;
        setMessages([...next, { role: "assistant", content: acc }]);
        await sleep(18);
      }
    };
    const text0 = text.trim();
    if (demoMode) {
      await local();
      setBusy(false);
      return;
    }
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, role, buildingId: building.id }),
      });
      if (!res.ok || !res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
    } catch {
      await local();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex h-[640px] flex-col">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-cyan-300" /> Ask Vortex
          </CardTitle>
          <CardDescription>One assistant, two voices: money for the owner, comfort for the tenant. Knows this building&apos;s data.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={role === "owner" ? "default" : "secondary"} onClick={() => setRole("owner")}>
            <Building2 /> Owner
          </Button>
          <Button size="sm" variant={role === "tenant" ? "default" : "secondary"} onClick={() => setRole("tenant")}>
            <Home /> Tenant
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/50 p-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="text-sm text-slate-400">Try one of these:</div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS[role].map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 hover:border-cyan-400 hover:text-white"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "assistant" && (
                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                dir="auto"
                className={cn(
                  "max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed",
                  m.role === "user" ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-100"
                )}
              >
                {m.content || <span className="inline-block h-4 w-2 animate-pulse bg-slate-400" />}
              </div>
              {m.role === "user" && (
                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-700">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          <div ref={bottom} />
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            dir="auto"
            placeholder={role === "owner" ? "Ask about your bill, rooms, savings…" : "Ask about comfort, habits, water…"}
            className="h-11 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 text-[15px] text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <Button type="submit" size="lg" disabled={busy || !input.trim()}>
            <Send />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
