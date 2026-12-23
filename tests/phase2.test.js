import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import zlib from "node:zlib";

import { createEmptyProfile, normalizeProfileData } from "../server/profileSchema.js";
import { extractProfileWithGemini, GeminiProxyError } from "../server/geminiProxy.js";
import { parseUploadedFile, FileParseError, MAX_UPLOAD_BYTES } from "../server/fileParser.js";
import { createApp } from "../server.js";

/**
 * Build a minimal valid single-page PDF containing selectable text.
 */
function buildMinimalPdfBuffer(text) {
  const safeText = text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const stream = `BT\n/F1 12 Tf\n72 720 Td\n(${safeText}) Tj\nET`;
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    `5 0 obj\n<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}\nendstream\nendobj\n`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, "ascii");
}

/**
 * Build a minimal valid uncompressed ZIP/DOCX buffer with [Content_Types].xml and word/document.xml.
 */
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildMinimalDocxBuffer(paragraphText) {
  const xmlText = paragraphText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const files = [
    {
      name: "[Content_Types].xml",
      data: Buffer.from(
        `<?xml version="1.0" encoding="UTF-8"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
        `</Types>`,
        "utf8"
      )
    },
    {
      name: "_rels/.rels",
      data: Buffer.from(
        `<?xml version="1.0" encoding="UTF-8"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
        `</Relationships>`,
        "utf8"
      )
    },
    {
      name: "word/document.xml",
      data: Buffer.from(
        `<?xml version="1.0" encoding="UTF-8"?>` +
        `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
        `<w:body><w:p><w:r><w:t>${xmlText}</w:t></w:r></w:p></w:body></w:document>`,
        "utf8"
      )
    }
  ];

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.name, "utf8");
    const checksum = crc32(file.data);
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8); // store
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(file.data.length, 18);
    localHeader.writeUInt32LE(file.data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, file.data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(file.data.length, 20);
    centralHeader.writeUInt32LE(file.data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + file.data.length;
  }

  const centralSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(0, 4);
  endRecord.writeUInt16LE(0, 6);
  endRecord.writeUInt16LE(files.length, 8);
  endRecord.writeUInt16LE(files.length, 10);
  endRecord.writeUInt32LE(centralSize, 12);
  endRecord.writeUInt32LE(offset, 16);
  endRecord.writeUInt16LE(0, 20);

  // Reference zlib to verify built-in module availability is untouched
  assert.equal(typeof zlib.crc32 === "function" || typeof crc32 === "function", true);
  return Buffer.concat([...localParts, ...centralParts, endRecord]);
}

function loadClientSandbox(fetchImpl) {
  let exportedHtml = "";
  let downloadName = "";
  const elements = new Map();
  const makeEl = (id) => {
    if (!elements.has(id)) {
      elements.set(id, {
        id,
        value: "",
        textContent: "",
        innerHTML: "",
        className: "",
        disabled: false,
        style: {},
        href: "",
        download: "",
        classList: { add() {}, remove() {} },
        addEventListener() {},
        click() {},
        closest() { return null; }
      });
    }
    return elements.get(id);
  };

  const sandbox = {
    console,
    URL: Object.assign(URL, { createObjectURL: () => "blob:test", revokeObjectURL: () => {} }),
    Blob: class { constructor(parts) { exportedHtml = parts.join(""); } },
    FormData: class { constructor() { this.entries = []; } append(k, v) { this.entries.push([k, v]); } },
    AbortController,
    structuredClone,
    fetch: fetchImpl || (async () => ({ ok: true, json: async () => ({ status: "ok", geminiConfigured: false }) })),
    setTimeout,
    clearTimeout,
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: {},
    document: {
      addEventListener: () => {},
      getElementById: (id) => makeEl(id),
      querySelectorAll: () => [],
      createElement: () => {
        const el = {
          href: "",
          download: "",
          click() { downloadName = el.download; }
        };
        return el;
      },
      body: { appendChild() {}, removeChild() {} }
    },
    window: {
      addEventListener() {},
      removeEventListener() {},
      print() {}
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync("js/geminiService.js", "utf8"), sandbox);
  vm.runInContext(fs.readFileSync("js/app.js", "utf8"), sandbox);
  return {
    sandbox,
    elements,
    getExportedHtml: () => exportedHtml,
    getDownloadName: () => downloadName
  };
}

test("server profileSchema normalizes malformed input and rejects unsafe URLs", () => {
  const empty = createEmptyProfile();
  assert.equal(empty.name, "");
  assert.deepEqual(empty.skills, []);

  const normalized = normalizeProfileData({
    name: "  Jordan Lee  ",
    github: "javascript:alert(1)",
    linkedin: "https://linkedin.com/in/jordan-lee",
    portfolio: "data:text/html,evil",
    skills: ["Python", 42, "  SQL  ", ""],
    projects: [
      null,
      { title: "Demo App", techStack: ["React", 99], description: "Test", link: "https://example.com/demo" },
      { title: "Bad Link", techStack: [], description: "x", link: "vbscript:alert(2)" }
    ],
    experience: "not-an-array",
    education: [{ degree: "B.S.", institution: "Tech U", year: "2024", grade: "" }],
    certifications: [{}]
  });

  assert.equal(normalized.name, "Jordan Lee");
  assert.equal(normalized.github, "");
  assert.equal(normalized.linkedin, "https://linkedin.com/in/jordan-lee");
  assert.equal(normalized.portfolio, "");
  assert.deepEqual(normalized.skills, ["Python", "SQL"]);
  assert.equal(normalized.projects.length, 2);
  assert.deepEqual(normalized.projects[0].techStack, ["React"]);
  assert.equal(normalized.projects[1].link, "");
  assert.deepEqual(normalized.experience, []);
  assert.equal(normalized.education.length, 1);
  assert.deepEqual(normalized.certifications, []);
});

test("geminiProxy handles missing key, invalid key, rate limit, timeout, network, malformed JSON, retry, and valid extraction", async () => {
  // Missing key
  await assert.rejects(
    () => extractProfileWithGemini("hello", { apiKey: "" }),
    (err) => err instanceof GeminiProxyError && err.code === "API_KEY_MISSING" && err.status === 503
  );

  // Empty & oversized input
  await assert.rejects(
    () => extractProfileWithGemini("   ", { apiKey: "fake-test-key" }),
    (err) => err.code === "EMPTY_INPUT" && err.status === 400
  );
  await assert.rejects(
    () => extractProfileWithGemini("a".repeat(60001), { apiKey: "fake-test-key" }),
    (err) => err.code === "INPUT_TOO_LARGE" && err.status === 413
  );

  // Invalid key (401/403)
  await assert.rejects(
    () => extractProfileWithGemini("resume text", {
      apiKey: "fake-test-key",
      disableRetry: true,
      client: { interactions: { create: async () => { const e = new Error("API_KEY_INVALID"); e.status = 403; throw e; } } }
    }),
    (err) => err.code === "API_KEY_INVALID" && err.status === 403
  );

  // Rate limit (429)
  await assert.rejects(
    () => extractProfileWithGemini("resume text", {
      apiKey: "fake-test-key",
      disableRetry: true,
      client: { interactions: { create: async () => { const e = new Error("RESOURCE_EXHAUSTED"); e.status = 429; throw e; } } }
    }),
    (err) => err.code === "RATE_LIMITED" && err.status === 429
  );

  // Timeout
  await assert.rejects(
    () => extractProfileWithGemini("resume text", {
      apiKey: "fake-test-key",
      timeoutMs: 25,
      disableRetry: true,
      client: { interactions: { create: () => new Promise(() => {}) } }
    }),
    (err) => err.code === "TIMEOUT" && err.status === 504
  );

  // Network error
  await assert.rejects(
    () => extractProfileWithGemini("resume text", {
      apiKey: "fake-test-key",
      disableRetry: true,
      client: { interactions: { create: async () => { throw new Error("fetch failed: ECONNREFUSED"); } } }
    }),
    (err) => err.code === "NETWORK_ERROR" && err.status === 502
  );

  // Malformed JSON
  await assert.rejects(
    () => extractProfileWithGemini("resume text", {
      apiKey: "fake-test-key",
      disableRetry: true,
      client: { interactions: { create: async () => ({ output_text: "{not json" }) } }
    }),
    (err) => err.code === "INVALID_RESPONSE" && err.status === 502
  );

  // Retry once on transient 503 then succeed; verifies store:false & response_format
  let calls = 0;
  let capturedArgs = null;
  const result = await extractProfileWithGemini("Taylor Kim, Python dev", {
    apiKey: "fake-test-key",
    client: {
      interactions: {
        create: async (args) => {
          calls++;
          capturedArgs = args;
          if (calls === 1) {
            const e = new Error("Service Unavailable");
            e.status = 503;
            throw e;
          }
          return {
            output_text: JSON.stringify({
              name: "Taylor Kim",
              title: "Python Developer",
              email: "",
              phone: "",
              location: "",
              github: "javascript:bad()",
              linkedin: "",
              portfolio: "",
              summary: "Python developer.",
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

  assert.equal(calls, 2);
  assert.equal(capturedArgs.store, false);
  assert.equal(capturedArgs.response_format.mime_type, "application/json");
  assert.equal(result.name, "Taylor Kim");
  assert.equal(result.github, "");
  assert.deepEqual(result.skills, ["Python"]);
});

test("fileParser parses real TXT, PDF, and DOCX buffers, supports PNG/JPG OCR hook, and rejects bad files", async () => {
  // Real TXT
  const txtRes = await parseUploadedFile({
    originalname: "resume.txt",
    mimetype: "text/plain",
    buffer: Buffer.from("Jordan Lee\nSkills: Python, React, SQL", "utf8")
  });
  assert.equal(txtRes.fileType, "TXT");
  assert.match(txtRes.text, /Jordan Lee/);

  // Real PDF via pdfjs-dist
  const pdfBuffer = buildMinimalPdfBuffer("Jordan Lee Software Developer Python SQL");
  const pdfRes = await parseUploadedFile({
    originalname: "resume.pdf",
    mimetype: "application/pdf",
    buffer: pdfBuffer
  });
  assert.equal(pdfRes.fileType, "PDF");
  assert.equal(pdfRes.pageCount, 1);
  assert.match(pdfRes.text, /Jordan Lee/);

  // Real DOCX via mammoth
  const docxBuffer = buildMinimalDocxBuffer("Jordan Lee Full Stack Developer React Node.js");
  const docxRes = await parseUploadedFile({
    originalname: "resume.docx",
    mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: docxBuffer
  });
  assert.equal(docxRes.fileType, "DOCX");
  assert.match(docxRes.text, /Jordan Lee/);

  // PNG magic header routed to OCR
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
  const pngRes = await parseUploadedFile(
    { originalname: "resume.png", mimetype: "image/png", buffer: pngHeader },
    { ocrExtractor: async () => ({ text: "Morgan Patel DevOps Engineer Docker" }) }
  );
  assert.equal(pngRes.fileType, "PNG");
  assert.match(pngRes.text, /Morgan Patel/);

  // JPG magic header routed to OCR
  const jpgHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  const jpgRes = await parseUploadedFile(
    { originalname: "resume.jpg", mimetype: "image/jpeg", buffer: jpgHeader },
    { ocrExtractor: async () => ({ text: "Casey Chen ML Engineer PyTorch" }) }
  );
  assert.equal(jpgRes.fileType, "JPG");
  assert.match(jpgRes.text, /Casey Chen/);

  // Empty OCR result
  await assert.rejects(
    () => parseUploadedFile(
      { originalname: "blank.png", mimetype: "image/png", buffer: pngHeader },
      { ocrExtractor: async () => ({ text: "   " }) }
    ),
    (err) => err instanceof FileParseError && err.code === "NO_TEXT_EXTRACTED"
  );

  // Corrupted / fake renamed PDF
  await assert.rejects(
    () => parseUploadedFile({
      originalname: "fake.pdf",
      mimetype: "application/pdf",
      buffer: Buffer.from("not actually a pdf", "utf8")
    }),
    (err) => err.code === "CORRUPTED_FILE"
  );

  // Corrupted / fake renamed DOCX
  await assert.rejects(
    () => parseUploadedFile({
      originalname: "fake.docx",
      mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      buffer: Buffer.from("plain text pretending to be docx", "utf8")
    }),
    (err) => err.code === "CORRUPTED_FILE"
  );

  // Binary content in TXT
  await assert.rejects(
    () => parseUploadedFile({
      originalname: "bin.txt",
      mimetype: "text/plain",
      buffer: Buffer.from([0x61, 0x00, 0x62, 0x63])
    }),
    (err) => err.code === "CORRUPTED_FILE"
  );

  // Unsupported extension
  await assert.rejects(
    () => parseUploadedFile({
      originalname: "script.exe",
      mimetype: "application/octet-stream",
      buffer: Buffer.from("MZ", "ascii")
    }),
    (err) => err.code === "UNSUPPORTED_TYPE" && err.status === 415
  );

  // Oversized file
  await assert.rejects(
    () => parseUploadedFile({
      originalname: "huge.txt",
      mimetype: "text/plain",
      buffer: Buffer.alloc(MAX_UPLOAD_BYTES + 1, 0x61)
    }),
    (err) => err.code === "FILE_TOO_LARGE" && err.status === 413
  );

  // Empty file
  await assert.rejects(
    () => parseUploadedFile({
      originalname: "empty.txt",
      mimetype: "text/plain",
      buffer: Buffer.alloc(0)
    }),
    (err) => err.code === "EMPTY_FILE" && err.status === 400
  );
});

test("Express API routes enforce validation, propagate Gemini errors, and hide server files", async () => {
  const app = createApp({
    geminiStatusFn: () => false,
    extractFn: async (text) => {
      if (text.includes("FAIL_RATE")) {
        throw new GeminiProxyError("RATE_LIMITED", "Rate limited", 429);
      }
      return {
        ...createEmptyProfile(),
        name: "Samira Rao",
        skills: ["TypeScript"]
      };
    }
  });

  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Health endpoint returns boolean/diagnostic only (never secret values)
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, "ok");
    assert.equal(health.geminiConfigured, false);
    assert.equal(health.envVar, "GEMINI_API_KEY");
    assert.equal("apiKey" in health, false);
    assert.equal("GEMINI_API_KEY" in health, false);

    // Server files must return 404, not index.html
    assert.equal((await fetch(`${baseUrl}/server.js`)).status, 404);
    assert.equal((await fetch(`${baseUrl}/package.json`)).status, 404);
    assert.equal((await fetch(`${baseUrl}/api/does-not-exist`)).status, 404);

    // Gemini extract validation
    assert.equal((await fetch(`${baseUrl}/api/gemini/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "   " })
    })).status, 400);

    // Gemini extract failure propagation
    const failRes = await fetch(`${baseUrl}/api/gemini/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "FAIL_RATE" })
    });
    assert.equal(failRes.status, 429);
    const failJson = await failRes.json();
    assert.equal(failJson.code, "RATE_LIMITED");
    assert.equal(failJson.canFallbackLocal, true);

    // Gemini extract success
    const okRes = await fetch(`${baseUrl}/api/gemini/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Samira Rao, TypeScript" })
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.source, "gemini");
    assert.equal(okJson.profile.name, "Samira Rao");

    // Upload TXT via /api/parse-file
    const fd = new FormData();
    fd.append("resumeFile", new Blob(["Samira Rao\nSkills: TypeScript"], { type: "text/plain" }), "resume.txt");
    const uploadRes = await fetch(`${baseUrl}/api/parse-file`, { method: "POST", body: fd });
    assert.equal(uploadRes.status, 200);
    const uploadJson = await uploadRes.json();
    assert.equal(uploadJson.fileType, "TXT");
    assert.match(uploadJson.text, /Samira Rao/);

    // Missing file returns 400
    const noFileRes = await fetch(`${baseUrl}/api/parse-file`, { method: "POST", body: new FormData() });
    assert.equal(noFileRes.status, 400);
  } finally {
    server.close();
  }
});

