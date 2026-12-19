# Vortex

**Tatweer Edition 2 · Environment track · Al Dhafra, UAE**

In Al Dhafra, cooling a room costs seawater. Most electricity here comes from gas plants paired with desalination (Mirfa, Shuweihat), which return brine to the Gulf near the Marawah seagrass beds. A bill shows kWh and AED, never the water or the brine.

Vortex reads a TAQA or DEWA bill from a photo, shows how much of it went to cooling and what that cost in desalinated water, brine and CO2, then sends a weekly WhatsApp **Heat Plan** with three simple actions. The next bill becomes a weather-adjusted **Savings Statement**. No hardware, no installer.

**Live demo:** https://jazzy-puppy-8bd48d.netlify.app · **Video:** [add link] · **Deck:** [add link]

> All buildings, bills and readings in the app are sample data. No real person's bill or name is stored in this repository.

## Proof

- Tested with real people on 15 Dec 2026. What they said and what we changed: [docs/proof.md](docs/proof.md).
- Existing alternatives and why they fall short: [docs/alternatives.md](docs/alternatives.md).
- Factors, sources and the Al Dhafra problem: [docs/problem.md](docs/problem.md).

## What it does

| Screen | What it does | Key |
|---|---|---|
| **Building (Live Twin)** | 3D building, every room coloured by wasted cooling. Drag the setpoint, toggle night setback or west shading, and watch AED, kWh, desalinated water and CO2 update. Click a room for its cause. | `1` |
| **Scan a bill** | Upload a bill photo or PDF. Claude vision extracts kWh, AED and month; the server computes cooling share, water, brine and CO2 from fixed factors. | `2` |
| **Load (Power Plant View)** | 24-hour load curve (cooling vs other), 12 months of bills, and the **Bill Surprise Alert**. | `3` |
| **Rooms** | Rooms ranked by waste, with the cause and the AED a fix is worth. | `4` |
| **Heat Plan** | WhatsApp-style weekly plan for owner or tenant, English or Arabic. | `5` |
| **Savings Statement** | Baseline vs actual, adjusted for cooling degree days (IPMVP Option C). | `6` |
| **Ledger** | Scope 2 report for UAE Federal Decree-Law No. 11 of 2024, plus water and brine. Export to PDF. | `7` |
| **Ask** | One chatbot, two voices: money for the owner, comfort for the tenant. Answers Arabic in Arabic. | `8` |
| **Desert Drop** | Header counter of desalinated water saved across all Vortex buildings. | |

**Demo Mode:** press `Ctrl+Shift+D` (or `Cmd+Shift+D`), or open `/?demo=1`. Every AI call then uses cached answers instantly with no network. The app also falls back to cached answers if the API key is missing or the network drops.

Deep links: `/?tab=scan`, `/?tab=plan`, `/?tab=ledger`, and so on.

## Run it

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY to read real bills
npm run dev                  # http://localhost:3000
```

`npm run build:demo` writes `dist/vortex-demo.html`: the whole app in one offline file with Demo Mode on.

## How it is built

- Next.js 15 (App Router) + TypeScript, Tailwind CSS v4, shadcn-style UI, Lucide icons
- 3D twin: three.js via @react-three/fiber and drei; charts: Recharts
- AI: Claude API (`@anthropic-ai/sdk`, model `claude-opus-5-5`)
  - `POST /api/scan-bill`: image or PDF in, JSON out (`utility`, `billing_month`, `kwh`, `amount_aed`, `cooling_share_pct`, `cooling_kwh`, `water_litres`, `brine_litres`, `co2_kg`, `confidence`)
  - `POST /api/chat`: streamed text, role-aware prompt built from the building's data
- The AI only reads numbers from the bill. Footprints come from fixed factors in `src/lib/factors.ts`, documented in [docs/problem.md](docs/problem.md).

## How Vortex keeps going

Free for homes. **Ledger** at AED 500 per site per month for businesses that must report emissions under Decree-Law 11. **Autopilot** (roadmap): BMS control paid from a share of verified savings. Facility-management partners resell and keep part of our share.

**Future roadmap (not in this MVP):** Autopilot (BMS control, shared savings), Away Mode, Green Points, tenant bill split.

## Data and consent

Bills are collected only with consent. Names and account numbers are masked, and only kWh, AED and billing month are kept. Tester bills, photos and names are never committed.

## AI tools used

Claude API inside the app, Claude Code to build it, Claude for planning. Details: [docs/ai-tools.md](docs/ai-tools.md).

## Team

Praneet Ganapuram (lead, product, AI) · Daksh Sudharshan (lead engineer) · Arush Gupta (business, partnerships, frontend) · Aarav Jain (user testing, demo, frontend)

## Licence

[MIT](LICENSE)
