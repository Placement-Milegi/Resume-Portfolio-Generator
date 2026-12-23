/**
 * Folio STUDIO — Multi-Mode Input Engine & Export Controller
 * Group Project — Resume-Portfolio-Generator
 */

const MAX_CLIENT_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_UPLOAD_EXTENSIONS = [".pdf", ".docx", ".txt", ".png", ".jpg", ".jpeg"];

// Verified SRI hashes for external CDN resources used in standalone HTML export
const CDN_BOOTSTRAP_CSS_SRI = "sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH";
const CDN_FONTAWESOME_CSS_SRI = "sha384-t1nt8BQoYMLFN5p42tRAtuAAFQaCQODekUVeKKZrEnEyp4H2R0RHFz0KWpmj7i8g";

// Trusted built-in neutral avatar SVG used ONLY for standalone offline HTML exports
// (never derived from user input).
const EMBEDDED_DEFAULT_AVATAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="port-avatar" role="img" aria-label="Default profile avatar"><defs><linearGradient id="folioAvatarBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#059669"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#folioAvatarBg)"/><circle cx="60" cy="46" r="20" fill="#ecfdf5" opacity="0.92"/><path d="M24 102c4-20 19-30 36-30s32 10 36 30" fill="#ecfdf5" opacity="0.92"/></svg>`;

let currentData = createEmptyProfile();
let formDraft = {
  skills: [],
  projects: [],
  experience: [],
  education: [],
  certifications: []
};

let activeUploadTab = "file"; // "file", "text", or "form"
let activePreviewMode = "portfolio"; // "portfolio", "resume", or "both"
let activeView = "preview"; // "preview" or "json"
let confirmSampleModal = null;
let lastExtractionSourceText = "";
let serverMaxUploadBytes = MAX_CLIENT_UPLOAD_BYTES;
let previewRoleCycleTimer = null;

document.addEventListener("DOMContentLoaded", () => {
  initFormFields(currentData);
  renderOutput();
  setupEventListeners();
  setupDragAndDrop();
  refreshServerStatus();

  const modalEl = document.getElementById("confirm-sample-modal");
  if (modalEl && window.bootstrap && window.bootstrap.Modal) {
    confirmSampleModal = new window.bootstrap.Modal(modalEl);
    modalEl.addEventListener("hidden.bs.modal", () => {
      const trigger = document.getElementById("btn-load-sample");
      if (trigger && typeof trigger.focus === "function") trigger.focus();
    });
  }
});

async function refreshServerStatus() {
  const status = await fetchServerStatus();
  if (!status.ok) return;
  serverMaxUploadBytes = status.maxUploadBytes || MAX_CLIENT_UPLOAD_BYTES;
}

/**
 * Sync Direct Form inputs and dynamic entry lists with the given profile.
 */
function initFormFields(profile = currentData) {
  const d = normalizeProfileData(deepClone(profile));
  setValue("form-name", d.name);
  setValue("form-title", d.title);
  setValue("form-email", d.email);
  setValue("form-phone", d.phone);
  setValue("form-location", d.location);
  setValue("form-github", d.github);
  setValue("form-linkedin", d.linkedin);
  setValue("form-portfolio", d.portfolio);
  setValue("form-summary", d.summary);
  setValue("form-skill-input", "");

  formDraft = {
    skills: deepClone(d.skills),
    projects: deepClone(d.projects),
    experience: deepClone(d.experience),
    education: deepClone(d.education),
    certifications: deepClone(d.certifications)
  };

  renderSkillsChips();
  renderProjectEntries();
  renderExperienceEntries();
  renderEducationEntries();
  renderCertificationEntries();
  hideFormValidationError();
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = typeof val === "string" ? val : "";
}

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : "";
}

/**
 * Dynamic Form Entry Renderers & Synchronizers
 */
function renderSkillsChips() {
  const container = document.getElementById("form-skills-list");
  if (!container) return;

  if (!formDraft.skills.length) {
    container.innerHTML = `<div class="empty-section-hint w-100">No skills added yet.</div>`;
    return;
  }

  container.innerHTML = formDraft.skills
    .map((skill, idx) => `
      <span class="skill-chip">
        <span>${escapeHtml(skill)}</span>
        <button
          type="button"
          class="skill-chip-remove"
          data-remove-skill="${idx}"
          aria-label="Remove skill ${escapeHtml(skill)}"
        >
          <i class="fas fa-xmark" aria-hidden="true"></i>
        </button>
      </span>
    `)
    .join("");
}