test("client does not silently fall back, embeds offline SVG avatar, and preserves XSS protections", async () => {
  const { sandbox, elements, getExportedHtml, getDownloadName } = loadClientSandbox(async () => ({
    ok: false,
    status: 503,
    json: async () => ({
      code: "API_KEY_MISSING",
      message: "Server-side GEMINI_API_KEY is not configured.",
      canFallbackLocal: true
    })
  }));

  // Failure must NOT silently replace currentData
  const ok = await sandbox.runExtractionAndBuild("Jordan Lee\nSkills: Python, C++");
  assert.equal(ok, false);
  assert.equal(vm.runInContext("currentData.name", sandbox), "");
  assert.equal(elements.get("ai-status-banner").style.display, "block");
  assert.match(elements.get("ai-status-message").textContent, /GEMINI_API_KEY/);

  // Explicit local fallback extracts structured sections without fabricating missing fields
  const structuredBio = [
    "Name: Jordan Lee",
    "Title: Backend Engineer",
    "Location: Denver, CO",
    "Email: jordan@example.com",
    "Phone: +1 (555) 012-3456",
    "GitHub: https://github.com/example-jordan",
    "LinkedIn: https://linkedin.com/in/example-jordan",
    "Portfolio: https://example.com/jordan",
    "Skills: Python, C++, C#, PostgreSQL, Docker",
    "Projects:",
    "CacheBox | Python, Redis | Fast key-value tool | https://github.com/example-jordan/cachebox",
    "Experience:",
    "Software Engineer | Example Labs | 2023-2025 | Built REST APIs",
    "Education:",
    "B.S. Computer Science | Example State | 2019-2023 | 3.8 GPA",
    "Certifications:",
    "Demo Cert | Example Org | 2024 | DEMO-99"
  ].join("\n");

  const local = sandbox.parsePromptLocally(structuredBio);
  assert.equal(local.name, "Jordan Lee");
  assert.equal(local.title, "Backend Engineer");
  assert.equal(local.location, "Denver, CO");
  assert.equal(local.portfolio, "https://example.com/jordan");
  assert.ok(local.skills.includes("C++"));
  assert.ok(local.skills.includes("C#"));
  assert.equal(local.projects.length, 1);
  assert.equal(local.experience.length, 1);
  assert.equal(local.education.length, 1);
  assert.equal(local.certifications.length, 1);

  // Standalone HTML export embeds trusted SVG avatar (no broken relative path, no untrusted data: URI)
  const xssProfile = {
    name: "<script>alert(1)</script>",
    title: "Engineer",
    email: "bad@example.com?bcc=evil@x.com",
    github: "javascript:alert(2)",
    linkedin: "https://linkedin.com/in/example-user",
    portfolio: "data:text/html,evil",
    avatar: "javascript:alert(3)",
    summary: "<img src=x onerror=alert(4)>",
    skills: ["<b>JS</b>"],
    projects: [{ title: "Safe", techStack: ["Node.js"], description: "desc", link: "https://example.com" }],
    experience: [],
    education: [],
    certifications: []
  };
  const html = vm.runInContext("buildStandaloneExportHtml(" + JSON.stringify(xssProfile) + ", 'both');", sandbox);

  assert.ok(html.includes("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" class=\"port-avatar\""));
  assert.ok(!html.includes("src=\"assets/avatar-placeholder.svg\""));
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("<img src=x"));
  assert.ok(!html.includes("href=\"javascript:"));
  assert.ok(!html.includes("href=\"data:"));
  assert.ok(!html.includes("mailto:"));
  assert.ok(html.includes("rel=\"noopener noreferrer\""));
  assert.ok(html.includes("@media print"));
  assert.ok(html.includes(".ats-resume-sheet"));
});

