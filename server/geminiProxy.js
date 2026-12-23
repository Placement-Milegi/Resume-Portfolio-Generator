/**
 * Server-side Google Gemini API proxy using @google/genai Interactions API.
 * Uses process.env.GEMINI_API_KEY exclusively on the server and never logs secrets.
 */

import { GoogleGenAI } from "@google/genai";
import { PROFILE_JSON_SCHEMA, normalizeProfileData } from "./profileSchema.js";

const DEFAULT_MODEL = "gemini-helium";
const DEFAULT_TIMEOUT_MS = 28000;
const DEFAULT_MAX_TOTAL_MS = 40000;
const MIN_RETRY_REMAINING_MS = 8000;
const RETRY_DELAY_MS = 450;
const MAX_INPUT_CHARS = 60000;

const SYSTEM_INSTRUCTION = `Extract structured ATS resume and developer portfolio JSON strictly from the input text.
Rules:
- Never fabricate details, URLs, companies, degrees, dates, projects, or credential IDs.
- Use "" for missing strings and [] for missing arrays.
- Include only explicit http:// or https:// URLs from the input text.
- Write a concise 2-3 sentence summary using only provided facts.`;

function resolveThinkingLevel(model) {
  const normalized = typeof model === "string" ? model.trim().toLowerCase() : "";
  if (normalized === "gemini-helium" || normalized === "gemini-3.5-flash-lite") {
    return "minimal";
  }
  return "low";
}

export class GeminiProxyError extends Error {
  constructor(code, message, status = 502) {
    super(message);
    this.name = "GeminiProxyError";
    this.code = code;
    this.status = status;
  }
}

export function isGeminiConfigured(env = process.env) {
  return Boolean(typeof env.GEMINI_API_KEY === "string" && env.GEMINI_API_KEY.trim().length > 0);
}

function createGeminiClient(apiKey, timeoutMs = DEFAULT_TIMEOUT_MS) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      },
      timeout: timeoutMs,
      retryOptions: {
        attempts: 1
      }
    }
  });
}

function isTimeoutError(err) {
  const name = typeof err?.name === "string" ? err.name : "";
  const msg = (typeof err?.message === "string" ? err.message : "").toLowerCase();
  return (
    name === "AbortError" ||
    name === "TimeoutError" ||
    name === "APIConnectionTimeoutError" ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("aborted due to timeout")
  );
}

