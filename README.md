# Vortex

**Tatweer Edition 2 · Environment track · Al Dhafra, UAE**

Vortex turns a building's electricity bill into a clear picture of how much of it goes to cooling, and what that cooling costs in desalinated water, brine and CO2. The owner snaps a TAQA or DEWA bill, Claude reads the kWh and AED, and Vortex shows the footprint, a live 3D "heat twin" of the building, and a weekly WhatsApp **Heat Plan** with three simple actions. The next meter readings become a weather-adjusted **Savings Statement**.

> Demo data: the three buildings, bills and pilot readings in the app are sample data. Real pilot readings replace them from 14 Dec 2026.

## What the homeowner sees (15 Dec redesign)

One page, three moments: **the bill** (how much, and how much of it cooled rooms that didn't need it), **three things to do** this week next to the 3D building (tick them and the building cools and the monthly saving adds up, then send the plan to WhatsApp), and **what changed** since the plan started. Scan a bill and Ask sit in the header. The detail screens below are in the footer under "For building managers". Keys: `1` home, `2` scan, `3` ask, `4`-`7` detail screens.

## Screens behind it

| Screen | What it does | Key |
|---|---|---|
| **Building (Live Twin)** | 3D building, every room coloured by wasted cooling. Drag the setpoint, toggle night setback or west shading, and watch AED, kWh, desal water and CO2 update. Click a room for its cause. | `1` |
| **Scan a bill** | Upload a bill photo or PDF. Claude vision extracts kWh, AED and month; the server computes cooling share, water, brine and CO2 from fixed factors. Step-by-step progress. | `2` |
| **Load (Power Plant View)** | 24-hour load curve (cooling vs other) and 12 months of bills, plus the **Bill Surprise Alert**. | `3` |
| **Rooms (Zone Ranking)** | Rooms ranked by waste score with the cause and the AED a fix is worth. | `4` |
| **Heat Plan** | WhatsApp-style weekly plan for owner or tenant, English or Arabic. | `5` |
| **Savings Statement** | Baseline vs actual, adjusted for cooling degree days (IPMVP Option C). | `6` |
| **Ledger** | Decree-Law 11 (2024) ready Scope 2 report with water and brine, export to PDF. | `7` |
| **Ask** | One chatbot, two voices: money for the owner, comfort for the tenant. Streams answers, answers Arabic in Arabic. | `8` |
| **Desert Drop** | Header counter of desalinated water saved across all Vortex buildings. | |

**Demo Mode:** press `Ctrl+Shift+D` (or `Cmd+Shift+D`), or open `/?demo=1`. The dot next to the logo turns amber and every AI call uses cached answers instantly with no network. The app also falls back to cached answers automatically if the API key is missing or the network drops.

Deep links: `/?tab=scan`, `/?tab=plan`, `/?tab=ledger`, and so on.

## Run it

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY to read real bills
npm run dev                  # http://localhost:3000
```

Deploy: import the repo on [Vercel](https://vercel.com/new), add `ANTHROPIC_API_KEY` as an environment variable, deploy. Without the key the app still runs on cached responses.

## One-file offline demo

`npm run build:demo` writes `dist/vortex-demo.html`: the whole app in one file (fonts included), Demo Mode on, no server and no internet needed. Double-click it to open. Use it as the stage backup.

## How it is built

- Next.js 15 (App Router) + TypeScript, Tailwind CSS v4, shadcn-style UI components, Lucide icons
- 3D twin: three.js via @react-three/fiber and drei
- Charts: Recharts
- AI: Claude API (`@anthropic-ai/sdk`, model `claude-opus-5-5`, low effort for fast replies, server-side refusal fallbacks on)
  - `POST /api/scan-bill`: image or PDF in, JSON out (`utility`, `billing_month`, `kwh`, `amount_aed`, `cooling_share_pct`, `cooling_kwh`, `water_litres`, `brine_litres`, `co2_kg`, `confidence`)
  - `POST /api/chat`: streamed text, role-aware system prompt built from the building's data
- The AI only extracts numbers. Footprints come from fixed factors in `src/lib/factors.ts`, documented in [docs/problem.md](docs/problem.md).

```
src/
  app/            page, layout, API routes (scan-bill, chat)
  components/ui   button, card, badge, slider, stat
  components/vortex  one file per screen + store (shared state, Demo Mode)
  lib/            data (sample buildings), factors, Claude client, chat fallback
docs/problem.md   problem, factors and sources, alternatives, consent
```

## Plan to 19 Dec

- **By 15 Dec (Milestone 3):** at least 2 real people scan their own bill and receive a Heat Plan; feedback recorded with consent.
- **By 19 Dec:** before/after meter readings from pilot sites, a Savings Statement per site, 3-minute demo video, support letter from a local Al Dhafra partner.

**Future roadmap (not in this MVP):** Autopilot (BMS control, shared savings), Away Mode, Green Points, tenant bill split, virtual power plant.

## Team

Praneet Ganapuram (product lead, AI integration) · Daksh Sudarshan (lead engineer) · Arush Gupta (business, frontend, partnerships) · Arav Jain (user testing, demo, frontend)

## AI tools used

- **Claude API (Anthropic)** powers bill reading and the Ask Vortex chatbot inside the app.
- **Claude Code** was used to build this codebase, with Praneet Ganapuram directing the product, scope and design decisions. Commits are authored by Praneet with Claude listed as co-author.
