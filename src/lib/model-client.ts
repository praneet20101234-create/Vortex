import Anthropic from "@anthropic-ai/sdk";

export const MODEL = process.env.VORTEX_MODEL || "claude-opus-5-5";

export function hasApiKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;
export function modelClient() {
  if (!client) client = new Anthropic({ timeout: 45_000, maxRetries: 1 });
  return client;
}

/** Shared request options: refusal fallbacks on, low effort for snappy demo latency. */
export const BASE_PARAMS = {
  model: MODEL,
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
  output_config: { effort: "low" as const },
};
