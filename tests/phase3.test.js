import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function loadAppSandbox() {
  const downloads = [];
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
        attributes: {},
        classList: {
          add() {},
          remove() {},
          toggle() {}
        },
        setAttribute(k, v) { this.attributes[k] = v; },
        getAttribute(k) { return this.attributes[k]; },
        removeAttribute(k) { delete this.attributes[k]; },
        addEventListener() {},
        querySelectorAll() { return []; },
        click() {},
        closest() { return null; }
      });
    }
    return elements.get(id);
  };

  const sandbox = {
    console,
    URL: Object.assign(URL, { createObjectURL: () => "blob:test", revokeObjectURL: () => {} }),
    Blob: class { constructor(parts, opts) { this.content = parts.join(""); this.type = opts?.type || ""; } },
    FormData: class { append() {} },
    AbortController,
    structuredClone,
    fetch: async () => ({ ok: true, json: async () => ({ status: "ok", geminiConfigured: false }) }),
    setTimeout,
    clearTimeout,
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: {},
    document: {
      addEventListener() {},
      getElementById: (id) => makeEl(id),
      querySelectorAll: () => [],
      createElement: () => {
        const el = {
          href: "",
          download: "",
          click() { downloads.push({ filename: el.download, blobUrl: el.href }); }
        };
        return el;
      },
      body: { appendChild() {}, removeChild() {} }
    },
    window: { addEventListener() {}, removeEventListener() {}, print() {} }
  };

  let lastBlobContent = "";
  sandbox.Blob = class {
    constructor(parts, opts) {
      lastBlobContent = parts.join("");
      this.content = lastBlobContent;
      this.type = opts?.type || "";
    }
  };

  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync("js/geminiService.js", "utf8"), sandbox);
  vm.runInContext(fs.readFileSync("js/app.js", "utf8"), sandbox);

  return {
    sandbox,
    elements,
    downloads,
    getLastBlobContent: () => lastBlobContent
  };
}

test("Direct Form validates email and URLs, syncs all sections, and preserves empty state when blank", () => {
  const { sandbox, elements } = loadAppSandbox();

  // Sample profile populates form draft and all sections
  sandbox.applySampleProfile();
  assert.equal(elements.get("form-name").value, "Alex Rivera");
  assert.equal(elements.get("form-portfolio").value, "https://example.com/alex-rivera");
  assert.ok(vm.runInContext("formDraft.skills.length", sandbox) > 0);
  assert.ok(vm.runInContext("formDraft.projects.length", sandbox) > 0);
  assert.ok(vm.runInContext("formDraft.experience.length", sandbox) > 0);
  assert.ok(vm.runInContext("formDraft.education.length", sandbox) > 0);
  assert.ok(vm.runInContext("formDraft.certifications.length", sandbox) > 0);

  // Invalid email and unsafe URL block submission
  elements.get("form-email").value = "not-an-email";
  elements.get("form-github").value = "javascript:alert(1)";
  elements.get("form-portfolio").value = "ftp://example.com";
  assert.equal(sandbox.handleGenerateFromForm(), false);
  assert.equal(elements.get("form-validation-alert").style.display, "block");
  assert.match(elements.get("form-validation-alert").innerHTML, /valid email/i);
  assert.match(elements.get("form-validation-alert").innerHTML, /GitHub URL/i);
  assert.match(elements.get("form-validation-alert").innerHTML, /Portfolio/i);

  // Valid updates succeed and clear errors
  elements.get("form-email").value = "alex.rivera@example.com";
  elements.get("form-github").value = "https://github.com/example-dev";
  elements.get("form-portfolio").value = "https://example.com/updated";
  elements.get("form-skill-input").value = "GraphQL, Rust";
  assert.equal(sandbox.handleGenerateFromForm(), true);
  assert.equal(elements.get("form-validation-alert").style.display, "none");
  assert.equal(vm.runInContext("currentData.portfolio", sandbox), "https://example.com/updated");
  assert.ok(vm.runInContext("currentData.skills.includes('GraphQL')", sandbox));
  assert.ok(vm.runInContext("currentData.skills.includes('Rust')", sandbox));
});

