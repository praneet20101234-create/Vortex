import type { Building, Zone, ScanResult } from "./types";
import { footprint } from "./factors";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const COOL = [38, 40, 48, 58, 66, 70, 72, 72, 68, 60, 50, 41];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

type ZoneSpec = { name: string; issue: string; facing: Zone["facing"]; hot?: boolean; allDay?: boolean };

function makeZones(floors: number, cols: number, specs: ZoneSpec[], seed: number): Zone[] {
  const r = seeded(seed);
  const zones: Zone[] = [];
  let i = 0;
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const spec = specs[i % specs.length];
      const setpoint = spec.hot ? 21 : 23 + Math.round(r() * 2);
      const temp = spec.hot ? 21.5 + r() * 0.8 : setpoint + (r() - 0.3) * 1.6;
      const hoursOn = spec.allDay ? 24 : 9 + Math.round(r() * 8);
      const kwh = Math.round((hoursOn * (spec.hot ? 3.4 : 2.1) + r() * 6) * 10) / 10;
      const waste = Math.min(98, Math.round((spec.hot ? 70 : 20) + (spec.allDay ? 20 : 0) + r() * 15 + (spec.facing === "W" ? 8 : 0)));
      zones.push({
        id: `${f + 1}${String.fromCharCode(65 + c)}`,
        name: `${spec.name}`,
        floor: f,
        col: c,
        tempC: Math.round(temp * 10) / 10,
        setpointC: setpoint,
        kwhToday: kwh,
        wasteScore: waste,
        issue: spec.issue,
        facing: spec.facing,
        hoursOn,
      });
      i++;
    }
  }
  return zones;
}

function monthly(annualKwh: number, tariff: number) {
  return MONTHS.map((m, idx) => {
    const weight = 0.55 + (COOL[idx] - 38) / 40;
    const kwh = Math.round((annualKwh / 12) * weight);
    return { month: m, kwh, coolingPct: COOL[idx], aed: Math.round(kwh * tariff) };
  });
}

function hourly(peakCooling: number, base: number) {
  return Array.from({ length: 24 }, (_, h) => {
    const sun = Math.max(0, Math.sin(((h - 6) / 14) * Math.PI));
    const cooling = Math.round((peakCooling * (0.45 + 0.55 * sun)) * 10) / 10;
    const b = Math.round((base * (h >= 7 && h <= 22 ? 1 : 0.55)) * 10) / 10;
    return { hour: `${String(h).padStart(2, "0")}:00`, cooling, base: b };
  });
}

function savings(baseline: number[]) {
  // Dec pilot: 14 days. Actual drops after the Heat Plan starts on day 5.
  return baseline.map((b, i) => (i < 5 ? Math.round(b * (0.98 + (i % 2) * 0.03)) : Math.round(b * (0.86 + ((i * 7) % 5) / 100))));
}

const villaBaseline = [148, 152, 150, 146, 149, 151, 147, 150, 153, 148, 146, 150, 152, 149];
const schoolBaseline = [612, 598, 605, 620, 288, 280, 615, 602, 610, 618, 606, 290, 284, 611];
const campBaseline = [402, 410, 398, 405, 412, 420, 415, 408, 401, 399, 410, 418, 422, 409];