function renderProjectEntries() {
  const container = document.getElementById("form-projects-list");
  if (!container) return;

  if (!formDraft.projects.length) {
    container.innerHTML = `<div class="empty-section-hint">No projects added yet. Click <strong>Add Project</strong> to begin.</div>`;
    return;
  }

  container.innerHTML = formDraft.projects
    .map((p, idx) => {
      const idPrefix = `proj-${idx}`;
      return `
        <div class="repeatable-entry-card" data-entry-type="project" data-entry-index="${idx}">
          <div class="entry-card-header">
            <span class="entry-card-label">Project ${idx + 1}</span>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" data-remove-entry="projects" data-index="${idx}" aria-label="Remove Project ${idx + 1}">
              <i class="fas fa-trash-can" aria-hidden="true"></i>
            </button>
          </div>
          <div class="row g-2">
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-title" class="form-label-custom">Title</label>
              <input id="${idPrefix}-title" data-field="title" type="text" class="form-control form-control-custom" value="${escapeHtml(p.title)}" placeholder="Project name">
            </div>
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-tech" class="form-label-custom">Tech Stack</label>
              <input id="${idPrefix}-tech" data-field="techStack" type="text" class="form-control form-control-custom" value="${escapeHtml((p.techStack || []).join(", "))}" placeholder="React, Node.js, SQL">
            </div>
            <div class="col-12">
              <label for="${idPrefix}-desc" class="form-label-custom">Description</label>
              <textarea id="${idPrefix}-desc" data-field="description" class="form-control form-control-custom" rows="2" placeholder="What you built and its impact">${escapeHtml(p.description)}</textarea>
            </div>
            <div class="col-12">
              <label for="${idPrefix}-link" class="form-label-custom">Project URL (Optional)</label>
              <input id="${idPrefix}-link" data-field="link" type="url" class="form-control form-control-custom" value="${escapeHtml(p.link)}" placeholder="https://github.com/example-dev/project">
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderExperienceEntries() {
  const container = document.getElementById("form-experience-list");
  if (!container) return;

  if (!formDraft.experience.length) {
    container.innerHTML = `<div class="empty-section-hint">No work experience added yet. Click <strong>Add Experience</strong> to begin.</div>`;
    return;
  }

  container.innerHTML = formDraft.experience
    .map((exp, idx) => {
      const idPrefix = `exp-${idx}`;
      return `
        <div class="repeatable-entry-card" data-entry-type="experience" data-entry-index="${idx}">
          <div class="entry-card-header">
            <span class="entry-card-label">Experience ${idx + 1}</span>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" data-remove-entry="experience" data-index="${idx}" aria-label="Remove Experience ${idx + 1}">
              <i class="fas fa-trash-can" aria-hidden="true"></i>
            </button>
          </div>
          <div class="row g-2">
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-role" class="form-label-custom">Role / Title</label>
              <input id="${idPrefix}-role" data-field="role" type="text" class="form-control form-control-custom" value="${escapeHtml(exp.role)}" placeholder="Software Engineer">
            </div>
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-company" class="form-label-custom">Company / Org</label>
              <input id="${idPrefix}-company" data-field="company" type="text" class="form-control form-control-custom" value="${escapeHtml(exp.company)}" placeholder="Company name">
            </div>
            <div class="col-12">
              <label for="${idPrefix}-duration" class="form-label-custom">Duration</label>
              <input id="${idPrefix}-duration" data-field="duration" type="text" class="form-control form-control-custom" value="${escapeHtml(exp.duration)}" placeholder="e.g. 2023 – Present">
            </div>
            <div class="col-12">
              <label for="${idPrefix}-desc" class="form-label-custom">Description</label>
              <textarea id="${idPrefix}-desc" data-field="description" class="form-control form-control-custom" rows="2" placeholder="Key achievements and responsibilities">${escapeHtml(exp.description)}</textarea>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderEducationEntries() {
  const container = document.getElementById("form-education-list");
  if (!container) return;

  if (!formDraft.education.length) {
    container.innerHTML = `<div class="empty-section-hint">No education added yet. Click <strong>Add Education</strong> to begin.</div>`;
    return;
  }

  container.innerHTML = formDraft.education
    .map((edu, idx) => {
      const idPrefix = `edu-${idx}`;
      return `
        <div class="repeatable-entry-card" data-entry-type="education" data-entry-index="${idx}">
          <div class="entry-card-header">
            <span class="entry-card-label">Education ${idx + 1}</span>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" data-remove-entry="education" data-index="${idx}" aria-label="Remove Education ${idx + 1}">
              <i class="fas fa-trash-can" aria-hidden="true"></i>
            </button>
          </div>
          <div class="row g-2">
            <div class="col-12">
              <label for="${idPrefix}-degree" class="form-label-custom">Degree / Program</label>
              <input id="${idPrefix}-degree" data-field="degree" type="text" class="form-control form-control-custom" value="${escapeHtml(edu.degree)}" placeholder="e.g. B.S. in Computer Science">
            </div>
            <div class="col-12">
              <label for="${idPrefix}-institution" class="form-label-custom">Institution</label>
              <input id="${idPrefix}-institution" data-field="institution" type="text" class="form-control form-control-custom" value="${escapeHtml(edu.institution)}" placeholder="University or school name">
            </div>
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-year" class="form-label-custom">Year / Duration</label>
              <input id="${idPrefix}-year" data-field="year" type="text" class="form-control form-control-custom" value="${escapeHtml(edu.year)}" placeholder="e.g. 2021 – 2025">
            </div>
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-grade" class="form-label-custom">Grade / GPA (Optional)</label>
              <input id="${idPrefix}-grade" data-field="grade" type="text" class="form-control form-control-custom" value="${escapeHtml(edu.grade)}" placeholder="e.g. 3.8 / 4.0 GPA">
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderCertificationEntries() {
  const container = document.getElementById("form-certifications-list");
  if (!container) return;

  if (!formDraft.certifications.length) {
    container.innerHTML = `<div class="empty-section-hint">No certifications added yet. Click <strong>Add Certification</strong> to begin.</div>`;
    return;
  }

  container.innerHTML = formDraft.certifications
    .map((cert, idx) => {
      const idPrefix = `cert-${idx}`;
      return `
        <div class="repeatable-entry-card" data-entry-type="certification" data-entry-index="${idx}">
          <div class="entry-card-header">
            <span class="entry-card-label">Certification ${idx + 1}</span>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2" data-remove-entry="certifications" data-index="${idx}" aria-label="Remove Certification ${idx + 1}">
              <i class="fas fa-trash-can" aria-hidden="true"></i>
            </button>
          </div>
          <div class="row g-2">
            <div class="col-12">
              <label for="${idPrefix}-name" class="form-label-custom">Certification Name</label>
              <input id="${idPrefix}-name" data-field="name" type="text" class="form-control form-control-custom" value="${escapeHtml(cert.name)}" placeholder="e.g. Cloud Foundations Certificate">
            </div>
            <div class="col-12 col-sm-6">
              <label for="${idPrefix}-issuer" class="form-label-custom">Issuer</label>
              <input id="${idPrefix}-issuer" data-field="issuer" type="text" class="form-control form-control-custom" value="${escapeHtml(cert.issuer)}" placeholder="Issuing organization">
            </div>
            <div class="col-6 col-sm-3">
              <label for="${idPrefix}-year" class="form-label-custom">Year</label>
              <input id="${idPrefix}-year" data-field="year" type="text" class="form-control form-control-custom" value="${escapeHtml(cert.year)}" placeholder="2025">
            </div>
            <div class="col-6 col-sm-3">
              <label for="${idPrefix}-cred" class="form-label-custom">Credential ID</label>
              <input id="${idPrefix}-cred" data-field="credentialId" type="text" class="form-control form-control-custom" value="${escapeHtml(cert.credentialId)}" placeholder="Optional">
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function readEntryListFromDom(containerId, mapFields) {
  const container = document.getElementById(containerId);
  if (!container || typeof container.querySelectorAll !== "function") return null;
  const cards = container.querySelectorAll(".repeatable-entry-card");
  return Array.from(cards).map(card => mapFields(card));
}

function getFieldValue(card, field) {
  const input = card.querySelector(`[data-field="${field}"]`);
  return input ? input.value.trim() : "";
}

function captureFormDraftFromDom() {
  const projects = readEntryListFromDom("form-projects-list", card => ({
    title: getFieldValue(card, "title"),
    techStack: getFieldValue(card, "techStack").split(",").map(t => t.trim()).filter(Boolean),
    description: getFieldValue(card, "description"),
    link: getFieldValue(card, "link")
  }));
  if (projects !== null) formDraft.projects = projects;

  const experience = readEntryListFromDom("form-experience-list", card => ({
    role: getFieldValue(card, "role"),
    company: getFieldValue(card, "company"),
    duration: getFieldValue(card, "duration"),
    description: getFieldValue(card, "description")
  }));
  if (experience !== null) formDraft.experience = experience;

  const education = readEntryListFromDom("form-education-list", card => ({
    degree: getFieldValue(card, "degree"),
    institution: getFieldValue(card, "institution"),
    year: getFieldValue(card, "year"),
    grade: getFieldValue(card, "grade")
  }));
  if (education !== null) formDraft.education = education;

  const certifications = readEntryListFromDom("form-certifications-list", card => ({
    name: getFieldValue(card, "name"),
    issuer: getFieldValue(card, "issuer"),
    year: getFieldValue(card, "year"),
    credentialId: getFieldValue(card, "credentialId")
  }));
  if (certifications !== null) formDraft.certifications = certifications;
}

function addSkillsFromInput() {
  const raw = getValue("form-skill-input");
  if (!raw) return;
  const items = raw.split(",").map(s => s.trim()).filter(Boolean);
  let added = 0;
  items.forEach(skill => {
    const exists = formDraft.skills.some(s => s.toLowerCase() === skill.toLowerCase());
    if (!exists) {
      formDraft.skills.push(skill);
      added++;
    }
  });
  setValue("form-skill-input", "");
  if (added > 0) renderSkillsChips();
}

function validateFormData(data) {
  const errors = [];

  if (data.email && !sanitizeEmail(data.email)) {
    errors.push("Please enter a valid email address (for example: name@example.com).");
  }

  const urlChecks = [
    ["GitHub URL", data.github],
    ["LinkedIn URL", data.linkedin],
    ["Portfolio / Website URL", data.portfolio]
  ];
  urlChecks.forEach(([label, val]) => {
    if (val && !sanitizeExternalUrl(val)) {
      errors.push(`${label} must start with http:// or https://.`);
    }
  });

  data.projects.forEach((p, idx) => {
    if (p.link && !sanitizeExternalUrl(p.link)) {
      errors.push(`Project ${idx + 1} URL must start with http:// or https://.`);
    }
  });

  return errors;
}

function showFormValidationError(errors) {
  const box = document.getElementById("form-validation-alert");
  if (!box) return;
  box.innerHTML = errors.map(e => `<div><i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i>${escapeHtml(e)}</div>`).join("");
  box.style.display = "block";
}

function hideFormValidationError() {
  const box = document.getElementById("form-validation-alert");
  if (box) {
    box.style.display = "none";
    box.innerHTML = "";
  }
}

/**
 * 1. Setup Event Listeners
 */
function setupEventListeners() {
  // Stepper Navigation Pills in Navbar
  bindClick("step-nav-1", () => {
    switchUploadTab("file");
    showJsonView(false);
    highlightPill(1);
  });
  bindClick("step-nav-2", () => {
    switchPreviewMode("portfolio");
    showJsonView(false);
    highlightPill(2);
    showToast("Viewing Live Web Portfolio");
  });
  bindClick("step-nav-3", () => {
    switchPreviewMode("resume");
    showJsonView(false);
    highlightPill(3);
    showToast("Viewing ATS Resume Sheet");
  });
  bindClick("step-nav-4", () => {
    showJsonView(true);
    highlightPill(4);
    showToast("Viewing Structured JSON Payload");
  });

  // Upload Sub-Tabs (File / AI Bio / Direct Form) + Keyboard Arrow Navigation
  const tabs = [
    { id: "tab-file-upload", type: "file" },
    { id: "tab-direct-text", type: "text" },
    { id: "tab-form-mode", type: "form" }
  ];
  tabs.forEach(({ id, type }, index) => {
    bindClick(id, () => switchUploadTab(type));
    const tabEl = document.getElementById(id);
    if (tabEl) {
      tabEl.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (index + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          const next = tabs[nextIdx];
          switchUploadTab(next.type);
          const nextEl = document.getElementById(next.id);
          if (nextEl && typeof nextEl.focus === "function") nextEl.focus();
        }
      });
    }
  });
  bindClick("btn-switch-to-text", () => switchUploadTab("text"));

  // Preview Mode Switchers
  bindClick("btn-view-portfolio", () => switchPreviewMode("portfolio"));
  bindClick("btn-view-resume", () => switchPreviewMode("resume"));
  bindClick("btn-view-both", () => switchPreviewMode("both"));

  // Process CTA, Explicit Local Fallback & Form Submit
  bindClick("btn-process-text", handleProcessText);
  bindClick("btn-use-local-fallback", handleUseLocalFallback);

  const profileForm = document.getElementById("direct-profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleGenerateFromForm();
    });
  }

  // Skills controls
  bindClick("btn-add-skill", addSkillsFromInput);
  const skillInput = document.getElementById("form-skill-input");
  if (skillInput) {
    skillInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        addSkillsFromInput();
      }
    });
  }

  // Dynamic Add Entry Buttons
  bindClick("btn-add-project", () => {
    captureFormDraftFromDom();
    formDraft.projects.push({ title: "", techStack: [], description: "", link: "" });
    renderProjectEntries();
  });
  bindClick("btn-add-experience", () => {
    captureFormDraftFromDom();
    formDraft.experience.push({ role: "", company: "", duration: "", description: "" });
    renderExperienceEntries();
  });
  bindClick("btn-add-education", () => {
    captureFormDraftFromDom();
    formDraft.education.push({ degree: "", institution: "", year: "", grade: "" });
    renderEducationEntries();
  });
  bindClick("btn-add-certification", () => {
    captureFormDraftFromDom();
    formDraft.certifications.push({ name: "", issuer: "", year: "", credentialId: "" });
    renderCertificationEntries();
  });

  // Event delegation for removing skill chips & repeatable cards
  const formPanel = document.getElementById("panel-form-mode");
  if (formPanel) {
    formPanel.addEventListener("click", (e) => {
      const removeSkillBtn = e.target.closest("[data-remove-skill]");
      if (removeSkillBtn) {
        const idx = Number(removeSkillBtn.getAttribute("data-remove-skill"));
        if (Number.isInteger(idx) && idx >= 0 && idx < formDraft.skills.length) {
          formDraft.skills.splice(idx, 1);
          renderSkillsChips();
        }
        return;
      }

      const removeEntryBtn = e.target.closest("[data-remove-entry]");
      if (removeEntryBtn) {
        const listKey = removeEntryBtn.getAttribute("data-remove-entry");
        const idx = Number(removeEntryBtn.getAttribute("data-index"));
        captureFormDraftFromDom();
        if (Array.isArray(formDraft[listKey]) && Number.isInteger(idx) && idx >= 0 && idx < formDraft[listKey].length) {
          formDraft[listKey].splice(idx, 1);
          if (listKey === "projects") renderProjectEntries();
          else if (listKey === "experience") renderExperienceEntries();
          else if (listKey === "education") renderEducationEntries();
          else if (listKey === "certifications") renderCertificationEntries();
        }
      }
    });
  }

  // Clear Prompt Button
  bindClick("btn-clear-prompt", () => {
    const area = document.getElementById("direct-text-input");
    if (area) {
      area.value = "";
      updateCharCounter();
      hideAiStatusBanner();
      showToast("Cleared prompt input");
    }
  });

  // Character Counter Event
  const promptArea = document.getElementById("direct-text-input");
  if (promptArea) {
    promptArea.addEventListener("input", updateCharCounter);
  }

  // Trigger File Input Dialog
  bindClick("btn-trigger-file", () => {
    const input = document.getElementById("file-input-field");
    if (input) input.click();
  });

  // File Input Selection
  const fileInput = document.getElementById("file-input-field");
  if (fileInput) {
    fileInput.addEventListener("change", handleFileSelected);
  }

  // Quick Sample Chips
  document.querySelectorAll(".sample-prompt-chip").forEach(chip => {
    chip.addEventListener("click", (e) => {
      const promptText = e.currentTarget.getAttribute("data-prompt") || e.currentTarget.textContent;
      const area = document.getElementById("direct-text-input");
      if (area) {
        area.value = promptText.trim();
        updateCharCounter();
        hideAiStatusBanner();
      }
      switchUploadTab("text");
    });
  });

  // Export & Header Buttons
  bindClick("btn-print-pdf", handleSavePdf);
  bindClick("btn-top-print", handleSavePdf);
  bindClick("btn-download-json", downloadJsonFile);

  // JSON Button Click Handler
  bindClick("btn-copy-json-tab", copyJsonToClipboard);

  // Load Sample Profile (explicit confirmation if workspace already has data)
  bindClick("btn-load-sample", () => {
    if (hasAnyWorkspaceData()) {
      if (confirmSampleModal) {
        confirmSampleModal.show();
      } else {
        showToast("Clear your fields first before replacing with the sample profile.");
      }
      return;
    }
    applySampleProfile();
  });

  bindClick("btn-confirm-load-sample", () => {
    applySampleProfile();
    if (confirmSampleModal) confirmSampleModal.hide();
  });

  // Delegated preview-mode actions inside generated portfolio canvas
  const previewContainer = document.getElementById("output-preview-container");
  if (previewContainer) {
    previewContainer.addEventListener("click", (e) => {
      const btn = e.target && typeof e.target.closest === "function"
        ? e.target.closest('[data-fp-preview-action="resume"]')
        : null;
      if (btn) {
        e.preventDefault();
        handleSavePdf();
      }
    });
  }
}

function hasAnyWorkspaceData() {
  captureFormDraftFromDom();
  if (hasProfileContent(currentData)) return true;
  if (getValue("direct-text-input").length > 0) return true;
  const formIds = [
    "form-name", "form-title", "form-email", "form-phone",
    "form-location", "form-github", "form-linkedin", "form-portfolio",
    "form-summary", "form-skill-input"
  ];
  if (formIds.some(id => getValue(id).length > 0)) return true;
  return (
    formDraft.skills.length > 0 ||
    formDraft.projects.length > 0 ||
    formDraft.experience.length > 0 ||
    formDraft.education.length > 0 ||
    formDraft.certifications.length > 0
  );
}

function applySampleProfile() {
  currentData = getSampleProfile();
  initFormFields(currentData);
  hideAiStatusBanner();
  showJsonView(false);
  renderOutput();
  highlightPill(2);
  showToast("Loaded fictional sample profile (Alex Rivera).");
}

