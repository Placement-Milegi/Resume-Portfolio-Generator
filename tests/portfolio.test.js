import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function loadAppSandbox(options = {}) {
  const elements = new Map();
  let printCalls = 0;

  const makeEl = (id) => {
    if (!elements.has(id)) {
      const listeners = new Map();
      elements.set(id, {
        id,
        value: "",
        textContent: "",
        innerHTML: "",
        className: "",
        disabled: false,
        style: {},
        attributes: {},
        listeners,
        classList: {
          add() {},
          remove() {},
          toggle() {}
        },
        setAttribute(k, v) { this.attributes[k] = v; },
        getAttribute(k) { return this.attributes[k]; },
        removeAttribute(k) { delete this.attributes[k]; },
        addEventListener(type, fn) {
          if (!listeners.has(type)) listeners.set(type, []);
          listeners.get(type).push(fn);
        },
        dispatchEvent(evt) {
          const list = listeners.get(evt.type) || [];
          list.forEach(fn => fn(evt));
        },
        querySelector() { return null; },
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
    setInterval,
    clearInterval,
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: {},
    document: {
      addEventListener() {},
      getElementById: (id) => makeEl(id),
      querySelectorAll: () => [],
      createElement: () => ({ href: "", download: "", click() {} }),
      body: { appendChild() {}, removeChild() {} }
    },
    window: {
      addEventListener() {},
      removeEventListener() {},
      matchMedia: () => ({ matches: Boolean(options.prefersReducedMotion) }),
      print() { printCalls += 1; }
    }
  };

  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync("js/geminiService.js", "utf8"), sandbox);
  vm.runInContext(fs.readFileSync("js/app.js", "utf8"), sandbox);

  return {
    sandbox,
    elements,
    getPrintCalls: () => printCalls
  };
}

test("categorizeSkills groups strictly supplied skills into 5 domains plus Additional Skills with deduplication", () => {
  const { sandbox } = loadAppSandbox();

  assert.deepEqual(Array.from(sandbox.categorizeSkills([])), []);

  const skills = [
    "Python",
    "python",
    "TypeScript",
    "PyTorch",
    "TensorFlow",
    "React",
    "FastAPI",
    "Docker",
    "Git",
    "PostgreSQL",
    "AWS",
    "Systems Thinking"
  ];
  const groups = Array.from(sandbox.categorizeSkills(skills));
  const byName = new Map(groups.map(g => [g.name, Array.from(g.items)]));

  assert.ok(byName.get("Programming Languages").includes("Python"));
  assert.equal(byName.get("Programming Languages").filter(s => s.toLowerCase() === "python").length, 1);
  assert.ok(byName.get("Programming Languages").includes("TypeScript"));
  assert.ok(byName.get("AI / Machine Learning").includes("PyTorch"));
  assert.ok(byName.get("AI / Machine Learning").includes("TensorFlow"));
  assert.ok(byName.get("Frameworks & Libraries").includes("React"));
  assert.ok(byName.get("Frameworks & Libraries").includes("FastAPI"));
  assert.ok(byName.get("Developer Tools").includes("Docker"));
  assert.ok(byName.get("Developer Tools").includes("Git"));
  assert.ok(byName.get("Databases & Cloud").includes("PostgreSQL"));
  assert.ok(byName.get("Databases & Cloud").includes("AWS"));
  assert.deepEqual(byName.get("Additional Skills"), ["Systems Thinking"]);

  // Never invent technologies not in the input
  const allOut = groups.flatMap(g => Array.from(g.items));
  assert.equal(allOut.length, 11);
  assert.ok(!allOut.includes("Kubernetes"));
});

test("Populated sample profile renders redesigned portfolio with all sections, hero CTAs, and real role cycling metadata", () => {
  const { sandbox } = loadAppSandbox();
  const sample = sandbox.getSampleProfile();
  const html = sandbox.generatePortfolioHtml(sample);

  assert.ok(html.includes('class="portfolio-web-sheet fp-shell"'));
  assert.ok(html.includes('class="fp-topbar"'));
  assert.ok(html.includes('id="fp-hero"'));
  assert.ok(html.includes("View Projects"));
  assert.ok(html.includes("Download Resume"));
  assert.ok(html.includes('data-fp-preview-action="resume"'));
  assert.ok(html.includes('data-fp-roles="'));
  assert.ok(html.includes("Alex Rivera"));
  assert.ok(html.includes('id="fp-about"'));
  assert.ok(html.includes('id="fp-skills"'));
  assert.ok(html.includes('id="fp-projects"'));
  assert.ok(html.includes('id="fp-experience"'));
  assert.ok(html.includes('id="fp-education"'));
  assert.ok(html.includes('id="fp-certifications"'));
  assert.ok(html.includes('id="fp-contact"'));
  assert.ok(html.includes("fp-contact-card"));
  assert.ok(html.includes("fp-timeline"));
  assert.ok(html.includes('rel="noopener noreferrer"'));
  assert.ok(!html.includes("port-hero-name"));
});

test("Minimal profile hides all empty sections and empty navigation cleanly", () => {
  const { sandbox } = loadAppSandbox();
  const minimal = {
    name: "Jordan Lee",
    title: "Software Engineer",
    summary: "Builds distributed APIs and developer tooling."
  };
  const html = sandbox.generatePortfolioHtml(minimal);

  assert.ok(html.includes("Jordan Lee"));
  assert.ok(html.includes('id="fp-hero"'));
  assert.ok(html.includes('id="fp-about"'));
  assert.ok(!html.includes('id="fp-skills"'));
  assert.ok(!html.includes('id="fp-projects"'));
  assert.ok(!html.includes('id="fp-experience"'));
  assert.ok(!html.includes('id="fp-education"'));
  assert.ok(!html.includes('id="fp-certifications"'));
  assert.ok(!html.includes("fp-contact-card"));
  assert.ok(!html.includes("data-fp-roles="));
  assert.ok(!html.includes("View Projects"));
  assert.ok(html.includes("Download Resume"));
});

test("Optional project and certification fields survive standalone export, align past blank entries, and reject unsafe URLs", () => {
  const { sandbox } = loadAppSandbox();
  const profile = {
    name: "Maya Patel",
    title: "AI/ML Engineer",
    summary: "Focused on inference optimization and evaluation pipelines.",
    skills: ["Python", "PyTorch", "CUDA", "Docker"],
    projects: [
      { title: "", description: "", techStack: [], link: "" }, // blank entry should not shift next index
      {
        title: "EvalBench",
        description: "Reproducible LLM eval runner.",
        techStack: ["Python", "PyTorch"],
        link: "https://github.com/maya/evalbench",
        demoLink: "https://evalbench.example.com",
        image: "https://images.example.com/evalbench.png"
      },
      {
        title: "Unsafe Demo",
        description: "Tests protocol filtering.",
        techStack: ["TypeScript"],
        link: "javascript:alert(1)",
        demoLink: "data:text/html,<script>alert(1)</script>",
        githubLink: "javascript:void(0)",
        image: "javascript:alert(2)"
      },
      { title: "Proj Three", description: "Third", techStack: ["Go"] },
      { title: "Proj Four", description: "Fourth", techStack: ["Rust"] }
    ],
    certifications: [
      { name: "", issuer: "", year: "", credentialId: "" }, // blank entry
      {
        name: "Deep Learning Specialization",
        issuer: "Example Academy",
        year: "2024",
        credentialId: "DL-123",
        credentialUrl: "https://certs.example.com/dl-123"
      },
      {
        name: "Bad Link Cert",
        issuer: "Example",
        year: "2025",
        credentialUrl: "javascript:alert(3)"
      }
    ]
  };

  const previewHtml = sandbox.generatePortfolioHtml(profile);
  const exportHtml = sandbox.buildStandaloneExportHtml(profile, "portfolio");

  for (const html of [previewHtml, exportHtml]) {
    assert.ok(html.includes('href="https://github.com/maya/evalbench"'));
    assert.ok(html.includes('href="https://evalbench.example.com/"'));
    assert.ok(html.includes('src="https://images.example.com/evalbench.png"'));
    assert.ok(html.includes('href="https://certs.example.com/dl-123"'));
    assert.ok(html.includes("Source Code"));
    assert.ok(html.includes("Live Demo"));
    assert.ok(html.includes("Credential"));
    assert.ok(!html.includes("javascript:"));
    assert.ok(!html.includes("data:text/html"));
    assert.ok(!html.includes("<script>alert(1)</script>"));
  }

  // Unique SVG gradient IDs across 4+ projects
  const gradIds = Array.from(previewHtml.matchAll(/<linearGradient id="([^"]+)"/g)).map(m => m[1]);
  assert.ok(gradIds.length >= 3);
  assert.equal(new Set(gradIds).size, gradIds.length, "SVG linearGradient IDs must be unique");
});

test("Standalone HTML export modes preserve Download Resume actions, offline styles, reduced-motion, and XSS safety", () => {
  const { sandbox } = loadAppSandbox();
  const sample = sandbox.getSampleProfile();
  sample.summary += " <script>alert(1)</script>";

  const portExport = sandbox.buildStandaloneExportHtml(sample, "portfolio");
  const bothExport = sandbox.buildStandaloneExportHtml(sample, "both");
  const resumeExport = sandbox.buildStandaloneExportHtml(sample, "resume");

  assert.ok(portExport.includes('data-fp-action="print"'));
  assert.ok(bothExport.includes('href="#ats-resume-anchor"'));
  assert.ok(bothExport.includes('id="ats-resume-anchor"'));
  assert.ok(portExport.includes('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="port-avatar"'));
  assert.ok(portExport.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(portExport.includes("@media print"));
  assert.ok(portExport.includes('<script type="text/javascript">'));
  assert.ok(!portExport.includes("<script>"));
  assert.ok(portExport.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(portExport.includes("Plus+Jakarta+Sans"));
  assert.ok(!resumeExport.includes('class="portfolio-web-sheet fp-shell"'));
  assert.ok(resumeExport.includes('class="ats-resume-sheet'));

  // Independent ATS resume function output remains unchanged in structure
  const atsHtml = sandbox.generateATSResumeHtml(sample);
  assert.ok(atsHtml.includes("ats-resume-sheet"));
  assert.ok(!atsHtml.includes("fp-shell"));
  assert.ok(!atsHtml.includes("fp-topbar"));
});

test("Preview Download Resume button delegates click to handleSavePdf and css/style.css includes scoped portfolio styles", async () => {
  const { sandbox, elements, getPrintCalls } = loadAppSandbox();
  sandbox.setupEventListeners();

  const container = elements.get("output-preview-container");
  const fakeButton = { getAttribute: () => "resume" };
  container.dispatchEvent({
    type: "click",
    preventDefault() {},
    target: {
      closest(selector) {
        return selector === '[data-fp-preview-action="resume"]' ? fakeButton : null;
      }
    }
  });
  await new Promise(resolve => setTimeout(resolve, 220));
  assert.equal(getPrintCalls(), 1);

  const css = fs.readFileSync("css/style.css", "utf8");
  for (const selector of [
    ".portfolio-web-sheet.fp-shell",
    ".fp-topbar",
    ".fp-hero-grid",
    ".fp-skills-grid",
    ".fp-projects-grid",
    ".fp-timeline",
    ".fp-contact-card",
    ".fp-reveal"
  ]) {
    assert.ok(css.includes(selector), `css/style.css missing ${selector}`);
  }
});