export const BUILDINGS: Building[] = [
  {
    id: "ruwais-villa",
    name: "Al Hameli Family Villa",
    area: "Ruwais, Al Dhafra",
    type: "Villa, 2 floors",
    floors: 2,
    cols: 3,
    owner: "Khalid Al Hameli",
    tenant: "Family of 6",
    outsideC: 29,
    monthlyKwh: monthly(52_000, 0.33),
    hourlyKw: hourly(2.6, 2.9),
    zones: makeZones(2, 3, [
      { name: "Majlis", issue: "Set to 21 °C and cooling an empty room 14 h a day", facing: "W", hot: true },
      { name: "Kitchen", issue: "Door to outside left open at lunch", facing: "S" },
      { name: "Living room", issue: "Normal", facing: "E" },
      { name: "Master bedroom", issue: "West wall heat after 15:00, no curtains", facing: "W" },
      { name: "Kids room", issue: "AC runs 24/7 including school hours", facing: "N", allDay: true },
      { name: "Maid room", issue: "Old window unit, 3x the energy per m²", facing: "S", hot: true },
    ], 7),
    baselineKwh: villaBaseline,
    actualKwh: savings(villaBaseline),
    cdd: [11, 12, 11, 10, 11, 12, 11, 11, 12, 11, 10, 11, 12, 11],
  },
  {
    id: "mz-school",
    name: "Madinat Zayed School, Block B",
    area: "Madinat Zayed, Al Dhafra",
    type: "School block, 3 floors",
    floors: 3,
    cols: 4,
    owner: "Facilities office",
    tenant: "620 students, 48 staff",
    outsideC: 28,
    monthlyKwh: monthly(410_000, 0.38),
    hourlyKw: hourly(20, 22),
    zones: makeZones(3, 4, [
      { name: "Classroom", issue: "Normal", facing: "N" },
      { name: "Classroom", issue: "Cooling starts 05:00, students arrive 07:30", facing: "E" },
      { name: "Science lab", issue: "Fume hood exhaust pulls cold air out", facing: "S", hot: true },
      { name: "Sports hall", issue: "Cooled to 22 °C on weekends with no events", facing: "W", hot: true, allDay: true },
      { name: "Library", issue: "Normal", facing: "N" },
      { name: "Admin office", issue: "Setpoint 21 °C, staff wear jackets", facing: "W", hot: true },
    ], 21),
    baselineKwh: schoolBaseline,
    actualKwh: savings(schoolBaseline),
    cdd: [10, 10, 11, 11, 10, 10, 11, 10, 10, 11, 11, 10, 10, 11],
  },
  {
    id: "liwa-camp",
    name: "Liwa Dune Lodge",
    area: "Liwa Oasis, Al Dhafra",
    type: "Desert camp, 12 chalets",
    floors: 2,
    cols: 4,
    owner: "Lodge manager",
    tenant: "Guests (Liwa Festival season)",
    outsideC: 27,
    monthlyKwh: monthly(290_000, 0.38),
    hourlyKw: hourly(14, 16),
    zones: makeZones(2, 4, [
      { name: "Chalet", issue: "Empty chalet cooled for 3 days before check-in", facing: "W", hot: true, allDay: true },
      { name: "Chalet", issue: "Normal", facing: "E" },
      { name: "Dining tent", issue: "Tent walls open during service", facing: "S", hot: true },
      { name: "Reception", issue: "Door held open by guests", facing: "N" },
    ], 33),
    baselineKwh: campBaseline,
    actualKwh: savings(campBaseline),
    cdd: [9, 9, 10, 9, 9, 10, 10, 9, 9, 10, 10, 9, 9, 10],
  },
];

export function getBuilding(id: string) {
  return BUILDINGS.find((b) => b.id === id) ?? BUILDINGS[0];
}

/** Cached, real-looking scan result used by Demo Mode and when no API key is set. */
export function demoScan(): ScanResult {
  const kwh = 4_318;
  const fp = footprint(kwh, 11);
  return {
    utility: "TAQA Distribution (ADDC/AADC)",
    account_holder_masked: "K*** A* H*****",
    billing_month: "2026-11",
    kwh,
    amount_aed: 1_428.4,
    cooling_share_pct: fp.coolingSharePct,
    cooling_kwh: fp.coolingKwh,
    water_litres: fp.waterLitres,
    brine_litres: fp.brineLitres,
    co2_kg: fp.co2Kg,
    confidence: 0.94,
    source: "demo",
    notes: "Sample TAQA residential bill (illustrative, Ruwais). Name and account number masked.",
  };
}

export const NETWORK = {
  buildings: 3,
  pilotStart: "2026-12-05",
  /** litres saved per second across the network, used by the Desert Drop counter */
  litresPerSecond: 0.021,
  litresSavedAtStart: 18_640,
};