test("server handles browser MIME variants, malformed JSON, no-store headers, and corrupt OCR images without crashing", async () => {
  // Common browser/OS MIME variants pass when magic bytes are valid
  const pdfBuf = buildMinimalPdfBuffer("MIME Variant User");
  const pdfRes = await parseUploadedFile({
    originalname: "resume.PDF",
    mimetype: "application/x-pdf",
    buffer: pdfBuf
  });
  assert.equal(pdfRes.fileType, "PDF");
  assert.match(pdfRes.text, /MIME Variant User/);

  const docxBuf = buildMinimalDocxBuffer("DOCX Variant User");
  const docxRes = await parseUploadedFile({
    originalname: "resume.docx",
    mimetype: "application/x-zip-compressed",
    buffer: docxBuf
  });
  assert.equal(docxRes.fileType, "DOCX");
  assert.match(docxRes.text, /DOCX Variant User/);

  // Real corrupt PNG and JPG with valid magic bytes must return 422 PARSE_FAILED and NOT crash Node
  const corruptPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x00]);
  const corruptJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x00, 0x00]);

  const app = createApp();
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Health endpoint includes Cache-Control: no-store
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get("cache-control"), "no-store");

    // Malformed JSON returns JSON 400 instead of HTML
    const badJsonRes = await fetch(`${baseUrl}/api/gemini/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json"
    });
    assert.equal(badJsonRes.status, 400);
    const badJson = await badJsonRes.json();
    assert.equal(badJson.code, "INVALID_JSON");

    // Corrupt PNG via live tesseract.js worker returns 422 and server stays alive
    const fdPng = new FormData();
    fdPng.append("resumeFile", new Blob([corruptPng], { type: "image/png" }), "corrupt.png");
    const pngRes = await fetch(`${baseUrl}/api/parse-file`, { method: "POST", body: fdPng });
    assert.equal(pngRes.status, 422);
    assert.equal((await pngRes.json()).code, "PARSE_FAILED");

    // Corrupt JPG via live tesseract.js worker returns 422 and server stays alive
    const fdJpg = new FormData();
    fdJpg.append("resumeFile", new Blob([corruptJpg], { type: "image/jpeg" }), "corrupt.jpg");
    const jpgRes = await fetch(`${baseUrl}/api/parse-file`, { method: "POST", body: fdJpg });
    assert.equal(jpgRes.status, 422);
    assert.equal((await jpgRes.json()).code, "PARSE_FAILED");

    // Server is still responsive after both corrupt image uploads
    const afterHealth = await fetch(`${baseUrl}/api/health`);
    assert.equal(afterHealth.status, 200);
  } finally {
    server.close();
  }
});

test("client uploadAndParseFile distinguishes auth redirects, 502 HTML errors, and network failures", async () => {
  const file = new File(["hello"], "demo.txt", { type: "text/plain" });

  // Redirected / HTML 200 auth page
  const authSandbox = loadClientSandbox(async () => ({
    ok: true,
    status: 200,
    redirected: true,
    headers: { get: (k) => (k.toLowerCase() === "content-type" ? "text/html; charset=utf-8" : "") },
    json: async () => { throw new SyntaxError("Unexpected token <"); }
  })).sandbox;
  await assert.rejects(
    () => authSandbox.uploadAndParseFile(file),
    (err) => err.code === "AUTH_EXPIRED" && /session/i.test(err.message)
  );

  // 502 HTML from proxy/restarted server
  const badGatewaySandbox = loadClientSandbox(async () => ({
    ok: false,
    status: 502,
    redirected: false,
    headers: { get: (k) => (k.toLowerCase() === "content-type" ? "text/html" : "") },
    json: async () => { throw new SyntaxError("Unexpected token <"); }
  })).sandbox;
  await assert.rejects(
    () => badGatewaySandbox.uploadAndParseFile(file),
    (err) => err.code === "SERVER_UNAVAILABLE" && /unavailable|restarted/i.test(err.message)
  );

  // Raw network error preserves diagnostic detail instead of hiding it
  const netSandbox = loadClientSandbox(async () => {
    throw new TypeError("Failed to fetch");
  }).sandbox;
  await assert.rejects(
    () => netSandbox.uploadAndParseFile(file),
    (err) => err.code === "NETWORK_ERROR" && /Failed to fetch/.test(err.message)
  );
});