function bindClick(id, handler) {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      handler(e);
    });
  }
}

function updateCharCounter() {
  const text = getValue("direct-text-input");
  const counter = document.getElementById("prompt-char-count");
  if (counter) {
    counter.textContent = `${text.length} chars`;
  }
}

/**
 * 2. Navigation & Sub-Tab Switchers
 */
function switchUploadTab(tabType) {
  activeUploadTab = tabType;
  const entries = [
    { type: "file", btn: "tab-file-upload", panel: "panel-file-upload" },
    { type: "text", btn: "tab-direct-text", panel: "panel-direct-text" },
    { type: "form", btn: "tab-form-mode", panel: "panel-form-mode" }
  ];

  entries.forEach(({ type, btn, panel }) => {
    const btnEl = document.getElementById(btn);
    const panelEl = document.getElementById(panel);
    const active = type === tabType;
    if (btnEl) {
      btnEl.classList.toggle("upload-tab-active", active);
      btnEl.setAttribute("aria-selected", active ? "true" : "false");
      btnEl.setAttribute("tabindex", active ? "0" : "-1");
    }
    if (panelEl) {
      panelEl.style.display = active ? "block" : "none";
    }
  });
}

function switchPreviewMode(mode) {
  activePreviewMode = mode;
  const portBtn = document.getElementById("btn-view-portfolio");
  const resBtn = document.getElementById("btn-view-resume");
  const bothBtn = document.getElementById("btn-view-both");

  [
    { el: portBtn, active: mode === "portfolio" },
    { el: resBtn, active: mode === "resume" },
    { el: bothBtn, active: mode === "both" }
  ].forEach(({ el, active }) => {
    if (!el) return;
    el.classList.remove("btn-success", "fw-bold", "btn-info", "text-dark");
    el.classList.add("btn-outline-light");
    el.setAttribute("aria-pressed", active ? "true" : "false");
  });

  if (mode === "portfolio") {
    portBtn?.classList.add("btn-success", "fw-bold");
    portBtn?.classList.remove("btn-outline-light");
    highlightPill(2);
  } else if (mode === "resume") {
    resBtn?.classList.add("btn-success", "fw-bold");
    resBtn?.classList.remove("btn-outline-light");
    highlightPill(3);
  } else {
    bothBtn?.classList.add("btn-info", "fw-bold", "text-dark");
    bothBtn?.classList.remove("btn-outline-light");
    highlightPill(3);
  }

  showJsonView(false);
  renderOutput();
}

function showJsonView(showJson) {
  activeView = showJson ? "json" : "preview";
  const previewContainer = document.getElementById("output-preview-container");
  const jsonContainer = document.getElementById("json-code-container");
  const jsonBtn = document.getElementById("btn-copy-json");

  if (jsonBtn) jsonBtn.setAttribute("aria-pressed", showJson ? "true" : "false");

  if (showJson) {
    if (previewContainer) previewContainer.style.display = "none";
    if (jsonContainer) jsonContainer.style.display = "block";
    updateJsonCodeView();
    highlightPill(4);
  } else {
    if (previewContainer) previewContainer.style.display = "flex";
    if (jsonContainer) jsonContainer.style.display = "none";
  }
}

function highlightPill(n) {
  [1, 2, 3, 4].forEach(step => {
    const pill = document.getElementById(`step-nav-${step}`);
    if (!pill) return;
    if (step === n) {
      pill.classList.add("step-pill-active");
      pill.setAttribute("aria-current", "step");
    } else {
      pill.classList.remove("step-pill-active");
      pill.removeAttribute("aria-current");
    }
  });
}

function handleSavePdf() {
  const previousMode = activePreviewMode;
  const restoreMode = () => {
    switchPreviewMode(previousMode);
    window.removeEventListener("afterprint", restoreMode);
  };
  window.addEventListener("afterprint", restoreMode);

  switchPreviewMode("both");
  setTimeout(() => {
    window.print();
  }, 150);
}

/**
 * 3. File Drag & Drop + Server-Side Document Parsing
 */
function setupDragAndDrop() {
  const dropzone = document.getElementById("dropzone-area");
  if (!dropzone) return;

  dropzone.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    const input = document.getElementById("file-input-field");
    if (input) input.click();
  });

  dropzone.addEventListener("keydown", (e) => {
    if (e.target !== dropzone) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const input = document.getElementById("file-input-field");
      if (input) input.click();
    }
  });

  ["dragenter", "dragover", "dragleave", "drop"].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, false);
  });

  ["dragenter", "dragover"].forEach(eventName => {
    dropzone.addEventListener(eventName, () => dropzone.classList.add("dropzone-dragover"), false);
  });

  ["dragleave", "drop"].forEach(eventName => {
    dropzone.addEventListener(eventName, () => dropzone.classList.remove("dropzone-dragover"), false);
  });

  dropzone.addEventListener("drop", (e) => {
    const dt = e.dataTransfer;
    if (dt && dt.files && dt.files.length > 0) {
      processUploadedFile(dt.files[0]);
    }
  }, false);
}

function handleFileSelected(e) {
  const files = e.target.files;
  if (files && files.length > 0) {
    processUploadedFile(files[0]);
  }
  e.target.value = "";
}

function getFileExtension(name) {
  const lower = String(name || "").toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  return dotIdx >= 0 ? lower.slice(dotIdx) : "";
}

function setFileStatus(variant, htmlContent) {
  const alertBox = document.getElementById("file-status-alert");
  if (!alertBox) return;
  alertBox.style.display = "block";
  const colorClass = variant === "error" ? "text-danger" : variant === "warning" ? "text-warning-emphasis" : "text-success-emphasis";
  alertBox.className = `mt-3 ${colorClass} fw-semibold small`;
  alertBox.innerHTML = htmlContent;
}

function showAiStatusBanner(message, canFallbackLocal = true) {
  const banner = document.getElementById("ai-status-banner");
  const msgEl = document.getElementById("ai-status-message");
  const fallbackBtn = document.getElementById("btn-use-local-fallback");
  if (!banner || !msgEl) return;

  msgEl.textContent = message;
  banner.style.display = "block";
  if (fallbackBtn) {
    fallbackBtn.style.display = canFallbackLocal ? "inline-flex" : "none";
  }
}

function hideAiStatusBanner() {
  const banner = document.getElementById("ai-status-banner");
  if (banner) banner.style.display = "none";
}

async function processUploadedFile(file) {
  const ext = getFileExtension(file.name);
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext)) {
    setFileStatus(
      "error",
      `<i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i> Unsupported file type (<strong>${escapeHtml(file.name)}</strong>). Upload PDF, DOCX, TXT, PNG, or JPG.`
    );
    showToast("Unsupported file format.");
    return;
  }

  if (file.size === 0) {
    setFileStatus(
      "error",
      `<i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i> <strong>${escapeHtml(file.name)}</strong> is empty.`
    );
    showToast("The selected file is empty.");
    return;
  }

  if (file.size > serverMaxUploadBytes) {
    const limitMb = Math.round(serverMaxUploadBytes / (1024 * 1024));
    setFileStatus(
      "error",
      `<i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i> <strong>${escapeHtml(file.name)}</strong> exceeds the ${limitMb} MB size limit.`
    );
    showToast(`File exceeds ${limitMb} MB limit.`);
    return;
  }

  setFileStatus(
    "success",
    `<i class="fas fa-spinner fa-spin me-1" aria-hidden="true"></i> Parsing <strong>${escapeHtml(file.name)}</strong> on local server${ext === ".png" || ext === ".jpg" || ext === ".jpeg" ? " (OCR may take a few seconds)" : ""}...`
  );

  try {
    const parsed = await uploadAndParseFile(file);
    lastExtractionSourceText = parsed.text;

    const area = document.getElementById("direct-text-input");
    if (area) {
      area.value = parsed.text;
      updateCharCounter();
    }

    const pageNote = parsed.pageCount ? ` (${parsed.pageCount} page${parsed.pageCount === 1 ? "" : "s"})` : "";
    const warningNote = parsed.warning ? ` — ${escapeHtml(parsed.warning)}` : "";
    setFileStatus(
      "success",
      `<i class="fas fa-circle-check me-1" aria-hidden="true"></i> Parsed ${escapeHtml(parsed.fileType)}: <strong>${escapeHtml(file.name)}</strong>${pageNote}, ${parsed.charCount.toLocaleString()} chars.${warningNote}`
    );

    const extracted = await runExtractionAndBuild(parsed.text);
    if (!extracted) {
      switchUploadTab("text");
    }
  } catch (err) {
    setFileStatus(
      "error",
      `<i class="fas fa-circle-exclamation me-1" aria-hidden="true"></i> ${escapeHtml(err.message || "Could not parse the uploaded file.")}`
    );
    showToast(err.message || "Could not parse uploaded file.");
  }
}

/**
 * 4. Process Direct Text, Explicit Local Fallback & Direct Form Handlers
 */
async function handleProcessText() {
  const textInput = getValue("direct-text-input");
  if (!textInput) {
    showToast("Please enter or paste your resume text.");
    return;
  }

  lastExtractionSourceText = textInput;
  const btn = document.getElementById("btn-process-text");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin" aria-hidden="true"></i><span>Extracting with Gemini...</span>`;
  }

  await runExtractionAndBuild(textInput);

  if (btn) {
    btn.disabled = false;
    btn.innerHTML = `<i class="fas fa-wand-magic-sparkles" aria-hidden="true"></i><span>Extract &amp; Build Modern Portfolio</span>`;
  }
}

function handleUseLocalFallback() {
  const sourceText = lastExtractionSourceText || getValue("direct-text-input");
  if (!sourceText) {
    showToast("No text available for local parsing.");
    return;
  }

  currentData = normalizeProfileData(parsePromptLocally(sourceText));
  initFormFields(currentData);
  hideAiStatusBanner();
  showJsonView(false);
  renderOutput();
  highlightPill(2);
  showToast("Extracted profile using the local parser.");
}

function handleGenerateFromForm() {
  // Include any typed-but-unsubmitted skill text
  addSkillsFromInput();
  captureFormDraftFromDom();

  const candidate = {
    name: getValue("form-name"),
    title: getValue("form-title"),
    email: getValue("form-email"),
    phone: getValue("form-phone"),
    location: getValue("form-location"),
    github: getValue("form-github"),
    linkedin: getValue("form-linkedin"),
    portfolio: getValue("form-portfolio"),
    avatar: currentData.avatar || "",
    summary: getValue("form-summary"),
    skills: deepClone(formDraft.skills),
    projects: deepClone(formDraft.projects),
    experience: deepClone(formDraft.experience),
    education: deepClone(formDraft.education),
    certifications: deepClone(formDraft.certifications)
  };

  const errors = validateFormData(candidate);
  if (errors.length > 0) {
    showFormValidationError(errors);
    showToast("Please fix the highlighted form errors.");
    return false;
  }

  hideFormValidationError();
  currentData = normalizeProfileData(candidate);
  formDraft = {
    skills: deepClone(currentData.skills),
    projects: deepClone(currentData.projects),
    experience: deepClone(currentData.experience),
    education: deepClone(currentData.education),
    certifications: deepClone(currentData.certifications)
  };

  hideAiStatusBanner();
  showJsonView(false);
  renderOutput();
  highlightPill(2);
  showToast("Updated portfolio and ATS resume from form inputs!");
  return true;
}

/**
 * Call the server-side Gemini proxy. Never silently falls back to local parsing.
 */