function classifyUpstreamError(err) {
  if (err instanceof GeminiProxyError) return err;

  const status = Number(err?.status ?? err?.statusCode ?? err?.code) || 0;
  const rawMsg = typeof err?.message === "string" ? err.message : "";
  const msg = rawMsg.toLowerCase();

  if (isTimeoutError(err)) {
    return new GeminiProxyError(
      "TIMEOUT",
      "The Gemini AI request timed out. Please retry in a moment or use the local parser instead.",
      504
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    msg.includes("api_key_invalid") ||
    msg.includes("api key not valid") ||
    msg.includes("permission_denied") ||
    msg.includes("invalid api key")
  ) {
    return new GeminiProxyError(
      "API_KEY_INVALID",
      "Gemini API key was rejected or lacks permission. Check GEMINI_API_KEY in Settings > Secrets (or your server environment).",
      status === 403 ? 403 : 401
    );
  }

  if (status === 429 || msg.includes("resource_exhausted") || msg.includes("rate limit") || msg.includes("quota")) {
    const isDailyQuota = msg.includes("per day") || msg.includes("daily");
    return new GeminiProxyError(
      "RATE_LIMITED",
      isDailyQuota
        ? "Gemini API daily quota reached for the current key. Wait for reset or switch to a billing-enabled key, or use the local parser instead."
        : "Gemini API rate limit or quota exceeded. Please wait and retry, or use the local parser instead.",
      429
    );
  }

  if (
    msg.includes("fetch failed") ||
    msg.includes("enotfound") ||
    msg.includes("econnrefused") ||
    msg.includes("econnreset") ||
    msg.includes("network")
  ) {
    return new GeminiProxyError(
      "NETWORK_ERROR",
      "Could not reach the Gemini API due to a network error. You can retry or use the local parser instead.",
      502
    );
  }

  return new GeminiProxyError(
    "UPSTREAM_ERROR",
    "Gemini AI could not process your request right now. You can retry or use the local parser instead.",
    502
  );
}

function runAttemptWithAbort(callFn, timeoutMs) {
  const controller = new AbortController();
  let timer = null;

  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("Request timed out");
      err.name = "AbortError";
      controller.abort();
      reject(err);
    }, timeoutMs);
  });

  const invokePromise = Promise.resolve().then(() => callFn(controller.signal));

  return Promise.race([invokePromise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function shouldRetryOnce(err) {
  if (isTimeoutError(err)) return false;
  const status = Number(err?.status ?? err?.statusCode) || 0;
  if (status === 400 || status === 401 || status === 403 || status === 429) return false;
  const msg = (typeof err?.message === "string" ? err.message : "").toLowerCase();
  return status === 503 || status === 502 || status === 500 || msg.includes("fetch failed") || msg.includes("econnreset");
}

export const GEMINI_TIMEOUT_CONFIG = Object.freeze({
  defaultTimeoutMs: DEFAULT_TIMEOUT_MS,
  maxTotalMs: DEFAULT_MAX_TOTAL_MS,
  minRetryRemainingMs: MIN_RETRY_REMAINING_MS
});

/**
 * Extract structured profile JSON from raw resume/bio text via the server-side Gemini SDK.
 */
export async function extractProfileWithGemini(rawText, options = {}) {
  const text = typeof rawText === "string" ? rawText.trim() : "";
  if (!text) {
    throw new GeminiProxyError("EMPTY_INPUT", "Please provide resume or bio text to extract.", 400);
  }
  if (text.length > MAX_INPUT_CHARS) {
    throw new GeminiProxyError(
      "INPUT_TOO_LARGE",
      `Input exceeds the ${MAX_INPUT_CHARS.toLocaleString()} character limit.`,
      413
    );
  }

  const apiKey = typeof options.apiKey === "string"
    ? options.apiKey.trim()
    : (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    throw new GeminiProxyError(
      "API_KEY_MISSING",
      "Server-side GEMINI_API_KEY is not configured. In AI Studio, add or rename the secret to GEMINI_API_KEY (exact spelling) in Settings > Secrets and restart the preview, or click Use Local Parser Instead.",
      503
    );
  }

  const perAttemptMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : DEFAULT_TIMEOUT_MS;
  const maxTotalMs = Number(options.maxTotalMs) > 0
    ? Number(options.maxTotalMs)
    : Math.max(DEFAULT_MAX_TOTAL_MS, perAttemptMs);
  const minRetryRemainingMs = Number.isFinite(Number(options.minRetryRemainingMs))
    ? Number(options.minRetryRemainingMs)
    : MIN_RETRY_REMAINING_MS;
  const deadline = Date.now() + maxTotalMs;

  const client = options.client || createGeminiClient(apiKey, perAttemptMs);
  const model = options.model || DEFAULT_MODEL;
  const thinkingLevel = resolveThinkingLevel(model);

  const callUpstream = async () => {
    const remainingMs = Math.max(1, deadline - Date.now());
    const attemptTimeoutMs = Math.min(perAttemptMs, remainingMs);
    return runAttemptWithAbort(
      (signal) =>
        client.interactions.create(
          {
            model,
            system_instruction: SYSTEM_INSTRUCTION,
            input: `RESUME / BIO TEXT:\n${text}`,
            store: false,
            generation_config: {
              thinking_level: thinkingLevel
            },
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: PROFILE_JSON_SCHEMA
            }
          },
          {
            signal,
            timeout: attemptTimeoutMs,
            maxRetries: 0
          }
        ),
      attemptTimeoutMs
    );
  };

  let interaction;
  try {
    interaction = await callUpstream();
  } catch (firstErr) {
    const retryDelay = Number.isFinite(Number(options.retryDelayMs))
      ? Math.max(0, Number(options.retryDelayMs))
      : RETRY_DELAY_MS;
    const remainingMs = deadline - Date.now() - retryDelay;
    if (!options.disableRetry && shouldRetryOnce(firstErr) && remainingMs >= minRetryRemainingMs) {
      await new Promise(r => setTimeout(r, retryDelay));
      try {
        interaction = await callUpstream();
      } catch (retryErr) {
        throw classifyUpstreamError(retryErr);
      }
    } else {
      throw classifyUpstreamError(firstErr);
    }
  }

  const status = typeof interaction?.status === "string" ? interaction.status.toLowerCase() : "";
  if (status === "incomplete" || status === "failed" || status === "cancelled") {
    throw new GeminiProxyError(
      "INVALID_RESPONSE",
      "Gemini returned an incomplete response. Please retry or use the local parser instead.",
      502
    );
  }

  const outputText = typeof interaction?.output_text === "string"
    ? interaction.output_text.trim()
    : "";

  if (!outputText) {
    throw new GeminiProxyError(
      "INVALID_RESPONSE",
      "Gemini returned an empty response. Please retry or use the local parser instead.",
      502
    );
  }

  const cleaned = outputText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new GeminiProxyError(
      "INVALID_RESPONSE",
      "Gemini returned malformed JSON. Please retry or use the local parser instead.",
      502
    );
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new GeminiProxyError(
      "INVALID_RESPONSE",
      "Gemini returned an unexpected data format. Please retry or use the local parser instead.",
      502
    );
  }

  return normalizeProfileData(parsed);
}
