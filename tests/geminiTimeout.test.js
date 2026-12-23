import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { extractProfileWithGemini, GeminiProxyError, GEMINI_TIMEOUT_CONFIG } from "../server/geminiProxy.js";

test("gemini-helium uses minimal thinking_level, schema response_format, store:false, and disables hidden SDK retries", async () => {
  let capturedParams = null;
  let capturedOpts = null;

  await extractProfileWithGemini("Priya Nair, ML Engineer", {
    apiKey: "fake-key",
    client: {
      interactions: {
        create: async (params, opts) => {
          capturedParams = params;
          capturedOpts = opts;
          return {
            status: "completed",
            output_text: JSON.stringify({
              name: "Priya Nair",
              title: "ML Engineer",
              email: "",
              phone: "",
              location: "",
              github: "",
              linkedin: "",
              portfolio: "",
              summary: "ML Engineer.",
              skills: ["Python"],
              projects: [],
              experience: [],
              education: [],
              certifications: []
            })
          };
        }
      }
    }
  });

  assert.equal(capturedParams.model, "gemini-helium");
  assert.equal(capturedParams.store, false);
  assert.equal(capturedParams.generation_config.thinking_level, "minimal");
  assert.equal(capturedParams.response_format.mime_type, "application/json");
  assert.ok(capturedParams.response_format.schema);
  assert.equal(capturedOpts.maxRetries, 0);
  assert.ok(capturedOpts.signal instanceof AbortSignal);
  assert.ok(capturedOpts.timeout > 0 && capturedOpts.timeout <= GEMINI_TIMEOUT_CONFIG.defaultTimeoutMs);
});

test("non-helium models fall back from minimal to low thinking_level", async () => {
  let capturedLevel = "";
  await extractProfileWithGemini("Alex, Backend Engineer", {
    apiKey: "fake-key",
    model: "gemini-4-neon",
    client: {
      interactions: {
        create: async (params) => {
          capturedLevel = params.generation_config.thinking_level;
          return {
            status: "completed",
            output_text: JSON.stringify({
              name: "Alex", title: "Backend Engineer", email: "", phone: "", location: "",
              github: "", linkedin: "", portfolio: "", summary: "Backend engineer.",
              skills: [], projects: [], experience: [], education: [], certifications: []
            })
          };
        }
      }
    }
  });
  assert.equal(capturedLevel, "low");
});

test("timeout aborts signal, never retries, and never returns fabricated or partial data", async () => {
  let calls = 0;
  let signalAborted = false;

  await assert.rejects(
    () => extractProfileWithGemini("Demo CV", {
      apiKey: "fake-key",
      timeoutMs: 35,
      client: {
        interactions: {
          create: async (_params, opts) => {
            calls += 1;
            opts.signal.addEventListener("abort", () => { signalAborted = true; });
            return new Promise(() => {});
          }
        }
      }
    }),
    (err) => err instanceof GeminiProxyError && err.code === "TIMEOUT" && err.status === 504
  );

  assert.equal(calls, 1, "Timeout must never trigger a duplicate upstream request");
  assert.equal(signalAborted, true, "Timeout must abort the underlying AbortController signal");
});

test("APIConnectionTimeoutError maps to TIMEOUT 504 without retrying", async () => {
  let calls = 0;
  await assert.rejects(
    () => extractProfileWithGemini("Demo CV", {
      apiKey: "fake-key",
      client: {
        interactions: {
          create: async () => {
            calls += 1;
            const err = new Error("Connection timed out");
            err.name = "APIConnectionTimeoutError";
            throw err;
          }
        }
      }
    }),
    (err) => err.code === "TIMEOUT" && err.status === 504
  );
  assert.equal(calls, 1);
});

test("daily quota 429 returns RATE_LIMITED with clear quota message and never retries", async () => {
  let calls = 0;
  await assert.rejects(
    () => extractProfileWithGemini("Demo CV", {
      apiKey: "fake-key",
      client: {
        interactions: {
          create: async () => {
            calls += 1;
            const err = new Error("429 Rate limit exceeded (limit: 20 requests per day on Free Tier)");
            err.status = 429;
            throw err;
          }
        }
      }
    }),
    (err) => err.code === "RATE_LIMITED" && err.status === 429 && /daily quota/i.test(err.message)
  );
  assert.equal(calls, 1);
});

test("transient 503 skips retry when total deadline budget is insufficient, retries once when sufficient", async () => {
  let skippedCalls = 0;
  await assert.rejects(
    () => extractProfileWithGemini("Demo CV", {
      apiKey: "fake-key",
      timeoutMs: 200,
      maxTotalMs: 200,
      minRetryRemainingMs: 500,
      retryDelayMs: 10,
      client: {
        interactions: {
          create: async () => {
            skippedCalls += 1;
            const err = new Error("Service Unavailable");
            err.status = 503;
            throw err;
          }
        }
      }
    }),
    (err) => err.code === "UPSTREAM_ERROR" && err.status === 502
  );
  assert.equal(skippedCalls, 1, "Must skip retry when insufficient deadline remains");

  let retriedCalls = 0;
  const okProfile = await extractProfileWithGemini("Jordan, Dev", {
    apiKey: "fake-key",
    timeoutMs: 2000,
    maxTotalMs: 5000,
    minRetryRemainingMs: 500,
    retryDelayMs: 10,
    client: {
      interactions: {
        create: async () => {
          retriedCalls += 1;
          if (retriedCalls === 1) {
            const err = new Error("Service Unavailable");
            err.status = 503;
            throw err;
          }
          return {
            status: "completed",
            output_text: JSON.stringify({
              name: "Jordan", title: "Dev", email: "", phone: "", location: "",
              github: "", linkedin: "", portfolio: "", summary: "Software developer.",
              skills: [], projects: [], experience: [], education: [], certifications: []
            })
          };
        }
      }
    }
  });
  assert.equal(retriedCalls, 2);
  assert.equal(okProfile.name, "Jordan");
});

test("incomplete interaction status is rejected cleanly instead of returning partial AI output", async () => {
  await assert.rejects(
    () => extractProfileWithGemini("Demo CV", {
      apiKey: "fake-key",
      client: {
        interactions: {
          create: async () => ({
            status: "incomplete",
            output_text: JSON.stringify({ name: "Partial" })
          })
        }
      }
    }),
    (err) => err.code === "INVALID_RESPONSE" && err.status === 502 && /incomplete/i.test(err.message)
  );
});

test("client DEFAULT_API_TIMEOUT_MS exceeds server maxTotalMs to prevent orphaned requests", () => {
  const clientSrc = fs.readFileSync("js/geminiService.js", "utf8");
  const match = clientSrc.match(/const DEFAULT_API_TIMEOUT_MS = (\d+);/);
  assert.ok(match, "DEFAULT_API_TIMEOUT_MS constant not found");
  const clientTimeoutMs = Number(match[1]);
  assert.ok(
    clientTimeoutMs > GEMINI_TIMEOUT_CONFIG.maxTotalMs,
    `Expected client timeout (${clientTimeoutMs}) > server maxTotalMs (${GEMINI_TIMEOUT_CONFIG.maxTotalMs})`
  );
});