async function runExtractionAndBuild(textPrompt) {
  lastExtractionSourceText = textPrompt;
  hideAiStatusBanner();

  try {
    const generated = await extractWithGeminiProxy(textPrompt);
    currentData = deepClone(normalizeProfileData(generated));
    initFormFields(currentData);
    showJsonView(false);
    renderOutput();
    highlightPill(2);
    showToast("Extracted profile with Gemini AI.");
    return true;
  } catch (err) {
    const message = err.message || "Gemini AI extraction failed. You can retry or use the local parser instead.";
    showAiStatusBanner(message, err.canFallbackLocal !== false);
    showToast("Gemini extraction unavailable — see status notice.");
    return false;
  }
}

/**
 * 5. Security & Validation Helpers
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeExternalUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return escapeHtml(parsed.href);
  } catch {
    return "";
  }
}

function sanitizeEmail(rawEmail) {
  if (typeof rawEmail !== "string") return "";
  const trimmed = rawEmail.trim();
  if (!trimmed || /[\s"'<>?#\r\n]/.test(trimmed)) return "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "";
  return escapeHtml(trimmed);
}

function sanitizeImageSrc(rawSrc) {
  if (typeof rawSrc !== "string") return DEFAULT_AVATAR_PATH;
  const trimmed = rawSrc.trim();
  if (!trimmed) return DEFAULT_AVATAR_PATH;

  if (trimmed === DEFAULT_AVATAR_PATH) {
    return DEFAULT_AVATAR_PATH;
  }

  if (/^assets\/[a-zA-Z0-9][a-zA-Z0-9_-]*\.(?:svg|png|jpg|jpeg|webp)$/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }

  return sanitizeExternalUrl(trimmed) || DEFAULT_AVATAR_PATH;
}

function sanitizeFilename(name) {
  const base = (typeof name === "string" ? name.trim() : "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return base || "Portfolio";
}

/**
 * 6. Render Output HTML
 */
function renderOutput() {
  const container = document.getElementById("output-preview-container");
  if (!container) return;

  const safeProfile = normalizeProfileData(currentData);

  if (activePreviewMode === "portfolio") {
    container.innerHTML = generatePortfolioHtml(currentData);
  } else if (activePreviewMode === "resume") {
    container.innerHTML = generateATSResumeHtml(safeProfile);
  } else {
    container.innerHTML = `
      ${generatePortfolioHtml(currentData, { hasAtsResumeBelow: true })}
      <div id="ats-resume-anchor" class="ats-pdf-divider text-center my-4 small">
        <hr class="border-secondary mb-3">
        <span class="badge bg-secondary font-monospace"><i class="fas fa-file-pdf me-1" aria-hidden="true"></i>Page 2: ATS Clean Resume Sheet</span>
      </div>
      ${generateATSResumeHtml(safeProfile)}
    `;
  }

  initPreviewRoleCycle(container);
}

function initPreviewRoleCycle(container) {
  if (previewRoleCycleTimer !== null) {
    clearInterval(previewRoleCycleTimer);
    previewRoleCycleTimer = null;
  }
  if (!container || typeof container.querySelector !== "function") return;
  const prefersReduced = typeof window !== "undefined"
    && window.matchMedia
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const roleEl = container.querySelector("[data-fp-roles]");
  if (!roleEl) return;

  let roles = [];
  try {
    roles = JSON.parse(roleEl.getAttribute("data-fp-roles") || "[]");
  } catch {
    return;
  }
  if (!Array.isArray(roles) || roles.length < 2) return;

  let idx = 0;
  previewRoleCycleTimer = setInterval(() => {
    roleEl.classList.add("fp-role-switching");
    setTimeout(() => {
      idx = (idx + 1) % roles.length;
      roleEl.textContent = roles[idx];
      roleEl.classList.remove("fp-role-switching");
    }, 260);
  }, 3400);
}

function generateATSResumeHtml(rawData) {
  const d = normalizeProfileData(rawData);
  const safeGithub = sanitizeExternalUrl(d.github);
  const safeLinkedin = sanitizeExternalUrl(d.linkedin);
  const safePortfolio = sanitizeExternalUrl(d.portfolio);
  const isEmpty = !hasProfileContent(d);

  if (isEmpty) {
    return `
      <div class="ats-resume-sheet text-center py-5">
        <h2 class="resume-name">No Profile Data Yet</h2>
        <p class="resume-text">Upload a resume file, paste a bio in AI Bio Prompt, fill out Direct Form, or click <strong>Load Sample Profile</strong> to preview an ATS resume.</p>
      </div>
    `;
  }

  const projectsHtml = d.projects.length > 0
    ? d.projects.map(p => {
        const safeLink = sanitizeExternalUrl(p.link);
        const techText = p.techStack.map(t => escapeHtml(t)).join(", ");
        return `
          <div class="resume-item">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(p.title || "Untitled Project")}</span>
              ${techText ? `<span class="resume-item-tech">[${techText}]</span>` : ""}
            </div>
            ${p.description ? `<p class="resume-item-desc">${escapeHtml(p.description)}</p>` : ""}
            ${safeLink ? `<a href="${safeLink}" target="_blank" rel="noopener noreferrer" class="resume-link"><i class="fas fa-arrow-up-right-from-square me-1" aria-hidden="true"></i>${escapeHtml(p.link)}</a>` : ""}
          </div>
        `;
      }).join("")
    : `<p class="resume-text">No projects added yet.</p>`;

  const experienceHtml = d.experience.length > 0
    ? `
      <section class="resume-section">
        <h2 class="resume-section-heading">WORK EXPERIENCE</h2>
        ${d.experience.map(exp => `
          <div class="resume-item">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(exp.role || "Role")}</span>
              ${exp.duration ? `<span class="resume-item-date">${escapeHtml(exp.duration)}</span>` : ""}
            </div>
            ${exp.company ? `<div class="resume-item-sub">${escapeHtml(exp.company)}</div>` : ""}
            ${exp.description ? `<p class="resume-item-desc">${escapeHtml(exp.description)}</p>` : ""}
          </div>
        `).join("")}
      </section>
    `
    : "";

  const educationHtml = d.education.length > 0
    ? `
      <section class="resume-section">
        <h2 class="resume-section-heading">EDUCATION</h2>
        ${d.education.map(e => `
          <div class="resume-item">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(e.degree)}</span>
              ${e.year ? `<span class="resume-item-date">${escapeHtml(e.year)}</span>` : ""}
            </div>
            <div class="resume-item-sub">${escapeHtml(e.institution)}${e.grade ? ` · <span>${escapeHtml(e.grade)}</span>` : ""}</div>
          </div>
        `).join("")}
      </section>
    `
    : "";

  const certsHtml = d.certifications.length > 0
    ? `
      <section class="resume-section">
        <h2 class="resume-section-heading">CERTIFICATIONS &amp; CREDENTIALS</h2>
        ${d.certifications.map(c => `
          <div class="resume-item mb-1">
            <div class="resume-item-header">
              <span class="resume-item-title">${escapeHtml(c.name)}</span>
              ${c.year ? `<span class="resume-item-date">${escapeHtml(c.year)}</span>` : ""}
            </div>
            <div class="resume-item-sub">${escapeHtml(c.issuer)}${c.credentialId ? ` · ID: ${escapeHtml(c.credentialId)}` : ""}</div>
          </div>
        `).join("")}
      </section>
    `
    : "";

  return `
    <div class="ats-resume-sheet">
      <header class="resume-header text-center">
        <h1 class="resume-name">${escapeHtml(d.name || "Your Name")}</h1>
        ${d.title ? `<p class="resume-title">${escapeHtml(d.title)}</p>` : ""}
        <div class="resume-contact-bar">
          ${d.location ? `<span><i class="fas fa-map-marker-alt me-1" aria-hidden="true"></i>${escapeHtml(d.location)}</span>` : ""}
          ${d.email ? `<span><i class="fas fa-envelope me-1" aria-hidden="true"></i>${escapeHtml(d.email)}</span>` : ""}
          ${d.phone ? `<span><i class="fas fa-phone me-1" aria-hidden="true"></i>${escapeHtml(d.phone)}</span>` : ""}
        </div>
        <div class="resume-links-bar">
          ${safeGithub ? `<a href="${safeGithub}" target="_blank" rel="noopener noreferrer"><i class="fab fa-github me-1" aria-hidden="true"></i>${escapeHtml(d.github)}</a>` : ""}
          ${safeLinkedin ? `<a href="${safeLinkedin}" target="_blank" rel="noopener noreferrer"><i class="fab fa-linkedin me-1" aria-hidden="true"></i>${escapeHtml(d.linkedin)}</a>` : ""}
          ${safePortfolio ? `<a href="${safePortfolio}" target="_blank" rel="noopener noreferrer"><i class="fas fa-globe me-1" aria-hidden="true"></i>${escapeHtml(d.portfolio)}</a>` : ""}
        </div>
      </header>

      ${d.summary ? `
        <section class="resume-section">
          <h2 class="resume-section-heading">PROFESSIONAL SUMMARY</h2>
          <p class="resume-text">${escapeHtml(d.summary)}</p>
        </section>
      ` : ""}

      ${d.skills.length > 0 ? `
        <section class="resume-section">
          <h2 class="resume-section-heading">TECHNICAL SKILLS</h2>
          <p class="resume-text">
            <strong>Core Technologies:</strong> ${d.skills.map(s => escapeHtml(s)).join(" • ")}
          </p>
        </section>
      ` : ""}

      ${experienceHtml}

      <section class="resume-section">
        <h2 class="resume-section-heading">KEY TECHNICAL PROJECTS</h2>
        ${projectsHtml}
      </section>

      ${educationHtml}
      ${certsHtml}
    </div>
  `;
}

/**
 * 6A. Portfolio Skill Categorization & Visual Helpers
 */
