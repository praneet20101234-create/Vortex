/**
 * Footprint factors used by Vortex. The bill reader only extracts numbers from a bill;
 * every footprint figure is computed from these fixed, cited factors.
 * Sources and caveats are listed in docs/problem.md. Treat values marked
 * "assumption" as working estimates until the team confirms a primary source.
 */
export const FACTORS = {
  /** Abu Dhabi grid emission factor, kg CO2e per kWh (assumption, see docs/problem.md). */
  co2KgPerKwh: 0.42,
  /** Desalinated water embedded per kWh of cooling electricity, litres (assumption, see docs/problem.md). */
  waterLitresPerKwh: 1.9,
  /** Brine returned to the Gulf per litre of desalinated water, litres (1.0 to 1.5 range, midpoint). */
  brineLitresPerLitre: 1.3,
  /** Typical cooling energy saved per +1 °C of setpoint, share of cooling kWh. */
  savingPerDegree: 0.06,
  /** Blended residential/commercial tariff, AED per kWh (used when a bill has no AED total). */
  tariffAedPerKwh: 0.38,
};

/** Share of a UAE building's electricity that goes to cooling, by calendar month (1-12). */
export const COOLING_SHARE_BY_MONTH: Record<number, number> = {
  1: 38, 2: 40, 3: 48, 4: 58, 5: 66, 6: 70, 7: 72, 8: 72, 9: 68, 10: 60, 11: 50, 12: 41,
};

export function footprint(kwh: number, month: number) {
  const coolingSharePct = COOLING_SHARE_BY_MONTH[month] ?? 55;
  const coolingKwh = Math.round((kwh * coolingSharePct) / 100);
  const waterLitres = Math.round(coolingKwh * FACTORS.waterLitresPerKwh);
  const brineLitres = Math.round(waterLitres * FACTORS.brineLitresPerLitre);
  const co2Kg = Math.round(kwh * FACTORS.co2KgPerKwh);
  return { coolingSharePct, coolingKwh, waterLitres, brineLitres, co2Kg };
}
