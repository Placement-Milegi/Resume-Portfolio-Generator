/**
 * AI Resume & Portfolio Generator - Pure Vanilla JS Controller
 * Author: Sarthak Gaur (GLA University | GitHub: Placement-Milegi)
 */

let currentData = { ...SARTHAK_DEFAULT_DATA };
let activeInputMode = "default"; // "default" or "prompt"
let activeOutputMode = "resume"; // "resume" or "portfolio"
let activeTheme = "ats-clean";

document.addEventListener("DOMContentLoaded", () => {
  initFormWithDefaultData();
  renderOutput();
  setupEventListeners();
  loadSavedApiKey();
});

/**
 * 1. Initialize Form Fields with Sarthak's Data
 */
function initFormWithDefaultData() {
  const d = SARTHAK_DEFAULT_DATA;
  setValue("form-name", d.name);
  setValue("form-title", d.title);
  setValue("form-email", d.email);
  setValue("form-phone", d.phone);
  setValue("form-location", d.location);
  setValue("form-github", d.github);
  setValue("form-linkedin", d.linkedin);
  setValue("form-portfolio", d.portfolio);
  setValue("form-summary", d.summary);
  setValue("form-skills", d.skills.join(", "));
  
  // Format Projects as text
  const projText = d.projects.map(p => `${p.title} | ${p.techStack.join(", ")} | ${p.description} | ${p.link}`).join("\n");
  setValue("form-projects", projText);

  // Format Education
  const eduText = d.education.map(e => `${e.degree} | ${e.institution} | ${e.year} | ${e.grade}`).join("\n");
  setValue("form-education", eduText);

  // Format Certifications
  const certText = d.certifications.map(c => `${c.name} | ${c.issuer} | ${c.year} | ${c.credentialId}`).join("\n");
  setValue("form-certifications", certText);
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || "";
}

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

/**
 * 2. Setup Event Listeners
 */
function setupEventListeners() {
  // Input Mode Tabs
  document.getElementById("tab-default-mode")?.addEventListener("click", () => switchInputMode("default"));
  document.getElementById("tab-prompt-mode")?.addEventListener("click", () => switchInputMode("prompt"));

  // Output Type Buttons
  document.getElementById("btn-view-resume")?.addEventListener("click", () => switchOutputMode("resume"));
  document.getElementById("btn-view-portfolio")?.addEventListener("click", () => switchOutputMode("portfolio"));

  // Action Buttons
  document.getElementById("btn-generate-form")?.addEventListener("click", handleGenerateFromForm);
  document.getElementById("btn-generate-ai")?.addEventListener("click", handleGenerateFromAI);
  document.getElementById("btn-load-sample")?.addEventListener("click", () => {
    initFormWithDefaultData();
    handleGenerateFromForm();
  });

  // Export Buttons
  document.getElementById("btn-print-pdf")?.addEventListener("click", () => window.print());
  document.getElementById("btn-download-html")?.addEventListener("click", downloadHtmlFile);
  document.getElementById("btn-copy-json")?.addEventListener("click", copyJsonToClipboard);

  // Sample Prompt Buttons
  document.querySelectorAll(".sample-prompt-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const promptText = e.target.getAttribute("data-prompt") || e.target.textContent;
      const area = document.getElementById("ai-prompt-input");
      if (area) area.value = promptText.trim();
    });
  });

  // API Key Saving
  const keyInput = document.getElementById("gemini-api-key");
  if (keyInput) {
    keyInput.addEventListener("change", (e) => {
      localStorage.setItem("gemini_api_key", e.target.value.trim());
    });
  }
}

function loadSavedApiKey() {
  const savedKey = localStorage.getItem("gemini_api_key");
  if (savedKey) {
    setValue("gemini-api-key", savedKey);
  }
}

/**
 * 3. Switch Input & Output Modes
 */
