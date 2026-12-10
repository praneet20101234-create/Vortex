"use client";
import * as React from "react";
import { Upload, FileText, Check, Loader2, ScanLine, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";
import { cn, fmt, sleep } from "@/lib/utils";
import type { ScanResult } from "@/lib/types";
import { useVortex } from "./store";
import { demoScan } from "@/lib/data";

const STEPS = [
  "Reading the bill",
  "Extracting kWh, AED and billing month",
  "Estimating the cooling share for this month",
  "Working out the desalinated water behind it",
  "Adding CO₂ and brine",
];

export function BillScan({ onDone }: { onDone?: () => void }) {
  const { demoMode, scan, setScan } = useVortex();
  const [step, setStep] = React.useState(-1);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [warning, setWarning] = React.useState<string | null>(null);
  const [drag, setDrag] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const busy = step >= 0 && step < STEPS.length;

  async function run(file: File | null) {
    setScan(null);
    setWarning(null);
    setStep(0);
    const fd = new FormData();
    if (file) fd.append("file", file);
    if (demoMode || !file) fd.append("demo", "1");
    type Res = { result?: ScanResult; error?: string; fallback?: string };
    // Demo Mode never touches the network: the cached read loads instantly.
    const req: Promise<Res> = demoMode
      ? sleep(400).then(() => ({ result: demoScan() }))
      : fetch("/api/scan-bill", { method: "POST", body: fd })
          .then((r) => r.json() as Promise<Res>)
          .catch(() => ({ result: demoScan(), fallback: "offline" }));

    for (let i = 1; i < STEPS.length - 1; i++) {
      await sleep(demoMode ? 350 : 650);
      setStep(i);
    }
    const res = await req;
    setStep(STEPS.length - 1);
    await sleep(350);
    if (res.result) {
      setScan(res.result);
      if (res.fallback && file) setWarning(`Live read unavailable (${res.fallback}). Showing the cached sample bill.`);
    } else {
      setWarning(res.error ?? "Scan failed");
    }
    setStep(STEPS.length);
  }

  function pick(file: File) {
    setFileName(file.name);
    setPreview(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    void run(file);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>
            Scan a bill
          </CardTitle>
          <CardDescription>Take a photo of a TAQA or DEWA bill, or upload the PDF. We read the kWh, the amount and the month. The rest is arithmetic.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              const f = e.dataTransfer.files?.[0];
              if (f) pick(f);
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "group flex h-60 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border-2 border-dashed text-center transition-colors duration-150",
              drag ? "border-accent bg-accent-soft" : "border-rule bg-sand hover:border-accent hover:bg-mist/50"
            )}
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Bill preview" className="h-full w-full object-contain" />
            ) : fileName ? (
              <div className="flex flex-col items-center gap-2 text-ink-2">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mist text-midnight">
                  <FileText className="h-7 w-7" />
                </span>
                <span className="text-[14px] font-medium">{fileName}</span>
              </div>
            ) : (
              <>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-accent-ink shadow-[0_1px_3px_rgba(16,43,63,0.12)] transition-transform duration-150 group-hover:-translate-y-0.5">
                  <Upload className="h-5 w-5" />
                </span>
                <div className="text-[15px] text-ink">
                  Drop a bill photo or PDF here
                  <div className="mt-0.5 text-[13px] text-muted">or tap to take a photo</div>
                </div>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*,application/pdf"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pick(f);
              }}
            />
          </div>
          <Button
            variant="secondary"
            className="w-full"
            disabled={busy}
            onClick={() => {
              setFileName("TAQA_Nov-2026_Ruwais.pdf");
              setPreview(null);
              void run(null);
            }}
          >
            Try it with a sample TAQA bill
          </Button>
          <p className="text-[13px] leading-snug text-muted">
            Names and account numbers are masked before anything is saved. We only keep kWh, AED and month.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-6">
        <Card>
          <CardContent>
            <div className="label mb-3">{step < 0 ? "What happens next" : step < STEPS.length ? "Reading your bill" : "Done"}</div>
            <ol className="space-y-3">
              {STEPS.map((s, i) => {
                const done = step > i;
                const active = step === i;
                return (
                  <li key={s} className={cn("flex items-center gap-3 text-[15px] transition-colors duration-200", done ? "text-ink" : active ? "font-medium text-accent-ink" : "text-muted")}>
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                        done ? "border-accent bg-accent text-midnight" : active ? "border-accent bg-paper" : "border-rule bg-paper"
                      )}
                    >
                      {done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : active ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="num text-[12px]">{i + 1}</span>}
                    </span>
                    {s}
                  </li>
                );
              })}
            </ol>
            {warning && (
              <div className="mt-4 flex items-start gap-2 rounded-md bg-heat-soft px-3 py-2.5 text-[13px] text-heat">
                {warning}
              </div>
            )}
          </CardContent>
        </Card>

        {!scan && !busy && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-rule px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mist text-accent-ink">
              <ScanLine className="h-6 w-6" />
            </span>
            <div className="font-display text-[20px] text-midnight">Your bill&apos;s numbers show up here</div>
            <p className="max-w-sm text-[14px] text-muted">Electricity, how much of it went to cooling, and the desalinated water and CO₂ behind it.</p>
          </div>
        )}
        {scan && (
          <Card className="animate-in">
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>
                  {scan.utility} · {new Date(scan.billing_month + "-01").toLocaleString("en-GB", { month: "long", year: "numeric" })}
                </CardTitle>
                <CardDescription>{scan.notes}</CardDescription>
              </div>
              <Badge variant={scan.source === "claude" ? "default" : "muted"} className={scan.source === "claude" ? "!bg-accent !text-midnight" : ""}>
                {scan.source === "claude" ? "Read by Claude" : "Sample bill"} · {Math.round(scan.confidence * 100)}% sure
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3">
                <Stat label="Electricity" value={`${fmt(scan.kwh)} kWh`} sub={`AED ${fmt(scan.amount_aed, 2)}`} />
                <Stat label="Went to cooling" tone="heat" value={`${scan.cooling_share_pct}%`} sub={`${fmt(scan.cooling_kwh)} kWh on AC`} />
                <Stat label="CO₂" tone="good" value={`${fmt(scan.co2_kg)} kg`} sub="Abu Dhabi grid factor" />
                <Stat label="Desalinated water" tone="water" value={`${fmt(scan.water_litres)} litres`} sub="needed to run that cooling" />
                <Stat label="Brine back to the Gulf" tone="water" value={`${fmt(scan.brine_litres)} litres`} sub="discharged off Al Dhafra" />
                <Stat label="In 1.5 L bottles" tone="water" value={`${fmt(Math.round(scan.water_litres / 1.5))} bottles`} sub="for scale" />
              </div>
              {onDone && (
                <Button className="mt-6 w-full" size="lg" onClick={onDone}>
                  See it room by room <ArrowRight />
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
