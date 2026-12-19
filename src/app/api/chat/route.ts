import { modelClient, hasApiKey, BASE_PARAMS } from "@/lib/model-client";
import { getBuilding } from "@/lib/data";
import { buildSystemPrompt, fallbackAnswer } from "@/lib/chat-fallback";
import type { ChatMessage } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function streamText(text: string, delayMs = 14) {
  const enc = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const words = text.split(/(\s+)/);
      for (const w of words) {
        controller.enqueue(enc.encode(w));
        await new Promise((r) => setTimeout(r, delayMs));
      }
      controller.close();
    },
  });
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    messages: ChatMessage[];
    role: "owner" | "tenant";
    buildingId: string;
    demo?: boolean;
  };
  const building = getBuilding(body.buildingId);
  const role = body.role === "tenant" ? "tenant" : "owner";
  const last = body.messages[body.messages.length - 1]?.content ?? "";
  const headers = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };

  if (body.demo || !hasApiKey()) {
    return new Response(streamText(fallbackAnswer(building, role, last)), { headers });
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        const s = modelClient().beta.messages.stream({
          ...BASE_PARAMS,
          max_tokens: 2000,
          system: buildSystemPrompt(building, role),
          messages: body.messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        });
        s.on("text", (delta) => {
          sent = true;
          controller.enqueue(enc.encode(delta));
        });
        await s.finalMessage();
      } catch {
        if (!sent) controller.enqueue(enc.encode(fallbackAnswer(building, role, last)));
      }
      controller.close();
    },
  });
  return new Response(stream, { headers });
}
