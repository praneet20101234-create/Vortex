"use client";
import * as React from "react";
import { Upload, FileText, Loader2, ArrowRight } from "lucide-react";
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
      if (res.fallback && file) setWarning(`We couldn't read this bill live (${res.fallback}), so this is the sample bill.`);
      else if (onDone) {
        setStep(STEPS.length);
        onDone();
        return;
      }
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
    <div className="mx-auto max-w-[720px] text-center">
      {!scan && (
        <>
          <p className="eyebrow">Scan a bill</p>
          <h1 className="display mt-5 text-[clamp(40px,5vw,60px)] leading-[1.05] text-midnight">Show us your electricity bill.</h1>
          <p className="mx-auto mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink-2">
            A photo of your TAQA or DEWA bill is enough.
          </p>
        </>
      )}

      {!scan && !busy && (
        <div className="mt-12">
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
              "flex h-56 cursor-pointer flex-col items-center justify-center gap-3 border transition-colors duration-200",
              drag ? "border-midnight bg-sand" : "border-hair hover:border-ink-2"
            )}
          >
            <Upload className="h-5 w-5 text-ink-2" strokeWidth={1.5} />
            <span className="text-[15px] text-ink">Drop a photo or PDF, or tap to take one</span>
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
          <button
            className="link-quiet mt-8"
            onClick={() => {
              setFileName("TAQA_Nov-2026_Ruwais.pdf");
              setPreview(null);
              void run(null);
            }}
          >
            No bill to hand? Try a sample TAQA bill
          </button>
          <p className="mt-10 text-[12.5px] text-muted">Your name and account number are hidden. We only keep the amount and the month.</p>
        </div>
      )}

      {busy && (
        <div className="mx-auto mt-12 max-w-[420px]">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your bill" className="mb-8 h-40 w-full border border-hair object-contain" />
          )}
          {!preview && fileName && (
            <div className="mb-8 flex items-center gap-3 border-b border-hair pb-4 text-[14px] text-ink-2">
              <FileText className="h-4 w-4" strokeWidth={1.5} /> {fileName}
            </div>
          )}
          <p className="flex items-center justify-center gap-3 text-[17px] text-ink">
            <Loader2 className="h-4 w-4 animate-spin" />
            {step < 2 ? "Reading your bill…" : "Working out what went on cooling…"}
          </p>
        </div>
      )}

      {warning && <p className="mt-8 text-[14px] text-heat">{warning}</p>}

      {scan && !busy && (
        <div className="animate-in">
          <p className="eyebrow">
            {scan.utility.split(" (")[0]} · {new Date(scan.billing_month + "-01").toLocaleString("en-GB", { month: "long", year: "numeric" })}
            {scan.source === "scan" ? " · read from your bill" : " · sample bill"}
          </p>
          <h1 className="display mt-8 text-[clamp(64px,9vw,112px)] leading-none text-midnight">
            {scan.cooling_share_pct}
            <span className="text-[0.45em]">%</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[28ch] font-display text-[clamp(22px,2.4vw,30px)] font-light leading-snug text-ink">
            of your AED {fmt(scan.amount_aed)} bill went on air conditioning.
          </p>
          <dl className="mx-auto mt-14 grid max-w-[620px] grid-cols-3 border-y border-hair">
            {[
              ["Electricity", `${fmt(scan.kwh)} kWh`],
              ["Water (estimate)", `${fmt(scan.water_litres)} L`],
              ["CO₂ (estimate)", `${fmt(scan.co2_kg)} kg`],
            ].map(([k, v], i) => (
              <div key={k} className={cn("px-3 py-6", i > 0 && "border-l border-hair")}>
                <dt className="eyebrow !text-[10.5px]">{k}</dt>
                <dd className="num mt-2 text-[22px] text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {onDone && (
            <button className="btn-primary mt-14" onClick={onDone}>
              Show me what to do <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <div className="mt-8">
            <button className="link-quiet !text-[13px]" onClick={() => { setScan(null); setStep(-1); setFileName(null); setPreview(null); }}>
              Scan another bill
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
