"use client";
import * as React from "react";
import { Upload, FileText, Check, Loader2 } from "lucide-react";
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
  "Adding CO2 and brine",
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
    <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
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
              "flex h-56 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden border border-dashed text-center transition-colors",
              drag ? "border-accent bg-accent-soft" : "border-rule bg-sand hover:border-ink-2"
            )}
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Bill preview" className="h-full w-full object-contain" />
            ) : fileName ? (
              <div className="flex flex-col items-center gap-2 text-ink-2">
                <FileText className="h-10 w-10" />
                <span className="text-sm">{fileName}</span>
              </div>
            ) : (
              <>
                <Upload className="h-6 w-6 text-muted" />
                <div className="text-sm text-ink-2">
                  Drop a bill photo or PDF here
                  <br />
                  <span className="text-muted">or tap to take a photo</span>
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
          <p className="text-xs text-muted">
            Names and account numbers are masked before anything is saved. We only keep kWh, AED and month.
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-5">
        <Card>
          <CardContent className="pt-5">
            <ol className="space-y-2.5">
              {STEPS.map((s, i) => {
                const done = step > i;
                const active = step === i;
                return (
                  <li key={s} className={cn("flex items-center gap-3 text-sm", done ? "text-ink" : active ? "text-accent-ink" : "text-muted")}>
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full border",
                        done ? "border-good bg-mist" : active ? "border-accent" : "border-rule"
                      )}
                    >
                      {done ? <Check className="h-3.5 w-3.5 text-good" /> : active ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span className="text-[10px]">{i + 1}</span>}
                    </span>
                    {s}
                  </li>
                );
              })}
            </ol>
            {warning && (
              <div className="mt-4 flex items-start gap-2 bg-heat-soft p-3 text-xs text-heat">
                {warning}
              </div>
            )}
          </CardContent>
        </Card>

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
                {scan.source === "claude" ? "Read by Claude" : "Sample"} · {Math.round(scan.confidence * 100)}% sure
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-y-5 md:grid-cols-3">
                <Stat label="Electricity" value={`${fmt(scan.kwh)} kWh`} sub={`AED ${fmt(scan.amount_aed, 2)}`} />
                <Stat label="Went to cooling" tone="heat" value={`${scan.cooling_share_pct}%`} sub={`${fmt(scan.cooling_kwh)} kWh on AC`} />
                <Stat label="CO2" tone="good" value={`${fmt(scan.co2_kg)} kg`} sub="Abu Dhabi grid factor" />
                <Stat label="Desalinated water" tone="water" value={`${fmt(scan.water_litres)} L`} sub="needed to run that cooling" />
                <Stat label="Brine back to the Gulf" tone="water" value={`${fmt(scan.brine_litres)} L`} sub="discharged off Al Dhafra" />
                <Stat label="In 1.5 L bottles" tone="water" value={fmt(Math.round(scan.water_litres / 1.5))} sub="for scale" />
              </div>
              {onDone && (
                <Button className="mt-4 w-full" size="lg" onClick={onDone}>
                  See it room by room
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
