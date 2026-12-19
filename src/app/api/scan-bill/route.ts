import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { modelClient, hasApiKey, BASE_PARAMS } from "@/lib/model-client";
import { demoScan } from "@/lib/data";
import { footprint } from "@/lib/factors";
import type { ScanResult } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const PROMPT = `You are reading a UAE electricity (and possibly water) bill from TAQA, ADDC, AADC, DEWA, SEWA or FEWA.
Extract ONLY what is printed on the bill. Never guess a number that is not visible.
Return a single JSON object and nothing else, with exactly these keys:
{
  "utility": string,                 // utility name as printed
  "account_holder_masked": string,   // the holder name with all but first letters replaced by *, e.g. "K*** A* H*****"; "" if none
  "billing_month": "YYYY-MM",        // the consumption month (not the issue date)
  "kwh": number,                     // electricity consumption in kWh for the billing period
  "amount_aed": number,              // total electricity charges in AED for the period (incl. VAT if shown); 0 if not shown
  "confidence": number,              // 0..1, how sure you are of kwh and billing_month
  "notes": string                    // one short sentence on what you read, no personal data
}`;

type Extracted = {
  utility: string;
  account_holder_masked: string;
  billing_month: string;
  kwh: number;
  amount_aed: number;
  confidence: number;
  notes: string;
};

function parseJson(text: string): Extracted {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON in model output");
  const raw = JSON.parse(match[0]) as Partial<Extracted>;
  const kwh = Number(raw.kwh);
  if (!Number.isFinite(kwh) || kwh <= 0) throw new Error("Could not read kWh from this bill");
  return {
    utility: String(raw.utility ?? "Unknown utility"),
    account_holder_masked: String(raw.account_holder_masked ?? ""),
    billing_month: /^\d{4}-\d{2}$/.test(String(raw.billing_month)) ? String(raw.billing_month) : new Date().toISOString().slice(0, 7),
    kwh,
    amount_aed: Number(raw.amount_aed) || 0,
    confidence: Math.max(0, Math.min(1, Number(raw.confidence) || 0.5)),
    notes: String(raw.notes ?? ""),
  };
}

function toResult(x: Extracted, source: ScanResult["source"]): ScanResult {
  const month = Number(x.billing_month.slice(5, 7)) || 11;
  const fp = footprint(x.kwh, month);
  return {
    ...x,
    amount_aed: x.amount_aed || Math.round(x.kwh * 0.38 * 100) / 100,
    cooling_share_pct: fp.coolingSharePct,
    cooling_kwh: fp.coolingKwh,
    water_litres: fp.waterLitres,
    brine_litres: fp.brineLitres,
    co2_kg: fp.co2Kg,
    source,
  };
}

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const demo = req.headers.get("x-demo-mode") === "1" || form?.get("demo") === "1";
  const file = form?.get("file");

  if (demo || !hasApiKey() || !(file instanceof File)) {
    await new Promise((r) => setTimeout(r, 900));
    return NextResponse.json({ result: demoScan(), fallback: !demo && !hasApiKey() ? "no-api-key" : undefined });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "File is larger than 8 MB. Try a phone photo instead." }, { status: 413 });
  }
  const b64 = bytes.toString("base64");
  const type = file.type || "image/jpeg";

  const media: Anthropic.Beta.BetaContentBlockParam =
    type === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: b64 } }
      : {
          type: "image",
          source: {
            type: "base64",
            media_type: (["image/png", "image/gif", "image/webp"].includes(type) ? type : "image/jpeg") as
              | "image/jpeg"
              | "image/png"
              | "image/gif"
              | "image/webp",
            data: b64,
          },
        };

  try {
    const msg = await modelClient().beta.messages.create({
      ...BASE_PARAMS,
      max_tokens: 4000,
      messages: [{ role: "user", content: [media, { type: "text", text: PROMPT }] }],
    });
    if (msg.stop_reason === "refusal") throw new Error("The model declined to read this file");
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    return NextResponse.json({ result: toResult(parseJson(text), "scan") });
  } catch (err) {
    const message =
      err instanceof Anthropic.APIError ? `Model API error ${err.status}` : err instanceof Error ? err.message : "Scan failed";
    // Stage safety: fall back to the cached scan so the demo never dead-ends.
    return NextResponse.json({ result: demoScan(), fallback: message });
  }
}
