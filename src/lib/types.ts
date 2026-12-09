export type ScanResult = {
  utility: string;
  account_holder_masked: string;
  billing_month: string; // YYYY-MM
  kwh: number;
  amount_aed: number;
  cooling_share_pct: number;
  cooling_kwh: number;
  water_litres: number;
  brine_litres: number;
  co2_kg: number;
  confidence: number;
  source: "claude" | "demo";
  notes: string;
};

export type Zone = {
  id: string;
  name: string;
  floor: number;
  col: number;
  tempC: number;
  setpointC: number;
  kwhToday: number;
  wasteScore: number;
  issue: string;
  facing: "N" | "S" | "E" | "W";
  hoursOn: number;
};

export type Building = {
  id: string;
  name: string;
  area: string;
  type: string;
  floors: number;
  cols: number;
  owner: string;
  tenant: string;
  outsideC: number;
  monthlyKwh: { month: string; kwh: number; coolingPct: number; aed: number }[];
  hourlyKw: { hour: string; cooling: number; base: number }[];
  zones: Zone[];
  baselineKwh: number[];
  actualKwh: number[];
  cdd: number[];
};

export type ChatMessage = { role: "user" | "assistant"; content: string };
