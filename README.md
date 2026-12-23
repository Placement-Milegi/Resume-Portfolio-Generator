# Folio STUDIO — AI Resume & Developer Portfolio Generator

A lightweight **AI Resume & Developer Portfolio Generator** built with vanilla web technologies (**HTML5, CSS3, JavaScript**), an **Express** server for local file parsing and **Google Gemini API** proxying, and clean ATS resume / web portfolio exports.

**Project Origin**: Group Project — Resume-Portfolio-Generator (Folio STUDIO)

---

## Key Features & Workflow

### 1. Three Input Modes
* **Upload File (`POST /api/parse-file`)**:
  - Real server-side in-memory parsing for **PDF** (`pdfjs-dist`), **DOCX** (`mammoth`), **TXT** (UTF-8), and **PNG / JPG / JPEG** (`tesseract.js` OCR).
  - Validates file extension, MIME type, file header signature (magic bytes), and size limit (**8 MB max**).
  - Uploaded files are processed in memory on the server and are never saved to disk.
* **AI Bio Prompt (`POST /api/gemini/extract`)**:
  - Sends text to **Google Gemini** (`gemini-helium`) via the server-side `@google/genai` Interactions API (`store: false`).
  - Handles timeouts, rate limits, invalid keys, network failures, and malformed responses explicitly — never falls back silently. Users can click **Use Local Parser Instead** at any time.
* **Direct Form**:
  - Structured input fields for Name, Title, Contact, Location, GitHub, LinkedIn, Summary, Skills, and Projects.
  - Blank fields stay blank and never inherit demo identities.
* **Load Sample Profile**:
  - Loads a clearly labeled fictional demo profile (**Alex Rivera**) with explicit confirmation before replacing existing workspace data.

### 2. Live Output Views & Exports
* **Web Portfolio View**: Responsive dark developer portfolio preview.
* **ATS Resume Sheet**: Clean, high-contrast single-column ATS resume preview.
* **Both (PDF Output)**: Renders portfolio and ATS resume together for print/PDF export.
* **Save PDF / Print**: Print styles reset scroll containers and dark backgrounds for readable paper/PDF output.
* **JSON Data View**: Inspect, copy, and download the normalized structured JSON payload (via Step 4).

---

## Server-Side Gemini API Configuration

All Gemini API requests run through the Node.js server using the `GEMINI_API_KEY` environment variable. API keys are never entered in the browser, never stored in `localStorage`, and never logged.

### Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

### AI Studio / Hosted Environments
1. Open **Settings > Secrets** in AI Studio.
2. Add a secret with the **exact** name `GEMINI_API_KEY` (watch for typos — alternate names like `GEMINSI_API_KEY` are ignored) and paste your Google Gemini API key as its value.
3. Restart the preview server so the updated environment variable is injected into the Node.js process.
4. Confirm `GET /api/health` returns `"geminiConfigured": true` (boolean only; the key value is never exposed).

If `GEMINI_API_KEY` is not set, file parsing, Direct Form, sample preview, exports, and the opt-in local fallback parser continue working normally.

### Privacy, Security & CDN Integrity
* **File parsing** (PDF, DOCX, TXT, PNG, JPG/JPEG) runs in memory on your app server and is **not** automatically sent to Google Gemini.
* **Structured AI extraction** sends extracted resume/bio text to the Google Gemini API through `/api/gemini/extract` with `store: false` when you click extract.
* **Subresource Integrity (SRI):** Verified SHA-384 `integrity` and `crossorigin="anonymous"` attributes are enabled on Bootstrap `5.3.3` CSS/JS and Font Awesome `6.5.1` CSS (both in `index.html` and standalone HTML exports). Google Fonts CSS (`fonts.googleapis.com`) serves dynamic browser-specific `@font-face` rules, so a static SRI hash is intentionally omitted to avoid breaking font loading across browsers.

---

## Production Deployment

This app requires a Node.js server runtime (`>= 20.0.0`) because `/api/parse-file` and `/api/gemini/extract` run server-side. Static-only hosts (e.g., GitHub Pages) cannot run the API routes.

* **Health check path:** `GET /api/health` (returns HTTP `200` with `{ "status": "ok", "geminiConfigured": true|false, ... }`, never exposing secret values).
* **Required environment variable:** `GEMINI_API_KEY` (set in your hosting provider's secret manager; optional if users only rely on Direct Form / local parser fallback).
* **Port:** Automatically reads `process.env.PORT` and binds to `0.0.0.0`.
* **Memory guidance:** Allocate at least **512 MiB** (recommended **1 GiB** on Cloud Run) if image OCR (`tesseract.js`) is expected under concurrent load.

### Google Cloud Run (Recommended)
Uses the included `Dockerfile` (`node:22-slim`, non-root user, `NODE_ENV=production`):
1. Build and deploy from source with `gcloud run deploy folio-app --source . --port 8080 --memory 1Gi --allow-unauthenticated`
2. Attach `GEMINI_API_KEY` via Cloud Run environment variables or Secret Manager (`--set-secrets GEMINI_API_KEY=...`).
3. Configure startup/liveness probes to `GET /api/health`.

### Render Web Service
1. Create a **Web Service** connected to your repository (Node `>= 20`).
2. **Build Command:** `npm install` (commit a `package-lock.json` locally first if you prefer `npm ci`).
3. **Start Command:** `npm start`
4. **Health Check Path:** `/api/health`
5. Add `GEMINI_API_KEY` under **Environment**.

---

## Running Checks & Tests

```bash
npm run build   # Syntax validation across server and client scripts
npm run lint    # Syntax validation across server and client scripts
npm test        # Automated Node test suite
```

---

## Project Structure

```text
Resume-Portfolio-Generator/
├── index.html                  # Dual-pane generator web application
├── metadata.json               # App metadata & server-side Gemini capability
├── favicon.svg                 # Brand vector icon
├── server.js                   # Express server (/api/health, /api/parse-file, /api/gemini/extract)
├── package.json                # Dependencies & scripts (dev, start, build, lint, test)
├── .env.example                # Server environment variable template
├── .nojekyll                   # Static marker file
├── server/
│   ├── profileSchema.js        # Shared JSON Schema & strict profile normalizer
│   ├── geminiProxy.js          # Server-side @google/genai proxy with timeout/retry/errors
│   └── fileParser.js           # In-memory PDF, DOCX, TXT, PNG, JPG parser with validation
├── css/
│   └── style.css               # UI styles & print stylesheet
├── js/
│   ├── geminiService.js        # API client wrappers, fictional sample data & local parser
│   └── app.js                  # App controller, sanitization, rendering & exports
├── assets/
│   └── avatar-placeholder.svg  # Neutral default avatar asset
└── tests/
    ├── phase2.test.js          # Server schema, proxy, parser, API & XSS tests
    ├── phase3.test.js          # Direct Form, preview, SRI & accessibility tests
    ├── portfolio.test.js       # Portfolio layout, skill grouping & export tests
    └── geminiTimeout.test.js   # Timeout, retry budget & thinking_level tests
```
