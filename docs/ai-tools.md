# AI tools used

| Tool | Where | What it did |
|---|---|---|
| Claude API (Anthropic), model `claude-opus-5-5` | Inside the app | Reads kWh, AED and billing month from bill photos and PDFs (`/api/scan-bill`). Answers owner and tenant questions in English or Arabic (`/api/chat`). |
| Claude Code (Anthropic) | Building the app | Wrote and polished the code under Praneet Ganapuram's direction. All commits are authored by Praneet (a registered team member); many carry a `Co-Authored-By: Claude` line. |
| Claude (claude.ai projects) | Planning and writing | Idea research, business plan, check-in drafts, this submission's README, deck and video script. |

## Safeguards

- The AI only reads numbers from the bill. Every footprint (cooling share, water, brine, CO2) is computed from fixed factors in `src/lib/factors.ts`, so the model never invents a footprint.
- Demo Mode (`Ctrl+Shift+D` or `/?demo=1`) serves cached answers with no network, and the app falls back to them if the API key or network is missing.
- Bills are used only with consent. Names and account numbers are masked, and only kWh, AED and month are kept.
