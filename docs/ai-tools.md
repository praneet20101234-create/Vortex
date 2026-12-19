# AI tools used

Declared as the Tatweer rules ask.

| Tool | Where | Use |
|---|---|---|
| Anthropic API (Claude) | Inside the app | Reads kWh, AED and month from bill photos (`/api/scan-bill`); answers owner and tenant questions (`/api/chat`) |
| Claude Code | Building | Coding assistant used by Praneet Ganapuram, who authored every commit |

The model only reads numbers from the bill. Every footprint is computed from fixed factors in `src/lib/factors.ts`. Bills are used only with consent, with names and account numbers masked.
