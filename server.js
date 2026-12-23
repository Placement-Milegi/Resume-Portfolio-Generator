import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import {
  extractProfileWithGemini,
  GeminiProxyError,
  isGeminiConfigured
} from "./server/geminiProxy.js";
import {
  parseUploadedFile,
  FileParseError,
  MAX_UPLOAD_BYTES
} from "./server/fileParser.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from the project root without overriding injected runtime environment variables
dotenv.config({ path: path.join(__dirname, ".env"), quiet: true });

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 20;

function createRateLimiter(maxRequests = RATE_MAX_REQUESTS, windowMs = RATE_WINDOW_MS) {
  const buckets = new Map();
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter(ts => now - ts < windowMs);
      if (fresh.length === 0) buckets.delete(key);
      else buckets.set(key, fresh);
    }
  }, Math.max(windowMs * 5, 60000));
  if (typeof cleanupTimer.unref === "function") cleanupTimer.unref();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const history = (buckets.get(key) || []).filter(ts => now - ts < windowMs);
    if (history.length >= maxRequests) {
      return res.status(429).json({
        code: "LOCAL_RATE_LIMITED",
        message: "Too many requests. Please wait a minute and try again.",
        canFallbackLocal: true
      });
    }
    history.push(now);
    buckets.set(key, history);
    next();
  };
}

export function createApp(options = {}) {
  const app = express();
  const extractFn = options.extractFn || extractProfileWithGemini;
  const parseFn = options.parseFn || parseUploadedFile;
  const geminiStatusFn = options.geminiStatusFn || isGeminiConfigured;

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_UPLOAD_BYTES,
      files: 1
    }
  });

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });
  app.use(express.json({ limit: "256kb" }));
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  const extractLimiter = createRateLimiter(RATE_MAX_REQUESTS, RATE_WINDOW_MS);
  const parseLimiter = createRateLimiter(30, RATE_WINDOW_MS);

  // Status endpoint (boolean/diagnostic only — never exposes secret values)
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: Boolean(geminiStatusFn()),
      envVar: "GEMINI_API_KEY",
      maxUploadBytes: MAX_UPLOAD_BYTES
    });
  });

  // In-memory resume file parsing endpoint (PDF, DOCX, TXT, PNG, JPG/JPEG)
  app.post("/api/parse-file", parseLimiter, (req, res) => {
    upload.single("resumeFile")(req, res, async (uploadErr) => {
      if (uploadErr) {
        if (uploadErr instanceof multer.MulterError && uploadErr.code === "LIMIT_FILE_SIZE") {
          return res.status(413).json({
            code: "FILE_TOO_LARGE",
            message: `File exceeds the maximum size limit of ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`
          });
        }
        return res.status(400).json({
          code: "UPLOAD_ERROR",
          message: "Could not process the uploaded file payload."
        });
      }

      if (!req.file) {
        return res.status(400).json({
          code: "NO_FILE",
          message: "Please select a resume file to upload."
        });
      }

      try {
        const parsed = await parseFn(req.file);
        return res.json(parsed);
      } catch (err) {
        if (err instanceof FileParseError) {
          return res.status(err.status).json({
            code: err.code,
            message: err.message
          });
        }
        console.error("[parse-file] Unexpected error:", err?.name || "Error");
        return res.status(500).json({
          code: "PARSE_INTERNAL_ERROR",
          message: "An unexpected error occurred while parsing the uploaded file."
        });
      }
    });
  });

  // Server-side Gemini structured extraction proxy
  app.post("/api/gemini/extract", extractLimiter, async (req, res) => {
    const text = req.body?.text;
    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        code: "EMPTY_INPUT",
        message: "Please provide resume or bio text to extract.",
        canFallbackLocal: false
      });
    }

    try {
      const profile = await extractFn(text);
      return res.json({
        profile,
        source: "gemini"
      });
    } catch (err) {
      if (err instanceof GeminiProxyError) {
        return res.status(err.status).json({
          code: err.code,
          message: err.message,
          canFallbackLocal: err.code !== "EMPTY_INPUT" && err.code !== "INPUT_TOO_LARGE"
        });
      }
      console.error("[gemini-extract] Unexpected error:", err?.name || "Error");
      return res.status(502).json({
        code: "UPSTREAM_ERROR",
        message: "Gemini AI extraction failed. You can retry or use the local parser instead.",
        canFallbackLocal: true
      });
    }
  });

  // Unknown API routes return JSON 404
  app.use("/api", (_req, res) => {
    res.status(404).json({
      code: "NOT_FOUND",
      message: "API endpoint not found."
    });
  });

  // Serve only public frontend asset directories and root assets
  app.use("/assets", express.static(path.join(__dirname, "assets"), { dotfiles: "ignore" }));
  app.use("/css", express.static(path.join(__dirname, "css"), { dotfiles: "ignore" }));
  app.use("/js", express.static(path.join(__dirname, "js"), { dotfiles: "ignore" }));

  app.get("/favicon.svg", (_req, res) => {
    res.sendFile(path.join(__dirname, "favicon.svg"));
  });

  app.get("/", (_req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
  });

  // Return 404 for dotfiles and missing file-extension paths (prevents returning index.html for /.env, /server.js, etc.)
  app.use((req, res) => {
    const hasDotSegment = req.path.split("/").some(seg => seg.startsWith(".") && seg.length > 1);
    if (req.method === "GET" && req.accepts("html") && !path.extname(req.path) && !hasDotSegment) {
      return res.sendFile(path.join(__dirname, "index.html"));
    }
    return res.status(404).send("Not Found");
  });

  // Global error handler — ensure API/middleware errors return JSON instead of HTML
  app.use((err, req, res, _next) => {
    if (res.headersSent) return;
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        code: "INVALID_JSON",
        message: "Request body contains malformed JSON."
      });
    }
    const status = Number(err?.status || err?.statusCode) || 500;
    if (req.path.startsWith("/api")) {
      console.error("[api] Middleware error:", err?.name || "Error", status);
      return res.status(status).json({
        code: status === 413 ? "PAYLOAD_TOO_LARGE" : "INTERNAL_ERROR",
        message: status === 413
          ? "Request payload exceeds the server size limit."
          : "An unexpected server error occurred."
      });
    }
    return res.status(status).send("Server Error");
  });

  return app;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  process.on("unhandledRejection", (reason) => {
    console.error("[server] Unhandled promise rejection:", reason?.name || typeof reason);
  });

  const PORT = Number(process.env.PORT) || 3000;
  const HOST = "0.0.0.0";
  const app = createApp();
  const server = app.listen(PORT, HOST, () => {
    console.log(`Folio server running at http://${HOST}:${PORT}`);
  });
  server.on("error", (err) => {
    console.error("[server] Failed to bind listener:", err?.code || err?.name || "Error");
    process.exitCode = 1;
  });

  const shutdown = (signal) => {
    console.log(`[server] Received ${signal}, closing HTTP server...`);
    server.close(() => {
      process.exit(0);
    });
    const forceTimer = setTimeout(() => process.exit(1), 10000);
    if (typeof forceTimer.unref === "function") forceTimer.unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
