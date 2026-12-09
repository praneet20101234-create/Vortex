"use client";
import * as React from "react";
import { Send } from "lucide-react";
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
          <CardTitle>Ask about this building</CardTitle>
          <CardDescription>Answers use this building&apos;s own numbers. Owners get the money side, tenants get the comfort side.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={role === "owner" ? "default" : "secondary"} onClick={() => setRole("owner")}>
            Owner
          </Button>
          <Button size="sm" variant={role === "tenant" ? "default" : "secondary"} onClick={() => setRole("tenant")}>
            Tenant
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-[2px] border border-rule bg-sand p-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="text-sm text-muted">Try one of these:</div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS[role].map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    className="border border-rule bg-paper px-3 py-1.5 text-sm text-ink-2 hover:border-accent hover:text-ink"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
              <div
                dir="auto"
                className={cn(
                  "max-w-[80%] whitespace-pre-wrap rounded-[2px] px-4 py-2.5 text-[15px] leading-relaxed",
                  m.role === "user" ? "bg-accent text-paper" : "border border-rule bg-paper text-ink"
                )}
              >
                {m.content || <span className="inline-block h-4 w-2 animate-pulse bg-muted" />}
              </div>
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
            className="h-11 flex-1 rounded-[2px] border border-rule bg-paper px-4 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <Button type="submit" size="lg" disabled={busy || !input.trim()}>
            <Send />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