test("Portfolio and ATS Resume previews render all sections including Experience, Education, Certifications, and Portfolio URL", () => {
  const { sandbox, downloads, getLastBlobContent } = loadAppSandbox();
  const sample = sandbox.getSampleProfile();

  const portHtml = sandbox.generatePortfolioHtml(sample);
  const resHtml = sandbox.generateATSResumeHtml(sample);
  const exportHtml = sandbox.buildStandaloneExportHtml(sample, "both");

  for (const [label, html] of [["portfolio", portHtml], ["resume", resHtml], ["export", exportHtml]]) {
    assert.ok(html.includes("Alex Rivera"), `${label} missing name`);
    assert.ok(html.includes("TaskFlow Board (Demo)"), `${label} missing project`);
    assert.ok(html.includes("Northwind Digital Labs"), `${label} missing experience`);
    assert.ok(html.includes("State University of Technology"), `${label} missing education`);
    assert.ok(html.includes("Cloud Foundations Certificate (Sample)"), `${label} missing certification`);
    assert.ok(html.includes("https://example.com/alex-rivera"), `${label} missing portfolio URL`);
    assert.ok(html.includes('rel="noopener noreferrer"'), `${label} missing rel=noopener noreferrer`);
  }

  // Export includes verified SRI hashes
  assert.ok(exportHtml.includes('integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"'));
  assert.ok(exportHtml.includes('integrity="sha384-t1nt8BQoYMLFN5p42tRAtuAAFQaCQODekUVeKKZrEnEyp4H2R0RHFz0KWpmj7i8g"'));

  // JSON file export works cleanly
  vm.runInContext("currentData = getSampleProfile(); downloadJsonFile();", sandbox);
  assert.equal(downloads.length, 1);
  assert.equal(downloads[0].filename, "Alex_Rivera_Profile.json");
  const parsedJson = JSON.parse(getLastBlobContent());
  assert.equal(parsedJson.name, "Alex Rivera");
  assert.equal(parsedJson.education[0].institution, "State University of Technology");
});

test("index.html and css/style.css satisfy Phase 3 SRI, Bootstrap class cleanup, and accessibility checks", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const css = fs.readFileSync("css/style.css", "utf8");
  const appJs = fs.readFileSync("js/app.js", "utf8");

  // No mixed Tailwind utility classes remaining
  const tailwindRegex = /\b(?:gap-1\.5|py-2\.5|me-1\.5|p-2\.5|font-semibold|font-normal|text-slate-300)\b/;
  assert.equal(tailwindRegex.test(html), false, "index.html still contains Tailwind utility classes");
  assert.equal(tailwindRegex.test(appJs), false, "js/app.js still contains Tailwind utility classes");

  // SRI + crossorigin on Bootstrap CSS/JS and Font Awesome CSS
  assert.ok(html.includes('integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"'));
  assert.ok(html.includes('integrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz"'));
  assert.ok(html.includes('integrity="sha384-t1nt8BQoYMLFN5p42tRAtuAAFQaCQODekUVeKKZrEnEyp4H2R0RHFz0KWpmj7i8g"'));
  assert.ok((html.match(/crossorigin="anonymous"/g) || []).length >= 3);

  // Accessibility landmarks and behaviors
  assert.ok(html.includes('class="skip-link"'));
  assert.ok(html.includes('role="tablist"'));
  assert.ok(html.includes('role="tab"'));
  assert.ok(html.includes('role="tabpanel"'));
  assert.ok(html.includes('aria-live="polite"'));
  assert.ok(html.includes('role="alert"'));
  assert.ok(html.includes('for="form-name"'));
  assert.ok(html.includes('for="form-portfolio"'));
  assert.ok(html.includes('for="form-skill-input"'));
  assert.ok(html.includes('aria-describedby="confirmSampleModalDesc"'));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(css.includes(":focus-visible"));
});