const SKILL_CATEGORY_RULES = [
  {
    name: "Programming Languages",
    icon: "fa-terminal",
    patterns: [
      /\bpython\b/i, /\bjavascript\b/i, /\bes6\+?\b/i, /\btypescript\b/i,
      /\bjava\b/i, /(?:^|[\s,;/()\-])c\+\+(?=$|[\s,;/().\-])/i,
      /(?:^|[\s,;/()\-])c#(?=$|[\s,;/().\-])/i, /^c$/i, /\bgolang\b/i, /^go$/i,
      /\brust\b/i, /\bkotlin\b/i, /\bswift\b/i, /\bphp\b/i, /\bruby\b/i,
      /\bscala\b/i, /\bdart\b/i, /\bsql\b/i, /\bhtml5?\b/i, /\bcss3?\b/i,
      /\bbash\b/i, /\bshell\b/i, /\bmatlab\b/i, /^r$/i, /\bsolidity\b/i
    ]
  },
  {
    name: "AI / Machine Learning",
    icon: "fa-brain",
    patterns: [
      /\bmachine learning\b/i, /\bdeep learning\b/i, /\bartificial intelligence\b/i,
      /\bai\b/i, /\bml\b/i, /\bmlops\b/i, /\bpytorch\b/i, /\btensorflow\b/i,
      /\bkeras\b/i, /\bscikit[\s-]?learn\b/i, /\bxgboost\b/i, /\bpandas\b/i,
      /\bnumpy\b/i, /\bnlp\b/i, /\bcomputer vision\b/i, /\bopencv\b/i,
      /\bllm\b/i, /\blangchain\b/i, /\bhugging\s?face\b/i, /\btransformers\b/i,
      /\bdvc\b/i, /\bmlflow\b/i, /\bmatplotlib\b/i, /\bscipy\b/i, /\bgenai\b/i,
      /\bdata science\b/i, /\bneural network/i, /\brag\b/i, /\bonnx\b/i
    ]
  },
  {
    name: "Frameworks & Libraries",
    icon: "fa-layer-group",
    patterns: [
      /\breact\b/i, /\bnext\.?js\b/i, /\bvue(?:\.?js)?\b/i, /\bnuxt\b/i,
      /\bangular\b/i, /\bsvelte\b/i, /\bnode\.?js\b/i, /\bexpress(?:\.?js)?\b/i,
      /\bfastapi\b/i, /\bdjango\b/i, /\bflask\b/i, /\bspring\b/i, /\bdotnet\b/i,
      /\.net\b/i, /\btailwind/i, /\bbootstrap\b/i, /\bgraphql\b/i, /\brest\b/i,
      /\bredux\b/i, /\bprisma\b/i, /\bchart\.?js\b/i, /\bthree\.?js\b/i,
      /\bflutter\b/i, /\breact native\b/i, /\bsocket\.?io\b/i, /\bstreamlit\b/i,
      /\bpytest\b/i, /\bjest\b/i, /\bvite\b/i, /\bnest\.?js\b/i
    ]
  },
  {
    name: "Databases & Cloud",
    icon: "fa-database",
    patterns: [
      /\bpostgres/i, /\bmysql\b/i, /\bmongodb\b/i, /\bredis\b/i, /\bsqlite\b/i,
      /\bfirebase\b/i, /\bfirestore\b/i, /\bsupabase\b/i, /\bdynamodb\b/i,
      /\boracle\b/i, /\bcassandra\b/i, /\belasticsearch\b/i, /\baws\b/i,
      /\bamazon web services\b/i, /\bazure\b/i, /\bgcp\b/i, /\bgoogle cloud\b/i,
      /\bcloud run\b/i, /\bvercel\b/i, /\bnetlify\b/i, /\bheroku\b/i,
      /\bcloudflare\b/i, /\bsnowflake\b/i, /\bbigquery\b/i, /\bpinecone\b/i,
      /\bdatabase/i
    ]
  },
  {
    name: "Developer Tools",
    icon: "fa-wrench",
    patterns: [
      /\bgit\b/i, /\bgithub\b/i, /\bgitlab\b/i, /\bdocker\b/i,
      /\bkubernetes\b/i, /\bci\/cd\b/i, /\bjenkins\b/i, /\bterraform\b/i,
      /\blinux\b/i, /\bunix\b/i, /\bvs\s?code\b/i, /\bpostman\b/i,
      /\bfigma\b/i, /\bjira\b/i, /\bwebpack\b/i, /\bnpm\b/i, /\bnginx\b/i,
      /\bprometheus\b/i, /\bgrafana\b/i, /\bansible\b/i, /\bairflow\b/i,
      /\bjupyter\b/i, /\bcolab\b/i, /\bactions\b/i
    ]
  }
];

function categorizeSkills(skills) {
  const list = Array.isArray(skills) ? skills.filter(s => typeof s === "string" && s.trim()) : [];
  if (!list.length) return [];

  const buckets = SKILL_CATEGORY_RULES.map(rule => ({
    name: rule.name,
    icon: rule.icon,
    items: []
  }));
  const other = {
    name: "Additional Skills",
    icon: "fa-cube",
    items: []
  };

  const seen = new Set();
  list.forEach(rawSkill => {
    const skill = rawSkill.trim();
    const key = skill.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    const matchIdx = SKILL_CATEGORY_RULES.findIndex(rule =>
      rule.patterns.some(pattern => pattern.test(skill))
    );
    if (matchIdx >= 0) {
      buckets[matchIdx].items.push(skill);
    } else {
      other.items.push(skill);
    }
  });

  const nonEmpty = buckets.filter(b => b.items.length > 0);
  if (other.items.length > 0) nonEmpty.push(other);
  return nonEmpty;
}

