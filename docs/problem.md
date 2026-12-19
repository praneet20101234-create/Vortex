# Problem notes: cooling, water and Al Dhafra

## The problem in one paragraph

In the UAE, air conditioning is the single biggest use of electricity in buildings. Al Dhafra is home to large plants at Shuweihat and Mirfa that turn seawater into drinking water and return concentrated brine to the Gulf, where the Marawah area protects seagrass and dugongs. Abu Dhabi is now moving most desalination to reverse osmosis, which runs on electricity, so power and water stay linked. Owners and tenants never see this chain. A bill shows kWh and AED, not "how much of this was cooling an empty room" or what water and brine are linked to it. Vortex makes that chain visible and gives people three simple actions a week to cut it.

## Who it is for

- Villa owners and tenants in Ruwais, Madinat Zayed, Mirfa and Liwa.
- Facility managers of schools and small buildings.
- Hospitality sites (hotels, desert camps), especially during the Liwa Festival season.

## Factors the app uses

The model only reads numbers from the bill. Every footprint is computed from fixed factors in `src/lib/factors.ts`, so the model never invents a footprint. Each factor, the closest published figure and its status are in [sources.md](sources.md). The water figure is an estimate, not a meter reading.

## Regulation hook

UAE Federal Decree-Law No. 11 of 2024 on the Reduction of Climate Change Effects requires entities to measure and report greenhouse gas emissions. The Vortex Ledger produces a Scope 2 report from bills, plus the water and brine view that no current tool shows.

## Existing alternatives (for the final submission note)

- Utility apps (TAQA, DEWA): show consumption and bills, no cooling split, no water/brine link, no weekly coaching.
- Smart thermostats and BMS (building management systems): need hardware and an installer, out of reach for most villas and small buildings.
- Energy audit consultants: one-off reports, expensive, no follow-up.
- Vortex: works from a bill photo and WhatsApp, no hardware, and proves savings with a weather-adjusted Savings Statement.

## Data and consent

Bills contain names and account numbers. We collect bills only with written consent, mask names and account numbers before anything is stored, and keep only kWh, AED and billing month.
