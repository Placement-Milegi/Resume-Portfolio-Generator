# Folio STUDIO — AI Resume & Developer Portfolio Generator

Folio STUDIO is a web application for turning resume content or manually entered details into a developer portfolio and an ATS-friendly resume. It combines a responsive browser interface with a Node.js/Express backend and optional Google Gemini-powered extraction.

**Live demo:** https://folio-studio-fcc9.onrender.com

**Project origin:** Group project — Resume-Portfolio-Generator. This repository preserves the original project lineage while continuing its maintenance and deployment.

## Features

- **Resume upload:** Extract text from PDF, DOCX, TXT, PNG, JPG, and JPEG files.
- **Optional AI extraction:** Use Google Gemini to convert resume or bio text into structured profile data.
- **Local parser fallback:** Continue without Gemini when the API is unavailable or quota-limited.
- **Direct form entry:** Enter profile details, skills, experience, and projects manually.
- **Live portfolio preview:** Preview a responsive developer portfolio.
- **ATS-friendly resume:** Generate a clean, single-column resume layout.
- **Print / PDF:** Use the browser print flow to save the portfolio and resume as PDF.
- **JSON export:** Inspect and download the normalized profile data.
- **Sample profile:** Load a clearly identified fictional profile for demonstration.

## Tech stack

- Frontend: HTML5, CSS3, vanilla JavaScript
- Backend: Node.js and Express
- AI extraction: Google Gemini via `@google/genai`
- Document parsing: `pdfjs-dist`, `mammoth`
- Image OCR: `tesseract.js`
- Tests: Node.js test runner

## Run locally

### Requirements

- Node.js 20 or newer
- npm

### 1. Clone the repository

```bash
git clone https://github.com/Yash-pandey1208/Resume-Portfolio-Generator.git
cd Resume-Portfolio-Generator
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and add your Gemini API key if you want AI extraction:

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
```

The Gemini key is optional. Direct form entry, supported file parsing, previews, and exports can be used without it.

**Keep `.env` private.** Never commit API keys or paste them into client-side code.

### 4. Start the application

For development:

```bash
npm run dev
```

Or start the production server:

```bash
npm start
```

Open http://localhost:3000.

## Deploy on Render

The live demo runs as a Render Web Service. The application needs a Node.js server because its file parsing and Gemini endpoints are handled by Express; a static-only host such as GitHub Pages is not sufficient.

1. Push the project to a GitHub repository.
2. In Render, create a **New → Web Service** and connect the repository.
3. Select the Node runtime.
4. Configure the service:

   | Setting | Value |
   | --- | --- |
   | Build command | `npm ci` |
   | Start command | `npm start` |
   | Health check path | `/api/health` |

5. Add `GEMINI_API_KEY` in the Render service's **Environment** settings if AI extraction is required.
6. Deploy and verify the health endpoint:

   https://folio-studio-fcc9.onrender.com/api/health

Render's Free web services may spin down after inactivity, so the first request after an idle period can take longer. Free-tier resource limits also apply; image OCR and large uploads may be slower or less reliable under memory pressure. Availability and limits are controlled by Render and may change.

## Gemini API notes

- The browser communicates with the Express backend; the Gemini key stays on the server.
- AI extraction is requested only when the user invokes the extraction feature.
- Requests use `store: false`.
- A configured key does not guarantee that Gemini is currently available. API quotas, rate limits, key validity, and provider availability still apply.
- If the Gemini free-tier quota is exhausted, wait for its reset or use the local parser. This project does not require enabling paid billing to use its non-AI features.

## Privacy and security

- Uploaded files are validated by extension, MIME type, file signature, and an 8 MB size limit.
- File parsing is performed in memory by the application server; uploaded files are not intentionally persisted to disk.
- Resume or bio text is sent to Google Gemini only when the user chooses AI extraction.
- API credentials are read from server-side environment variables and are not exposed through the health endpoint.
- The application includes input validation and output sanitization protections.

Do not upload sensitive personal information unless you are comfortable processing it through the application and, when using AI extraction, sharing the relevant text with Google's Gemini API.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service health and whether the Gemini key is configured |
| POST | `/api/parse-file` | Validate and extract text from an uploaded file |
| POST | `/api/gemini/extract` | Request structured extraction using Gemini |

The health endpoint reports configuration status only; it never returns the API key.

## Development checks

Run the project checks before submitting changes:

```bash
npm run build
npm run lint
npm test
```

## Project structure

```text
Resume-Portfolio-Generator/
├── index.html
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── server/
│   ├── profileSchema.js
│   ├── geminiProxy.js
│   └── fileParser.js
├── css/
│   └── style.css
├── js/
│   ├── geminiService.js
│   └── app.js
├── assets/
│   └── avatar-placeholder.svg
└── tests/
```

## Acknowledgements

Folio STUDIO originated as a collaborative group project. This repository continues that work with deployment, reliability, documentation, and maintenance improvements.
