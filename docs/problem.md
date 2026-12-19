# Problem notes: cooling, water and Al Dhafra

## The problem in one paragraph

In the UAE, air conditioning is the single biggest use of electricity in buildings. Most of that electricity comes from gas plants that are paired with desalination, and Al Dhafra is home to the large plants at Mirfa and Shuweihat that turn seawater into drinking water and return concentrated brine to the Gulf near sensitive habitats such as the Marawah seagrass beds (dugong feeding grounds). Owners and tenants never see this chain. A bill shows kWh and AED, not "how much of this was cooling an empty room" or "how much seawater was desalinated for it". Vortex makes that chain visible and gives people three simple actions a week to cut it.

## Who it is for

- Villa owners and tenants in Ruwais, Madinat Zayed, Mirfa and Liwa.
- Facility managers of schools and small buildings.
- Hospitality sites (hotels, desert camps), especially during the Liwa Festival season.

## Factors the app uses

The model only reads numbers from the bill. Every footprint number is computed from these fixed factors in `src/lib/factors.ts`, so the model never invents a footprint.

| Factor | Value in app | Status |
|---|---|---|
| Grid emission factor (kg CO2e per kWh) | 0.42 | Working assumption. Replace with the latest Abu Dhabi / EWEC published factor and cite it here. |
| Desalinated water embedded per cooling kWh (L) | 1.9 | Working assumption. Team to confirm a source for the electricity and water link in co-generation plants, and note the method. |
| Brine per litre of desalinated water (L) | 1.3 | Midpoint of the commonly cited 1.0 to 1.5 range. Add the source. |
| Cooling saving per +1 °C setpoint | 6% of cooling kWh | Common rule of thumb for split and packaged AC. Add a source. |
| Cooling share of electricity by month | 38% (Jan) to 72% (Jul/Aug) | Working assumption for UAE buildings. Replace with a cited profile if one is found. |

Rule for the team: before 15 Dec, every "assumption" row above gets a source link or a clear note that it is our own estimate.

## Regulation hook

UAE Federal Decree-Law No. 11 of 2024 on the Reduction of Climate Change Effects requires entities to measure and report greenhouse gas emissions. The Vortex Ledger produces a Scope 2 report from bills, plus the water and brine view that no current tool shows.

## Existing alternatives (for the final submission note)

- Utility apps (TAQA, DEWA): show consumption and bills, no cooling split, no water/brine link, no weekly coaching.
- Smart thermostats and BMS (building management systems): need hardware and an installer, out of reach for most villas and small buildings.
- Energy audit consultants: one-off reports, expensive, no follow-up.
- Vortex: works from a bill photo and WhatsApp, no hardware, and proves savings with a weather-adjusted Savings Statement.

## Data and consent

Bills contain names and account numbers. We collect bills only with written consent, mask names and account numbers before anything is stored, and keep only kWh, AED and billing month.