function switchInputMode(mode) {
  activeInputMode = mode;
  const defaultTab = document.getElementById("tab-default-mode");
  const promptTab = document.getElementById("tab-prompt-mode");
  const defaultPanel = document.getElementById("panel-default-mode");
  const promptPanel = document.getElementById("panel-prompt-mode");

  if (mode === "default") {
    defaultTab?.classList.add("tab-active");
    defaultTab?.classList.remove("tab-inactive");
    promptTab?.classList.remove("tab-active");
    promptTab?.classList.add("tab-inactive");
    if (defaultPanel) defaultPanel.style.display = "block";
    if (promptPanel) promptPanel.style.display = "none";
  } else {
    promptTab?.classList.add("tab-active");
    promptTab?.classList.remove("tab-inactive");
    defaultTab?.classList.remove("tab-active");
    defaultTab?.classList.add("tab-inactive");
    if (defaultPanel) defaultPanel.style.display = "none";
    if (promptPanel) promptPanel.style.display = "block";
  }
}

function switchOutputMode(mode) {
  activeOutputMode = mode;
  const resumeBtn = document.getElementById("btn-view-resume");
  const portfolioBtn = document.getElementById("btn-view-portfolio");

  if (mode === "resume") {
    resumeBtn?.classList.add("btn-toggle-active");
    resumeBtn?.classList.remove("btn-toggle-inactive");
    portfolioBtn?.classList.remove("btn-toggle-active");
    portfolioBtn?.classList.add("btn-toggle-inactive");
  } else {
    portfolioBtn?.classList.add("btn-toggle-active");
    portfolioBtn?.classList.remove("btn-toggle-inactive");
    resumeBtn?.classList.remove("btn-toggle-active");
    resumeBtn?.classList.add("btn-toggle-inactive");
  }

  renderOutput();
}

/**
 * 4. Handle Generation Handlers
 */
function handleGenerateFromForm() {
  const rawSkills = getValue("form-skills").split(",").map(s => s.trim()).filter(Boolean);

  // Parse Projects
  const projLines = getValue("form-projects").split("\n").filter(Boolean);
  const projects = projLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      title: parts[0] || "Project",
      techStack: parts[1] ? parts[1].split(",").map(t => t.trim()) : ["Code"],
      description: parts[2] || "Project description.",
      link: parts[3] || "https://github.com/Placement-Milegi"
    };
  });

  // Parse Education
  const eduLines = getValue("form-education").split("\n").filter(Boolean);
  const education = eduLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      degree: parts[0] || "B.Tech Computer Science & Engineering",
      institution: parts[1] || "GLA University, Mathura",
      year: parts[2] || "2024–2028",
      grade: parts[3] || "Current"
    };
  });

  // Parse Certifications
  const certLines = getValue("form-certifications").split("\n").filter(Boolean);
  const certifications = certLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      name: parts[0] || "Certificate",
      issuer: parts[1] || "Issuing Body",
      year: parts[2] || "2026",
      credentialId: parts[3] || "Verified"
    };
  });

  currentData = {
    name: getValue("form-name") || "Sarthak Gaur",
    title: getValue("form-title") || "Computer Science Engineer",
    email: getValue("form-email") || "sarthak@example.com",
    phone: getValue("form-phone") || "+91 98765 43210",
    location: getValue("form-location") || "GLA University, Mathura",
    github: getValue("form-github") || "https://github.com/Placement-Milegi",
    linkedin: getValue("form-linkedin") || "https://www.linkedin.com/in/sarthak-gaur-801834380",
    portfolio: getValue("form-portfolio") || "https://placement-milegi.github.io/Portfolio-Template/",
    summary: getValue("form-summary") || SARTHAK_DEFAULT_DATA.summary,
    skills: rawSkills.length > 0 ? rawSkills : SARTHAK_DEFAULT_DATA.skills,
    projects: projects.length > 0 ? projects : SARTHAK_DEFAULT_DATA.projects,
    experience: SARTHAK_DEFAULT_DATA.experience,
    education: education.length > 0 ? education : SARTHAK_DEFAULT_DATA.education,
    certifications: certifications.length > 0 ? certifications : SARTHAK_DEFAULT_DATA.certifications
  };

  renderOutput();
  showToast("Generated resume & portfolio successfully!");
}