function getInitials(name) {
  const clean = typeof name === "string" ? name.trim() : "";
  if (!clean) return "P";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getFirstSentence(text, maxLen = 175) {
  const clean = typeof text === "string" ? text.trim().replace(/\s+/g, " ") : "";
  if (!clean) return "";
  const match = clean.match(/^(.+?[.!?])(?:\s|$)/);
  const candidate = match ? match[1] : clean;
  if (candidate.length <= maxLen) return candidate;
  const sliced = candidate.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim() + "…";
}

function isGitHubUrl(rawUrl) {
  if (typeof rawUrl !== "string") return false;
  try {
    const u = new URL(rawUrl.trim());
    return /(?:^|\.)github\.com$/i.test(u.hostname);
  } catch {
    return false;
  }
}

function renderProjectVisualSvg(index) {
  const variant = index % 3;
  const gradId = `fpArtG${index}_${variant}`;
  if (variant === 0) {
    return `
      <svg class="fp-proj-art" viewBox="0 0 420 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#064e3b" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#09090b" stop-opacity="0.95"/>
          </linearGradient>
        </defs>
        <rect width="420" height="150" fill="url(#${gradId})"/>
        <path d="M0 112 Q105 56 210 92 T420 48" fill="none" stroke="#10b981" stroke-opacity="0.45" stroke-width="1.5"/>
        <path d="M0 128 Q120 76 240 108 T420 68" fill="none" stroke="#34d399" stroke-opacity="0.22" stroke-width="1"/>
        <circle cx="210" cy="92" r="4" fill="#34d399"/>
        <circle cx="328" cy="69" r="3" fill="#10b981" fill-opacity="0.7"/>
      </svg>
    `;
  }
  if (variant === 1) {
    return `
      <svg class="fp-proj-art" viewBox="0 0 420 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#065f46" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="#0b0b0f" stop-opacity="0.96"/>
          </linearGradient>
        </defs>
        <rect width="420" height="150" fill="url(#${gradId})"/>
        <rect x="256" y="34" width="124" height="72" rx="8" fill="none" stroke="#34d399" stroke-opacity="0.32" stroke-width="1.25"/>
        <rect x="278" y="52" width="84" height="58" rx="8" fill="none" stroke="#10b981" stroke-opacity="0.22" stroke-width="1"/>
        <line x1="36" y1="108" x2="216" y2="108" stroke="#27272a" stroke-width="1"/>
        <line x1="36" y1="108" x2="146" y2="108" stroke="#10b981" stroke-width="2"/>
      </svg>
    `;
  }
  return `
    <svg class="fp-proj-art" viewBox="0 0 420 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#09090b" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="#064e3b" stop-opacity="0.42"/>
        </linearGradient>
      </defs>
      <rect width="420" height="150" fill="url(#${gradId})"/>
      <circle cx="332" cy="75" r="52" fill="none" stroke="#10b981" stroke-opacity="0.22" stroke-width="1"/>
      <circle cx="332" cy="75" r="32" fill="none" stroke="#34d399" stroke-opacity="0.35" stroke-width="1.25"/>
      <circle cx="332" cy="75" r="6" fill="#34d399" fill-opacity="0.7"/>
      <line x1="36" y1="98" x2="200" y2="98" stroke="#34d399" stroke-opacity="0.25" stroke-width="1"/>
    </svg>
  `;
}

function generatePortfolioHtml(rawData, renderOptions = {}) {
  const d = normalizeProfileData(rawData);
  const safeAvatar = sanitizeImageSrc(d.avatar);
  const safeGithub = sanitizeExternalUrl(d.github);
  const safeLinkedin = sanitizeExternalUrl(d.linkedin);
  const safePortfolio = sanitizeExternalUrl(d.portfolio);
  const safeEmail = sanitizeEmail(d.email);
  const isEmpty = !hasProfileContent(d);
  const isStandalone = Boolean(renderOptions.standalone);
  const hasAtsResumeBelow = Boolean(renderOptions.hasAtsResumeBelow);

  const avatarMarkup = renderOptions.embedDefaultAvatar && safeAvatar === DEFAULT_AVATAR_PATH
    ? EMBEDDED_DEFAULT_AVATAR_SVG
    : `<img src="${safeAvatar}" alt="${escapeHtml(d.name || "Profile avatar")}" class="port-avatar" referrerpolicy="no-referrer">`;

  if (isEmpty) {
    return `
      <div class="portfolio-web-sheet fp-shell">
        <div class="fp-empty-state">
          <div class="fp-avatar-frame fp-avatar-frame-sm">${avatarMarkup}</div>
          <h2 class="fp-empty-title">Your Portfolio Preview</h2>
          <p class="fp-empty-desc">Upload a resume file, paste your bio in <strong>AI Bio Prompt</strong>, fill out <strong>Direct Form</strong>, or click <strong>Load Sample Profile</strong> to preview your generated developer website.</p>
        </div>
      </div>
    `;
  }

  const skillGroups = categorizeSkills(d.skills);
  const hasAbout = Boolean(d.summary || d.education.length > 0 || skillGroups.length > 0 || d.location);
  const hasSkills = skillGroups.length > 0;
  const hasProjects = d.projects.length > 0;
  const hasExperience = d.experience.length > 0;
  const hasEducation = d.education.length > 0;
  const hasCerts = d.certifications.length > 0;
  const hasContactLinks = Boolean(safeEmail || safeGithub || safeLinkedin || safePortfolio);

  // Real profile roles only for subtle role cycling (never fabricate titles)
  const realRoles = [];
  if (d.title) realRoles.push(d.title);
  d.experience.forEach(exp => {
    if (exp.role && !realRoles.some(r => r.toLowerCase() === exp.role.toLowerCase())) {
      realRoles.push(exp.role);
    }
  });
  const rolesAttr = realRoles.length > 1 ? ` data-fp-roles="${escapeHtml(JSON.stringify(realRoles.slice(0, 3)))}"` : "";

  const heroIntro = getFirstSentence(d.summary, 180);

  // Concise 3-zone top navigation (only links for populated sections)
  const navLinks = [];
  if (hasAbout) navLinks.push({ href: "#fp-about", label: "About" });
  if (hasSkills) navLinks.push({ href: "#fp-skills", label: "Skills" });
  if (hasProjects) navLinks.push({ href: "#fp-projects", label: "Projects" });
  if (hasExperience) navLinks.push({ href: "#fp-experience", label: "Experience" });
  if (hasEducation) navLinks.push({ href: "#fp-education", label: "Education" });
  const visibleNavLinks = navLinks.slice(0, 5);

  const brandLabel = escapeHtml(d.name || getInitials(d.name) || "Portfolio");
  const primaryNavActionHref = hasContactLinks ? "#fp-contact" : (hasProjects ? "#fp-projects" : "#fp-hero");
  const primaryNavActionLabel = hasContactLinks ? "Contact" : (hasProjects ? "Projects" : "Overview");

  const topbarHtml = `
    <header class="fp-topbar${isStandalone ? " fp-topbar-sticky" : ""}">
      <a href="#fp-hero" class="fp-brand">${brandLabel}</a>
      ${visibleNavLinks.length > 0 ? `
        <nav class="fp-nav" aria-label="Portfolio sections">
          ${visibleNavLinks.map(item => `<a href="${item.href}" class="fp-nav-link">${item.label}</a>`).join("")}
        </nav>
      ` : ""}
      <a href="${primaryNavActionHref}" class="fp-nav-cta">${primaryNavActionLabel}</a>
    </header>
  `;

  // Hero CTAs (never dead clicks: Download Resume prints or scrolls to ATS sheet)
  const primaryHeroCta = hasProjects
    ? `<a href="#fp-projects" class="fp-btn fp-btn-primary"><span>View Projects</span><i class="fas fa-arrow-down" aria-hidden="true"></i></a>`
    : (safeEmail ? `<a href="mailto:${safeEmail}" class="fp-btn fp-btn-primary"><i class="fas fa-envelope" aria-hidden="true"></i><span>Get in Touch</span></a>` : "");

  const resumeCta = hasAtsResumeBelow
    ? `<a href="#ats-resume-anchor" class="fp-btn fp-btn-secondary"><i class="fas fa-file-arrow-down" aria-hidden="true"></i><span>Download Resume</span></a>`
    : (isStandalone
        ? `<button type="button" class="fp-btn fp-btn-secondary" data-fp-action="print"><i class="fas fa-file-arrow-down" aria-hidden="true"></i><span>Download Resume</span></button>`
        : `<button type="button" class="fp-btn fp-btn-secondary" data-fp-preview-action="resume"><i class="fas fa-file-lines" aria-hidden="true"></i><span>Download Resume</span></button>`);

  const heroSocials = [
    safeGithub ? `<a href="${safeGithub}" target="_blank" rel="noopener noreferrer" class="fp-social-link"><i class="fab fa-github" aria-hidden="true"></i><span>GitHub</span></a>` : "",
    safeLinkedin ? `<a href="${safeLinkedin}" target="_blank" rel="noopener noreferrer" class="fp-social-link"><i class="fab fa-linkedin-in" aria-hidden="true"></i><span>LinkedIn</span></a>` : "",
    safePortfolio ? `<a href="${safePortfolio}" target="_blank" rel="noopener noreferrer" class="fp-social-link"><i class="fas fa-globe" aria-hidden="true"></i><span>Website</span></a>` : ""
  ].filter(Boolean).join("");

  const heroHtml = `
    <section id="fp-hero" class="fp-hero fp-reveal">
      <div class="fp-hero-grid">
        <div class="fp-hero-copy">
          ${d.location ? `<div class="fp-meta-line"><i class="fas fa-location-dot" aria-hidden="true"></i><span>${escapeHtml(d.location)}</span></div>` : ""}
          <h1 class="fp-hero-name">${escapeHtml(d.name || "Your Name")}</h1>
          ${d.title ? `<p class="fp-hero-role"><span class="fp-role-text"${rolesAttr}>${escapeHtml(d.title)}</span></p>` : ""}
          ${heroIntro ? `<p class="fp-hero-intro">${escapeHtml(heroIntro)}</p>` : ""}
          <div class="fp-hero-actions">
            ${primaryHeroCta}
            ${resumeCta}
          </div>
          ${heroSocials ? `<div class="fp-hero-socials">${heroSocials}</div>` : ""}
        </div>
        <div class="fp-hero-visual">
          <div class="fp-avatar-frame">
            ${avatarMarkup}
          </div>
        </div>
      </div>
    </section>
  `;

  // About Section (strictly profile-derived facts)
  const aboutHighlights = [];
  if (skillGroups.length > 0) {
    aboutHighlights.push({
      label: "Technical Focus",
      value: skillGroups.slice(0, 3).map(g => g.name).join(" · ")
    });
  }
  if (d.education.length > 0) {
    const topEdu = d.education[0];
    aboutHighlights.push({
      label: "Education",
      value: [topEdu.degree, topEdu.institution].filter(Boolean).join(" — ")
    });
  }
  if (d.experience.length > 0) {
    const topExp = d.experience[0];
    aboutHighlights.push({
      label: "Recent Role",
      value: [topExp.role, topExp.company].filter(Boolean).join(" · ")
    });
  }
  if (d.location) {
    aboutHighlights.push({
      label: "Location",
      value: d.location
    });
  }

  const aboutHtml = hasAbout ? `
    <section id="fp-about" class="fp-section fp-reveal">
      <div class="fp-section-head">
        <span class="fp-section-index">01</span>
        <h2 class="fp-section-title">About</h2>
      </div>
      <div class="fp-about-grid">
        ${d.summary ? `<p class="fp-about-summary">${escapeHtml(d.summary)}</p>` : ""}
        ${aboutHighlights.length > 0 ? `
          <dl class="fp-fact-list">
            ${aboutHighlights.map(item => `
              <div class="fp-fact-row">
                <dt class="fp-fact-label">${escapeHtml(item.label)}</dt>
                <dd class="fp-fact-value">${escapeHtml(item.value)}</dd>
              </div>
            `).join("")}
          </dl>
        ` : ""}
      </div>
    </section>
  ` : "";

  // Skills Section (categorized strictly from profile skills)
  const skillsHtml = hasSkills ? `
    <section id="fp-skills" class="fp-section fp-reveal">
      <div class="fp-section-head">
        <span class="fp-section-index">${hasAbout ? "02" : "01"}</span>
        <h2 class="fp-section-title">Technical Skills</h2>
      </div>
      <div class="fp-skills-grid">
        ${skillGroups.map(group => `
          <article class="fp-glass-card fp-skill-card">
            <h3 class="fp-card-title">
              <i class="fas ${group.icon}" aria-hidden="true"></i>
              <span>${escapeHtml(group.name)}</span>
            </h3>
            <ul class="fp-skill-list">
              ${group.items.map(skill => `<li class="fp-skill-item">${escapeHtml(skill)}</li>`).join("")}
            </ul>
          </article>
        `).join("")}
      </div>
    </section>
  ` : "";

  // Projects Section (responsive cards with deterministic offline artwork & optional image/demo links)
  let sectionCounter = 1 + (hasAbout ? 1 : 0) + (hasSkills ? 1 : 0);
  // Align optional extended project fields using the same non-empty filter as normalizeProfileData
  const filteredRawProjects = Array.isArray(rawData?.projects)
    ? rawData.projects
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .filter(p => {
          const t = typeof p.title === "string" ? p.title.trim() : "";
          const desc = typeof p.description === "string" ? p.description.trim() : "";
          const link = typeof p.link === "string" ? p.link.trim() : "";
          const hasTech = Array.isArray(p.techStack) && p.techStack.some(s => typeof s === "string" && s.trim().length > 0);
          return Boolean(t || desc || hasTech || link);
        })
    : [];

  const projectsHtml = hasProjects ? `
    <section id="fp-projects" class="fp-section fp-reveal">
      <div class="fp-section-head">
        <span class="fp-section-index">${String(sectionCounter++).padStart(2, "0")}</span>
        <h2 class="fp-section-title">Selected Projects</h2>
      </div>
      <div class="fp-projects-grid">
        ${d.projects.map((p, idx) => {
          const rawProject = filteredRawProjects[idx] || null;
          const safeLink = sanitizeExternalUrl(p.link);
          const safeDemo = rawProject && typeof rawProject.demoLink === "string"
            ? sanitizeExternalUrl(rawProject.demoLink)
            : "";
          const safeGithubRepo = rawProject && typeof rawProject.githubLink === "string"
            ? sanitizeExternalUrl(rawProject.githubLink)
            : "";
          const safeProjImage = rawProject && typeof rawProject.image === "string"
            ? sanitizeExternalUrl(rawProject.image)
            : "";
          const primaryIsGithub = isGitHubUrl(p.link);
          const repoLink = safeGithubRepo || (primaryIsGithub ? safeLink : "");
          const liveLink = safeDemo || (!primaryIsGithub ? safeLink : "");
          const isFeatured = d.projects.length >= 3 && idx === 0;
          const techLine = p.techStack.map(t => escapeHtml(t)).join(" · ");

          return `
            <article class="fp-glass-card fp-project-card${isFeatured ? " fp-project-featured" : ""}">
              <div class="fp-project-media">
                ${safeProjImage
                  ? `<img src="${safeProjImage}" alt="${escapeHtml(p.title || "Project preview")}" class="fp-proj-img" referrerpolicy="no-referrer" loading="lazy">`
                  : renderProjectVisualSvg(idx, p.title)}
              </div>
              <div class="fp-project-body">
                <div class="fp-project-meta">
                  <span class="fp-mono-index">${String(idx + 1).padStart(2, "0")}</span>
                  ${techLine ? `<span class="fp-project-tech">${techLine}</span>` : ""}
                </div>
                <h3 class="fp-project-title">${escapeHtml(p.title || "Untitled Project")}</h3>
                ${p.description ? `<p class="fp-project-desc">${escapeHtml(p.description)}</p>` : ""}
                ${(repoLink || liveLink) ? `
                  <div class="fp-project-links">
                    ${repoLink ? `<a href="${repoLink}" target="_blank" rel="noopener noreferrer" class="fp-text-link"><i class="fab fa-github" aria-hidden="true"></i><span>Source Code</span></a>` : ""}
                    ${liveLink ? `<a href="${liveLink}" target="_blank" rel="noopener noreferrer" class="fp-text-link fp-text-link-accent"><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i><span>${safeDemo || !primaryIsGithub ? "Live Demo" : "View Project"}</span></a>` : ""}
                  </div>
                ` : ""}
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  ` : "";

  // Work Experience Timeline
  const experienceHtml = hasExperience ? `
    <section id="fp-experience" class="fp-section fp-reveal">
      <div class="fp-section-head">
        <span class="fp-section-index">${String(sectionCounter++).padStart(2, "0")}</span>
        <h2 class="fp-section-title">Experience</h2>
      </div>
      <div class="fp-timeline">
        ${d.experience.map(exp => `
          <article class="fp-timeline-item">
            <span class="fp-timeline-marker" aria-hidden="true"></span>
            <div class="fp-timeline-content">
              <div class="fp-entry-head">
                <h3 class="fp-entry-title">${escapeHtml(exp.role || "Role")}</h3>
                ${exp.duration ? `<span class="fp-entry-date">${escapeHtml(exp.duration)}</span>` : ""}
              </div>
              ${exp.company ? `<div class="fp-entry-sub">${escapeHtml(exp.company)}</div>` : ""}
              ${exp.description ? `<p class="fp-entry-desc">${escapeHtml(exp.description)}</p>` : ""}
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  ` : "";

  // Education Section
  const educationHtml = hasEducation ? `
    <section id="fp-education" class="fp-section fp-reveal">
      <div class="fp-section-head">
        <span class="fp-section-index">${String(sectionCounter++).padStart(2, "0")}</span>
        <h2 class="fp-section-title">Education</h2>
      </div>
      <div class="fp-cards-grid">
        ${d.education.map(edu => `
          <article class="fp-glass-card fp-detail-card">
            <div class="fp-entry-head">
              <h3 class="fp-entry-title">${escapeHtml(edu.degree || "Program")}</h3>
              ${edu.year ? `<span class="fp-entry-date">${escapeHtml(edu.year)}</span>` : ""}
            </div>
            ${edu.institution ? `<div class="fp-entry-sub">${escapeHtml(edu.institution)}</div>` : ""}
            ${edu.grade ? `<div class="fp-entry-meta">${escapeHtml(edu.grade)}</div>` : ""}
          </article>
        `).join("")}
      </div>
    </section>
  ` : "";

  // Certifications Section
  // Align optional extended certification fields using the same non-empty filter as normalizeProfileData
  const filteredRawCerts = Array.isArray(rawData?.certifications)
    ? rawData.certifications
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .filter(c => {
          const name = typeof c.name === "string" ? c.name.trim() : "";
          const issuer = typeof c.issuer === "string" ? c.issuer.trim() : "";
          const year = typeof c.year === "string" ? c.year.trim() : "";
          const credId = typeof c.credentialId === "string" ? c.credentialId.trim() : "";
          return Boolean(name || issuer || year || credId);
        })
    : [];

  const certsHtml = hasCerts ? `
    <section id="fp-certifications" class="fp-section fp-reveal">
      <div class="fp-section-head">
        <span class="fp-section-index">${String(sectionCounter++).padStart(2, "0")}</span>
        <h2 class="fp-section-title">Certifications</h2>
      </div>
      <div class="fp-cards-grid">
        ${d.certifications.map((c, idx) => {
          const rawCert = filteredRawCerts[idx] || null;
          const safeCredUrl = rawCert && typeof rawCert.credentialUrl === "string"
            ? sanitizeExternalUrl(rawCert.credentialUrl)
            : "";
          return `
            <article class="fp-glass-card fp-detail-card">
              <div class="fp-entry-head">
                <h3 class="fp-entry-title">${escapeHtml(c.name || "Certification")}</h3>
                ${c.year ? `<span class="fp-entry-date">${escapeHtml(c.year)}</span>` : ""}
              </div>
              ${c.issuer ? `<div class="fp-entry-sub">${escapeHtml(c.issuer)}</div>` : ""}
              ${(c.credentialId || safeCredUrl) ? `
                <div class="fp-cert-footer">
                  ${c.credentialId ? `<span class="fp-mono-meta">ID: ${escapeHtml(c.credentialId)}</span>` : ""}
                  ${safeCredUrl ? `<a href="${safeCredUrl}" target="_blank" rel="noopener noreferrer" class="fp-text-link fp-text-link-accent"><i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i><span>Credential</span></a>` : ""}
                </div>
              ` : ""}
            </article>
          `;
        }).join("")}
      </div>
    </section>
  ` : "";

  // Contact / Footer Section (only real supplied links/email)
  const contactLinks = [
    safeGithub ? `<a href="${safeGithub}" target="_blank" rel="noopener noreferrer" class="fp-footer-link"><i class="fab fa-github" aria-hidden="true"></i><span>GitHub</span></a>` : "",
    safeLinkedin ? `<a href="${safeLinkedin}" target="_blank" rel="noopener noreferrer" class="fp-footer-link"><i class="fab fa-linkedin-in" aria-hidden="true"></i><span>LinkedIn</span></a>` : "",
    safePortfolio ? `<a href="${safePortfolio}" target="_blank" rel="noopener noreferrer" class="fp-footer-link"><i class="fas fa-globe" aria-hidden="true"></i><span>Portfolio</span></a>` : ""
  ].filter(Boolean).join("");

  const contactHtml = `
    <footer id="fp-contact" class="fp-footer fp-reveal">
      ${hasContactLinks ? `
        <div class="fp-contact-card">
          <div class="fp-contact-copy">
            <h2 class="fp-contact-title">Let's Connect</h2>
            ${d.location ? `<p class="fp-contact-sub">${escapeHtml(d.location)}</p>` : ""}
          </div>
          <div class="fp-contact-actions">
            ${safeEmail ? `<a href="mailto:${safeEmail}" class="fp-btn fp-btn-primary"><i class="fas fa-envelope" aria-hidden="true"></i><span>${safeEmail}</span></a>` : ""}
            ${contactLinks ? `<div class="fp-footer-links">${contactLinks}</div>` : ""}
          </div>
        </div>
      ` : ""}
      <div class="fp-footer-bottom">
        <span>&copy; ${new Date().getFullYear()} ${escapeHtml(d.name || "Developer Portfolio")}</span>
      </div>
    </footer>
  `;

  return `
    <div class="portfolio-web-sheet fp-shell">
      ${topbarHtml}
      <div class="fp-content">
        ${heroHtml}
        ${aboutHtml}
        ${skillsHtml}
        ${projectsHtml}
        ${experienceHtml}
        ${educationHtml}
        ${certsHtml}
        ${contactHtml}
      </div>
    </div>
  `;
}

function updateJsonCodeView() {
  const codeEl = document.getElementById("json-code-view");
  if (codeEl) {
    codeEl.textContent = JSON.stringify(normalizeProfileData(currentData), null, 2);
  }
}

/**
 * 7. Export Helpers
 */
function getStandalonePortfolioCss() {
  return `
    :root {
      --fp-bg: #09090b;
      --fp-surface: rgba(24, 24, 27, 0.78);
      --fp-surface-hover: rgba(30, 30, 36, 0.9);
      --fp-border: rgba(255, 255, 255, 0.08);
      --fp-border-strong: rgba(52, 211, 153, 0.35);
      --fp-text: #fafafa;
      --fp-text-secondary: #d4d4d8;
      --fp-text-muted: #a1a1aa;
      --fp-accent: #10b981;
      --fp-accent-bright: #34d399;
      --fp-accent-ink: #052e1c;
      --fp-font-display: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      --fp-font-body: 'Manrope', system-ui, -apple-system, sans-serif;
      --fp-font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    html { scroll-behavior: smooth; }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background-color: var(--fp-bg);
      color: var(--fp-text);
      font-family: var(--fp-font-body);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .fp-export-wrap { padding: 0 16px 32px; }
    .portfolio-web-sheet.fp-shell {
      max-width: 1120px;
      margin: 0 auto 3rem auto;
      background-color: var(--fp-bg);
      background-image: radial-gradient(circle at 12% 0%, rgba(16, 185, 129, 0.12), transparent 36%), radial-gradient(circle at 88% 12%, rgba(52, 211, 153, 0.07), transparent 32%);
      border: 1px solid var(--fp-border);
      border-radius: 18px;
      overflow: hidden;
      color: var(--fp-text);
      font-family: var(--fp-font-body);
      text-align: left;
    }
    .fp-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding: 16px 28px;
      border-bottom: 1px solid var(--fp-border);
      background: rgba(9, 9, 11, 0.84);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .fp-topbar-sticky { position: sticky; top: 0; z-index: 50; }
    .fp-brand {
      font-family: var(--fp-font-display);
      font-size: 1rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--fp-text);
      text-decoration: none;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .fp-nav { display: flex; align-items: center; gap: 22px; overflow-x: auto; }
    .fp-nav-link {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--fp-text-muted);
      text-decoration: none;
      white-space: nowrap;
      flex-shrink: 0;
      padding: 4px 0;
      position: relative;
      transition: color 180ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .fp-nav-link::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1px;
      background: var(--fp-accent-bright);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .fp-nav-link:hover, .fp-nav-link:focus-visible { color: var(--fp-text); }
    .fp-nav-link:hover::after, .fp-nav-link:focus-visible::after { transform: scaleX(1); }
    .fp-nav-cta {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--fp-text);
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid var(--fp-border);
      background: rgba(255, 255, 255, 0.04);
      white-space: nowrap;
      flex-shrink: 0;
      transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease;
    }
    .fp-nav-cta:hover { border-color: var(--fp-border-strong); color: var(--fp-accent-bright); background: rgba(16, 185, 129, 0.08); }
    .fp-content { padding: 48px 40px 32px; display: flex; flex-direction: column; gap: 64px; }
    .fp-hero-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) auto; gap: 40px; align-items: center; }
    .fp-meta-line { display: inline-flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--fp-accent-bright); margin-bottom: 14px; letter-spacing: 0.01em; }
    .fp-hero-name {
      font-family: var(--fp-font-display);
      font-size: clamp(2.15rem, 4.4vw, 3.6rem);
      font-weight: 700;
      line-height: 1.08;
      letter-spacing: -0.03em;
      color: var(--fp-text);
      margin: 0 0 14px;
      text-wrap: balance;
    }
    .fp-hero-role { font-family: var(--fp-font-display); font-size: clamp(1.05rem, 1.8vw, 1.35rem); font-weight: 500; color: var(--fp-accent-bright); margin: 0 0 18px; min-height: 1.6em; }
    .fp-role-text { display: inline-block; transition: opacity 260ms ease, transform 260ms ease; }
    .fp-role-switching { opacity: 0; transform: translateY(6px); }
    .fp-hero-intro { font-size: 1rem; color: var(--fp-text-secondary); max-width: 60ch; margin: 0 0 26px; line-height: 1.65; }
    .fp-hero-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 22px; }
    .fp-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 22px;
      border-radius: 10px;
      font-family: var(--fp-font-body);
      font-size: 0.875rem;
      font-weight: 600;
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
      border: 1px solid transparent;
      transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1), background-color 180ms ease, border-color 180ms ease, color 180ms ease;
    }
    .fp-btn-primary { background-color: var(--fp-accent); color: var(--fp-accent-ink); }
    .fp-btn-primary:hover { background-color: var(--fp-accent-bright); color: var(--fp-accent-ink); transform: translateY(-1px); }
    .fp-btn-secondary { background-color: rgba(255, 255, 255, 0.04); color: var(--fp-text); border-color: var(--fp-border); }
    .fp-btn-secondary:hover { border-color: var(--fp-border-strong); color: var(--fp-accent-bright); background-color: rgba(16, 185, 129, 0.08); transform: translateY(-1px); }
    .fp-hero-socials { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
    .fp-social-link { display: inline-flex; align-items: center; gap: 7px; font-size: 0.875rem; color: var(--fp-text-muted); text-decoration: none; transition: color 180ms ease; }
    .fp-social-link:hover { color: var(--fp-accent-bright); }
    .fp-avatar-frame {
      width: 168px;
      height: 168px;
      padding: 5px;
      border-radius: 50%;
      background: linear-gradient(145deg, rgba(16, 185, 129, 0.35), rgba(255, 255, 255, 0.06));
      border: 1px solid var(--fp-border);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .fp-avatar-frame-sm { width: 96px; height: 96px; border-radius: 50%; margin: 0 auto 20px; }
    .port-avatar { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; border: none; box-shadow: none; display: block; }
    .fp-section { padding-top: 40px; border-top: 1px solid var(--fp-border); }
    .fp-section-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 24px; }
    .fp-section-index { font-family: var(--fp-font-mono); font-size: 0.78rem; color: var(--fp-accent-bright); font-variant-numeric: tabular-nums; }
    .fp-section-title { font-family: var(--fp-font-display); font-size: clamp(1.35rem, 2.2vw, 1.75rem); font-weight: 700; letter-spacing: -0.02em; color: var(--fp-text); margin: 0; }
    .fp-about-grid { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.85fr); gap: 36px; align-items: start; }
    .fp-about-summary { font-size: 1rem; line-height: 1.75; color: var(--fp-text-secondary); margin: 0; max-width: 65ch; }
    .fp-fact-list { margin: 0; padding: 0; display: flex; flex-direction: column; }
    .fp-fact-row { padding: 12px 0; border-bottom: 1px solid var(--fp-border); display: flex; flex-direction: column; gap: 3px; }
    .fp-fact-row:first-child { padding-top: 0; }
    .fp-fact-row:last-child { border-bottom: none; padding-bottom: 0; }
    .fp-fact-label { font-size: 0.76rem; color: var(--fp-text-muted); font-weight: 500; letter-spacing: 0.02em; }
    .fp-fact-value { margin: 0; font-size: 0.92rem; color: var(--fp-text); font-weight: 500; }
    .fp-glass-card {
      background: var(--fp-surface);
      border: 1px solid var(--fp-border);
      border-radius: 14px;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease, background-color 200ms ease;
    }
    .fp-glass-card:hover { border-color: var(--fp-border-strong); background: var(--fp-surface-hover); transform: translateY(-2px); }
    .fp-skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
    .fp-skill-card { padding: 20px; }
    .fp-card-title { display: flex; align-items: flex-start; gap: 9px; font-family: var(--fp-font-display); font-size: 0.92rem; font-weight: 600; line-height: 1.3; color: var(--fp-text); margin: 0 0 14px; }
    .fp-card-title i { color: var(--fp-accent-bright); font-size: 0.85rem; margin-top: 2px; flex-shrink: 0; }
    .fp-skill-list { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; }
    .fp-skill-item { font-size: 0.86rem; color: var(--fp-text-secondary); padding: 2px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.06); }
    .fp-projects-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
    .fp-project-card { overflow: hidden; display: flex; flex-direction: column; }
    .fp-project-featured { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(220px, 0.95fr) minmax(0, 1.25fr); }
    .fp-project-media { background: #0c0c0f; border-bottom: 1px solid var(--fp-border); overflow: hidden; min-height: 136px; }
    .fp-project-featured .fp-project-media { border-bottom: none; border-right: 1px solid var(--fp-border); min-height: 100%; }
    .fp-proj-art, .fp-proj-img { width: 100%; height: 100%; min-height: 136px; display: block; object-fit: cover; transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1); }
    .fp-project-card:hover .fp-proj-art, .fp-project-card:hover .fp-proj-img { transform: scale(1.03); }
    .fp-project-body { padding: 22px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
    .fp-project-meta { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
    .fp-mono-index { font-family: var(--fp-font-mono); font-size: 0.74rem; color: var(--fp-accent-bright); font-variant-numeric: tabular-nums; }
    .fp-project-tech { font-family: var(--fp-font-mono); font-size: 0.74rem; color: var(--fp-text-muted); }
    .fp-project-title { font-family: var(--fp-font-display); font-size: 1.15rem; font-weight: 600; letter-spacing: -0.01em; color: var(--fp-text); margin: 0; }
    .fp-project-desc { font-size: 0.9rem; color: var(--fp-text-secondary); line-height: 1.6; margin: 0; flex: 1; }
    .fp-project-links { display: flex; align-items: center; gap: 18px; padding-top: 8px; margin-top: auto; flex-wrap: wrap; }
    .fp-text-link { display: inline-flex; align-items: center; gap: 6px; font-size: 0.84rem; font-weight: 600; color: var(--fp-text-secondary); text-decoration: none; white-space: nowrap; transition: color 180ms ease; }
    .fp-text-link:hover { color: var(--fp-text); }
    .fp-text-link-accent { color: var(--fp-accent-bright); }
    .fp-text-link-accent:hover { color: #6ee7b7; }
    .fp-timeline { position: relative; padding-left: 24px; display: flex; flex-direction: column; gap: 28px; }
    .fp-timeline::before { content: ""; position: absolute; left: 5px; top: 8px; bottom: 8px; width: 1px; background: var(--fp-border); }
    .fp-timeline-item { position: relative; }
    .fp-timeline-marker { position: absolute; left: -24px; top: 8px; width: 11px; height: 11px; border-radius: 50%; background: var(--fp-bg); border: 2px solid var(--fp-accent); }
    .fp-timeline-content { display: flex; flex-direction: column; gap: 4px; }
    .fp-cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    .fp-detail-card { padding: 20px; display: flex; flex-direction: column; gap: 6px; }
    .fp-entry-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .fp-entry-title { font-family: var(--fp-font-display); font-size: 1rem; font-weight: 600; color: var(--fp-text); margin: 0; }
    .fp-entry-date { font-family: var(--fp-font-mono); font-size: 0.78rem; color: var(--fp-accent-bright); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .fp-entry-sub { font-size: 0.88rem; color: var(--fp-text-secondary); }
    .fp-entry-meta { font-size: 0.82rem; color: var(--fp-text-muted); margin-top: 2px; }
    .fp-entry-desc { font-size: 0.9rem; color: var(--fp-text-secondary); line-height: 1.6; margin: 4px 0 0; }
    .fp-cert-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 6px; }
    .fp-mono-meta { font-family: var(--fp-font-mono); font-size: 0.76rem; color: var(--fp-text-muted); font-variant-numeric: tabular-nums; }
    .fp-footer { padding-top: 40px; border-top: 1px solid var(--fp-border); display: flex; flex-direction: column; gap: 28px; }
    .fp-contact-card {
      padding: 28px 32px;
      border-radius: 16px;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(24, 24, 27, 0.82));
      border: 1px solid var(--fp-border-strong);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
    }
    .fp-contact-title { font-family: var(--fp-font-display); font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; color: var(--fp-text); margin: 0 0 4px; }
    .fp-contact-sub { font-size: 0.9rem; color: var(--fp-text-secondary); margin: 0; }
    .fp-contact-actions { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
    .fp-footer-links { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
    .fp-footer-link { display: inline-flex; align-items: center; gap: 6px; font-size: 0.875rem; font-weight: 500; color: var(--fp-text-secondary); text-decoration: none; transition: color 180ms ease; }
    .fp-footer-link:hover { color: var(--fp-accent-bright); }
    .fp-footer-bottom { display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: var(--fp-text-muted); padding-top: 4px; }
    .fp-empty-state { padding: 64px 24px; text-align: center; }
    .fp-empty-title { font-family: var(--fp-font-display); font-size: 1.5rem; font-weight: 700; color: var(--fp-text); margin: 0 0 8px; }
    .fp-empty-desc { font-size: 0.95rem; color: var(--fp-text-muted); max-width: 48ch; margin: 0 auto; }
    .fp-reveal { animation: fpFadeUp 460ms cubic-bezier(0.16, 1, 0.3, 1) both; }
    @keyframes fpFadeUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .ats-resume-sheet { background: #ffffff; color: #0f172a; padding: 2.5rem; border-radius: 8px; max-width: 900px; margin: 0 auto; font-family: system-ui, -apple-system, sans-serif; }
    .resume-name { font-size: 2rem; font-weight: 800; color: #0f172a; margin-bottom: 0.25rem; }
    .resume-title { font-size: 1.05rem; font-weight: 600; color: #047857; margin-bottom: 0.75rem; }
    .resume-contact-bar, .resume-links-bar { display: flex; justify-content: center; gap: 1.25rem; font-size: 0.85rem; color: #334155; margin-bottom: 0.5rem; flex-wrap: wrap; }
    .resume-links-bar a, .resume-link { color: #047857; text-decoration: none; }
    .resume-section { margin-top: 1.5rem; padding-top: 0.75rem; border-top: 2px solid #cbd5e1; }
    .resume-section-heading { font-size: 0.9rem; font-weight: 800; letter-spacing: 0.05em; color: #0f172a; margin-bottom: 0.75rem; }
    .resume-text { font-size: 0.875rem; line-height: 1.6; color: #334155; }
    .resume-item { margin-bottom: 1rem; }
    .resume-item-header { display: flex; justify-content: space-between; align-items: baseline; font-weight: 700; font-size: 0.9rem; color: #0f172a; gap: 10px; flex-wrap: wrap; }
    .resume-item-tech { font-weight: 600; font-size: 0.8rem; color: #047857; }
    .resume-item-date { font-size: 0.82rem; color: #475569; }
    .resume-item-desc { font-size: 0.85rem; color: #334155; margin: 0.2rem 0; line-height: 1.5; }
    .resume-item-sub { font-size: 0.825rem; color: #475569; }
    @media (max-width: 820px) {
      .fp-content { padding: 32px 22px 24px; gap: 48px; }
      .fp-hero-grid { grid-template-columns: 1fr; text-align: left; }
      .fp-avatar-frame { width: 120px; height: 120px; }
      .fp-about-grid { grid-template-columns: 1fr; gap: 24px; }
      .fp-projects-grid { grid-template-columns: 1fr; }
      .fp-project-featured { grid-column: auto; grid-template-columns: 1fr; }
      .fp-project-featured .fp-project-media { border-right: none; border-bottom: 1px solid var(--fp-border); }
      .fp-nav { display: none; }
      .fp-topbar { padding: 14px 20px; }
      .fp-contact-card { padding: 22px; }
    }
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .fp-reveal, .fp-glass-card, .fp-btn, .fp-nav-link, .fp-proj-art, .fp-proj-img, .fp-role-text {
        animation: none !important;
        transition: none !important;
      }
    }
    @media print {
      @page { margin: 12mm; }
      body { background: #ffffff !important; color: #0f172a !important; padding: 0 !important; }
      .fp-export-wrap { padding: 0 !important; }
      .fp-topbar { display: none !important; }
      .portfolio-web-sheet.fp-shell { background: #ffffff !important; border: none !important; border-radius: 0 !important; color: #0f172a !important; max-width: 100% !important; margin: 0 0 24px 0 !important; }
      .fp-content { padding: 0 !important; gap: 20px !important; }
      .fp-glass-card, .fp-contact-card { background: #ffffff !important; border: 1px solid #cbd5e1 !important; color: #0f172a !important; break-inside: avoid; }
      .fp-hero-name, .fp-section-title, .fp-entry-title, .fp-project-title, .fp-card-title, .fp-fact-value, .fp-contact-title { color: #0f172a !important; }
      .fp-hero-intro, .fp-about-summary, .fp-project-desc, .fp-entry-desc, .fp-entry-sub, .fp-skill-item, .fp-text-link, .fp-social-link, .fp-footer-link { color: #334155 !important; }
      .fp-hero-role, .fp-entry-date, .fp-section-index, .fp-mono-index, .fp-meta-line { color: #047857 !important; }
      .fp-btn { background: #ffffff !important; color: #0f172a !important; border: 1px solid #cbd5e1 !important; }
      .ats-resume-sheet { padding: 0 !important; max-width: 100% !important; page-break-before: always; }
      .ats-resume-sheet:first-child { page-break-before: auto; }
      .resume-item { break-inside: avoid; }
    }
  `;
}

function getStandalonePortfolioScript() {
  return `(function () {
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll('[data-fp-action="print"]').forEach(function (btn) {
    btn.addEventListener("click", function () { window.print(); });
  });
  var roleEl = document.querySelector("[data-fp-roles]");
  if (roleEl && !prefersReduced) {
    try {
      var roles = JSON.parse(roleEl.getAttribute("data-fp-roles") || "[]");
      if (Array.isArray(roles) && roles.length > 1) {
        var idx = 0;
        window.setInterval(function () {
          roleEl.classList.add("fp-role-switching");
          window.setTimeout(function () {
            idx = (idx + 1) % roles.length;
            roleEl.textContent = roles[idx];
            roleEl.classList.remove("fp-role-switching");
          }, 260);
        }, 3400);
      }
    } catch (e) {}
  }
})();`;
}

function buildStandaloneExportHtml(rawData, mode = activePreviewMode) {
  const safeProfile = normalizeProfileData(rawData);
  const portOptions = {
    embedDefaultAvatar: true,
    standalone: true,
    hasAtsResumeBelow: mode === "both"
  };
  let bodyContent = "";

  if (mode === "portfolio") {
    bodyContent = generatePortfolioHtml(rawData, portOptions);
  } else if (mode === "resume") {
    bodyContent = generateATSResumeHtml(safeProfile);
  } else {
    bodyContent = `${generatePortfolioHtml(rawData, portOptions)}\n<div id="ats-resume-anchor"></div>\n${generateATSResumeHtml(safeProfile)}`;
  }

  const pageTitle = escapeHtml(safeProfile.name ? `${safeProfile.name} - Portfolio` : "Folio STUDIO - Portfolio");
  const scriptTag = mode === "resume" ? "" : `<script type="text/javascript">\n${getStandalonePortfolioScript()}\n</script>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="${CDN_BOOTSTRAP_CSS_SRI}" crossorigin="anonymous">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet" integrity="${CDN_FONTAWESOME_CSS_SRI}" crossorigin="anonymous">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>${getStandalonePortfolioCss()}</style>
</head>
<body>
  <div class="fp-export-wrap">
    ${bodyContent}
  </div>
  ${scriptTag}
</body>
</html>`;
}

function downloadJsonFile() {
  const safeProfile = normalizeProfileData(currentData);
  const jsonStr = JSON.stringify(safeProfile, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${sanitizeFilename(safeProfile.name)}_Profile.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("Downloaded profile JSON!");
}

function copyJsonToClipboard() {
  const jsonStr = JSON.stringify(normalizeProfileData(currentData), null, 2);
  if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
    showToast("Clipboard access unavailable in this browser.");
    return;
  }
  navigator.clipboard.writeText(jsonStr)
    .then(() => showToast("Copied JSON to clipboard!"))
    .catch(() => showToast("Could not copy JSON to clipboard."));
}

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("generator-toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.style.display = "block";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = "none";
    toastTimer = null;
  }, 3000);
}
