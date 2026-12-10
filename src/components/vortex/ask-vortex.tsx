"use client";
import * as React from "react";
import { Send } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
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
    <Card className="flex h-[680px] flex-col overflow-hidden">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Ask about this building</CardTitle>
          <CardDescription>Answers use this building&apos;s own numbers. Owners get the money side, tenants get the comfort side.</CardDescription>
        </div>
        <Segmented
          label="Answer as"
          value={role}
          onChange={setRole}
          options={[
            { value: "owner", label: "Owner" },
            { value: "tenant", label: "Tenant" },
          ]}
        />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 bg-sand/60 pt-5">
        <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-1">
          <div className="mx-auto h-full max-w-4xl space-y-4">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-midnight font-display text-[20px] text-accent">V</span>
              <div>
                <div className="font-display text-[22px] text-midnight">What do you want to know about {building.name}?</div>
                <div className="mt-1 text-[14px] text-muted">Pick a question or type your own. Arabic works too.</div>
              </div>
              <div className="flex max-w-2xl flex-wrap justify-center gap-2">
                {SUGGESTIONS[role].map((s) => (
                  <button
                    key={s}
                    onClick={() => ask(s)}
                    dir="auto"
                    className="rounded-full border border-rule bg-paper px-4 py-2 text-[14px] text-ink-2 shadow-[0_1px_2px_rgba(16,43,63,0.05)] transition-colors duration-150 hover:border-accent hover:bg-mist/50 hover:text-ink"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn("animate-in flex items-end gap-2.5", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "assistant" && (
                <span className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-midnight font-display text-[14px] text-accent">V</span>
              )}
              <div
                dir="auto"
                className={cn(
                  "max-w-[72%] whitespace-pre-wrap px-4 py-3 text-[15.5px] leading-relaxed",
                  m.role === "user"
                    ? "rounded-2xl rounded-br-md bg-midnight text-white"
                    : "rounded-2xl rounded-bl-md border border-rule-2 bg-paper text-ink shadow-[0_1px_2px_rgba(16,43,63,0.05)]"
                )}
              >
                {m.content || (
                  <span className="flex gap-1 py-1.5">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-[#8aa5b0]" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                )}
              </div>
            </div>
          ))}
          <div ref={bottom} />
          </div>
        </div>
        <form
          className="mx-auto flex w-full max-w-4xl gap-2 rounded-xl border border-rule bg-paper p-1.5 shadow-[0_1px_2px_rgba(16,43,63,0.05)] transition-colors focus-within:border-accent"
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
            aria-label="Your question"
            className="h-11 flex-1 bg-transparent px-3 text-[15.5px] text-ink placeholder:text-muted focus:outline-none focus-visible:outline-none"
          />
          <Button type="submit" size="lg" aria-label="Send" disabled={busy || !input.trim()} className="rounded-lg">
            <Send />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