async function handleGenerateFromAI() {
  const prompt = getValue("ai-prompt-input");
  const apiKey = getValue("gemini-api-key");
  const btn = document.getElementById("btn-generate-ai");

  if (!prompt) {
    showToast("Please enter a description or prompt for Gemini AI.");
    return;
  }

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin me-1"></i> Generating with Gemini AI...`;
  }

  try {
    const generated = await generateWithGemini(prompt, apiKey);
    currentData = { ...SARTHAK_DEFAULT_DATA, ...generated };
    renderOutput();
    showToast("✨ AI generated your customized resume & portfolio!");
  } catch (err) {
    showToast("AI generation notice: Used smart local parser.");
    currentData = parsePromptLocally(prompt);
    renderOutput();
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i class="fas fa-wand-magic-sparkles me-1"></i> Generate with Gemini AI`;
    }
  }
}

/**
 * 5. Render Output (ATS Resume or Modern Web Portfolio)
 */
function renderOutput() {
  const container = document.getElementById("output-preview-container");
  if (!container) return;

  if (activeOutputMode === "resume") {
    container.innerHTML = generateATSResumeHtml(currentData, activeTheme);
  } else {
    container.innerHTML = generatePortfolioHtml(currentData, activeTheme);
  }
}

/**
 * Generate Clean ATS-Friendly Resume HTML
 */
function generateATSResumeHtml(d, theme) {
  return `
    <div class="ats-resume-sheet">
      <!-- Header -->
      <header class="resume-header text-center">
        <h1 class="resume-name">${escapeHtml(d.name)}</h1>
        <p class="resume-title">${escapeHtml(d.title)}</p>
        <div class="resume-contact-bar">
          ${d.location ? `<span><i class="fas fa-map-marker-alt me-1"></i>${escapeHtml(d.location)}</span>` : ""}
          ${d.email ? `<span><i class="fas fa-envelope me-1"></i>${escapeHtml(d.email)}</span>` : ""}
          ${d.phone ? `<span><i class="fas fa-phone me-1"></i>${escapeHtml(d.phone)}</span>` : ""}
        </div>
        <div class="resume-links-bar">
          ${d.github ? `<a href="${d.github}" target="_blank"><i class="fab fa-github me-1"></i>GitHub</a>` : ""}
          ${d.linkedin ? `<a href="${d.linkedin}" target="_blank"><i class="fab fa-linkedin me-1"></i>LinkedIn</a>` : ""}
          ${d.portfolio ? `<a href="${d.portfolio}" target="_blank"><i class="fas fa-globe me-1"></i>Portfolio</a>` : ""}
        </div>
      </header>

      <!-- Professional Summary -->
      <section class="resume-section">
        <h2 class="resume-section-heading">PROFESSIONAL SUMMARY</h2>
        <p class="resume-text">${escapeHtml(d.summary)}</p>
      </section>

      <!-- Technical Skills -->
      <section class="resume-section">
        <h2 class="resume-section-heading">TECHNICAL SKILLS</h2>
        <p class="resume-text">
          <strong>Core Technologies:</strong> ${d.skills.map(s => escapeHtml(s)).join(" • ")}
        </p>
      </section>

      <!-- Featured Projects -->
      <section class="resume-section">
        <h2 class="resume-section-heading">KEY TECHNICAL PROJECTS</h2>
        ${d.projects.map(p => `
          <div class="resume-item">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(p.title)}</span>
              <span class="resume-item-tech">[${p.techStack.map(t => escapeHtml(t)).join(", ")}]</span>
            </div>
            <p class="resume-item-desc">${escapeHtml(p.description)}</p>
            ${p.link ? `<a href="${p.link}" target="_blank" class="resume-link"><i class="fab fa-github me-1"></i>${escapeHtml(p.link)}</a>` : ""}
          </div>
        `).join("")}
      </section>

      <!-- Education -->
      <section class="resume-section">
        <h2 class="resume-section-heading">EDUCATION</h2>
        ${d.education.map(e => `
          <div class="resume-item">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(e.degree)}</span>
              <span class="resume-item-date">${escapeHtml(e.year)}</span>
            </div>
            <div class="resume-item-sub">${escapeHtml(e.institution)} · <span>${escapeHtml(e.grade)}</span></div>
          </div>
        `).join("")}
      </section>

      <!-- Certifications -->
      <section class="resume-section">
        <h2 class="resume-section-heading">CERTIFICATIONS & CREDENTIALS</h2>
        ${d.certifications.map(c => `
          <div class="resume-item mb-1">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(c.name)}</span>
              <span class="resume-item-date">${escapeHtml(c.year)}</span>
            </div>
            <div class="resume-item-sub">${escapeHtml(c.issuer)} ${c.credentialId ? `· ID/Score: ${escapeHtml(c.credentialId)}` : ""}</div>
          </div>
        `).join("")}
      </section>
    </div>
  `;
}

/**
 * Generate Modern Developer Web Portfolio Preview HTML
 */
function generatePortfolioHtml(d, theme) {
  return `
    <div class="portfolio-web-sheet">
      <!-- Hero Header -->
      <div class="port-hero d-flex flex-column flex-sm-row align-items-center gap-4 p-4 rounded-3 mb-4">
        <img src="assets/avatar.jpg" alt="${escapeHtml(d.name)}" class="port-avatar" onerror="this.src='https://api.dicebear.com/7.x/avataaars/svg?seed=Sarthak'">
        <div>
          <span class="badge bg-primary-subtle text-primary mb-1 font-monospace">Available for Opportunities</span>
          <h2 class="h3 fw-bold mb-1 text-white">${escapeHtml(d.name)}</h2>
          <p class="text-slate-300 mb-2">${escapeHtml(d.title)} · <span class="text-light">${escapeHtml(d.location)}</span></p>
          <div class="d-flex flex-wrap gap-2">
            ${d.github ? `<a href="${d.github}" target="_blank" class="btn btn-sm btn-dark border border-secondary text-white"><i class="fab fa-github me-1"></i>GitHub</a>` : ""}
            ${d.linkedin ? `<a href="${d.linkedin}" target="_blank" class="btn btn-sm btn-primary text-white"><i class="fab fa-linkedin-in me-1"></i>LinkedIn</a>` : ""}
            ${d.email ? `<a href="mailto:${d.email}" class="btn btn-sm btn-outline-light"><i class="fas fa-envelope me-1"></i>Email</a>` : ""}
          </div>
        </div>
      </div>

      <!-- About / Summary -->
      <div class="port-card p-4 rounded-3 mb-4">
        <h4 class="h6 fw-bold text-uppercase text-primary mb-2"><i class="fas fa-user-check me-2"></i>About Me</h4>
        <p class="mb-0 text-white" style="line-height: 1.6;">${escapeHtml(d.summary)}</p>
      </div>

      <!-- Skills Grid -->
      <div class="port-card p-4 rounded-3 mb-4">
        <h4 class="h6 fw-bold text-uppercase text-primary mb-3"><i class="fas fa-code me-2"></i>Technical Skills</h4>
        <div class="d-flex flex-wrap gap-2">
          ${d.skills.map(s => `<span class="badge bg-dark border border-secondary text-white px-3 py-2">${escapeHtml(s)}</span>`).join("")}
        </div>
      </div>

      <!-- Featured Repositories -->
      <div class="port-card p-4 rounded-3 mb-4">
        <h4 class="h6 fw-bold text-uppercase text-primary mb-3"><i class="fas fa-folder-open me-2"></i>Featured Repositories</h4>
        <div class="row g-3">
          ${d.projects.map(p => `
            <div class="col-12 col-md-6">
              <div class="p-3 rounded border border-secondary bg-dark h-100 d-flex flex-column">
                <div class="fw-bold text-white mb-1">${escapeHtml(p.title)}</div>
                <p class="small text-slate-300 flex-grow-1 mb-2">${escapeHtml(p.description)}</p>
                <div class="d-flex flex-wrap gap-1 mb-3">
                  ${p.techStack.map(t => `<span class="badge bg-secondary-subtle text-white" style="font-size: 10px;">${escapeHtml(t)}</span>`).join("")}
                </div>
                ${p.link ? `<a href="${p.link}" target="_blank" class="btn btn-sm btn-outline-primary py-1 mt-auto"><i class="fab fa-github me-1"></i>View Repo</a>` : ""}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- Verified Certifications -->
      <div class="port-card p-4 rounded-3">
        <h4 class="h6 fw-bold text-uppercase text-primary mb-3"><i class="fas fa-award me-2"></i>Verified Credentials</h4>
        <div class="row g-2">
          ${d.certifications.map(c => `
            <div class="col-12 col-sm-6">
              <div class="p-2.5 rounded border border-secondary bg-dark">
                <div class="fw-semibold text-white small">${escapeHtml(c.name)}</div>
                <div class="text-slate-300" style="font-size: 11px;">${escapeHtml(c.issuer)} · ${escapeHtml(c.year)}</div>
                ${c.credentialId ? `<div class="text-success font-monospace" style="font-size: 10px;">ID: ${escapeHtml(c.credentialId)}</div>` : ""}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

/**
 * 6. Export Functions
 */
function downloadHtmlFile() {
  const content = document.getElementById("output-preview-container")?.innerHTML || "";
  const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(currentData.name)} - ${activeOutputMode === "resume" ? "Resume" : "Portfolio"}</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Fira+Code:wght@400;600&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; padding: 2rem; background: #0f172a; color: #f8fafc; }
    .ats-resume-sheet { max-width: 800px; margin: 0 auto; background: #ffffff !important; color: #0f172a !important; padding: 2.5rem; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); }
    .resume-name { font-size: 1.75rem; font-weight: 900; text-transform: uppercase; margin-bottom: 0.25rem; color: #0f172a !important; }
    .resume-title { font-size: 1rem; color: #334155 !important; margin-bottom: 0.5rem; font-weight: 700; }
    .resume-contact-bar span { margin: 0 0.5rem; font-size: 0.85rem; color: #475569 !important; }
    .resume-links-bar a { margin: 0 0.5rem; font-size: 0.85rem; color: #2563eb !important; text-decoration: none; font-weight: 600; }
    .resume-section { margin-top: 1.25rem; }
    .resume-section-heading { font-size: 0.9rem; font-weight: 800; letter-spacing: 0.05em; border-bottom: 1.5px solid #0f172a !important; padding-bottom: 0.2rem; margin-bottom: 0.5rem; text-transform: uppercase; color: #0f172a !important; }
    .resume-item-title { font-weight: 800; color: #0f172a !important; }
    .resume-item-header { display: flex; justify-content: space-between; font-size: 0.9rem; }
    .resume-text, .resume-item-desc { font-size: 0.875rem; color: #1e293b !important; margin-bottom: 0.35rem; }
    @media print { body { padding: 0; background: #fff !important; color: #000 !important; } .ats-resume-sheet { box-shadow: none; padding: 0; } }
  </style>
</head>
<body>
  ${content}
</body>
</html>
  `;

  const blob = new Blob([fullHtml], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${currentData.name.replace(/\s+/g, "_")}_${activeOutputMode}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("Downloaded HTML file!");
}

function copyJsonToClipboard() {
  const jsonStr = JSON.stringify(currentData, null, 2);
  navigator.clipboard.writeText(jsonStr);
  showToast("📋 Copied JSON to clipboard!");
}

function showToast(msg) {
  const toast = document.getElementById("generator-toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.style.display = "block";
  setTimeout(() => { toast.style.display = "none"; }, 3000);
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
