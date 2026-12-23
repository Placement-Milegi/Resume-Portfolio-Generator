/**
 * Client-side Folio STUDIO data helpers, server API wrappers, and explicit local fallback parser.
 * All Gemini API calls run exclusively through the server-side proxy (/api/gemini/extract).
 */

const DEFAULT_AVATAR_PATH = "assets/avatar-placeholder.svg";
const DEFAULT_API_TIMEOUT_MS = 45000;
const DEFAULT_UPLOAD_TIMEOUT_MS = 60000;

/**
 * Create a deep copy of plain profile data without sharing nested references.
 */
function deepClone(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

/**
 * Return a clean, empty profile schema with no pre-filled personal details.
 */
function createEmptyProfile() {
  return {
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    github: "",
    linkedin: "",
    portfolio: "",
    avatar: "",
    summary: "",
    skills: [],
    projects: [],
    experience: [],
    education: [],
    certifications: []
  };
}

/**
 * Clearly labeled fictional sample profile for demonstration purposes only.
 * Contains no real personal contact details, credentials, or external user links.
 */
const SAMPLE_PROFILE_DATA = Object.freeze({
  name: "Alex Rivera",
  title: "Software Developer (Sample Profile)",
  email: "alex.rivera@example.com",
  phone: "+1 (555) 010-2040",
  location: "Austin, TX, USA",
  github: "https://github.com/example-dev",
  linkedin: "https://www.linkedin.com/in/example-alex-rivera",
  portfolio: "https://example.com/alex-rivera",
  avatar: DEFAULT_AVATAR_PATH,
  summary: "Fictional sample profile demonstrating Folio STUDIO. Full-stack software developer focused on building accessible web applications, REST APIs, and automated data workflows with Python, JavaScript, React, and SQL.",
  skills: [
    "Python",
    "JavaScript (ES6+)",
    "TypeScript",
    "React",
    "Node.js",
    "HTML5 / CSS3",
    "SQL / PostgreSQL",
    "Git & GitHub",
    "Docker",
    "REST APIs"
  ],
  projects: [
    {
      title: "TaskFlow Board (Demo)",
      techStack: ["React", "TypeScript", "CSS3"],
      description: "Sample Kanban task board showcasing drag-and-drop columns, keyboard shortcuts, and local persistence.",
      link: "https://github.com/example-dev/taskflow-demo"
    },
    {
      title: "WeatherPulse API (Demo)",
      techStack: ["Node.js", "Express", "REST API"],
      description: "Sample backend aggregation service normalizing forecast data with caching and rate limiting.",
      link: "https://github.com/example-dev/weatherpulse-demo"
    },
    {
      title: "MetricsLab Dashboard (Demo)",
      techStack: ["Python", "SQL", "Chart.js"],
      description: "Sample analytics dashboard tracking mock service uptime, latency percentiles, and weekly trends.",
      link: "https://github.com/example-dev/metricslab-demo"
    }
  ],
  experience: [
    {
      role: "Junior Software Engineer (Demo)",
      company: "Northwind Digital Labs",
      duration: "2024 – Present",
      description: "Maintained customer-facing web dashboards, improved API response times, and collaborated on accessible UI components."
    },
    {
      role: "Software Engineering Intern (Demo)",
      company: "Beacon Cloud Systems",
      duration: "Summer 2023",
      description: "Built automated integration tests and internal documentation tools for RESTful microservices."
    }
  ],
  education: [
    {
      degree: "B.S. in Computer Science",
      institution: "State University of Technology",
      year: "2021 – 2025",
      grade: "3.7 / 4.0 GPA"
    }
  ],
  certifications: [
    {
      name: "Cloud Foundations Certificate (Sample)",
      issuer: "Example Cloud Academy",
      year: "2025",
      credentialId: "DEMO-CLOUD-101"
    },
    {
      name: "Responsive Web Development (Sample)",
      issuer: "Open Demo Institute",
      year: "2024",
      credentialId: "DEMO-WEB-204"
    }
  ]
});

function getSampleProfile() {
  return deepClone(SAMPLE_PROFILE_DATA);
}

function toSafeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function toStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

/**
 * Normalize arbitrary parsed or user-supplied data into a guaranteed safe profile shape.
 * Never pulls missing fields from any demo profile.
 */
function normalizeProfileData(raw) {
  const empty = createEmptyProfile();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return empty;
  }

  const projects = Array.isArray(raw.projects)
    ? raw.projects
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .map(p => ({
          title: toSafeString(p.title),
          techStack: toStringArray(p.techStack),
          description: toSafeString(p.description),
          link: toSafeString(p.link)
        }))
        .filter(p => p.title || p.description || p.techStack.length > 0 || p.link)
    : [];

  const experience = Array.isArray(raw.experience)
    ? raw.experience
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .map(exp => ({
          role: toSafeString(exp.role),
          company: toSafeString(exp.company),
          duration: toSafeString(exp.duration),
          description: toSafeString(exp.description)
        }))
        .filter(exp => exp.role || exp.company || exp.duration || exp.description)
    : [];

  const education = Array.isArray(raw.education)
    ? raw.education
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .map(edu => ({
          degree: toSafeString(edu.degree),
          institution: toSafeString(edu.institution),
          year: toSafeString(edu.year),
          grade: toSafeString(edu.grade)
        }))
        .filter(edu => edu.degree || edu.institution || edu.year || edu.grade)
    : [];

  const certifications = Array.isArray(raw.certifications)
    ? raw.certifications
        .filter(item => item && typeof item === "object" && !Array.isArray(item))
        .map(cert => ({
          name: toSafeString(cert.name),
          issuer: toSafeString(cert.issuer),
          year: toSafeString(cert.year),
          credentialId: toSafeString(cert.credentialId)
        }))
        .filter(cert => cert.name || cert.issuer || cert.year || cert.credentialId)
    : [];

  return {
    name: toSafeString(raw.name),
    title: toSafeString(raw.title),
    email: toSafeString(raw.email),
    phone: toSafeString(raw.phone),
    location: toSafeString(raw.location),
    github: toSafeString(raw.github),
    linkedin: toSafeString(raw.linkedin),
    portfolio: toSafeString(raw.portfolio),
    avatar: toSafeString(raw.avatar),
    summary: toSafeString(raw.summary),
    skills: toStringArray(raw.skills),
    projects,
    experience,
    education,
    certifications
  };
}

function hasProfileContent(profile) {
  const p = normalizeProfileData(profile);
  const textFields = [
    p.name, p.title, p.email, p.phone, p.location,
    p.github, p.linkedin, p.portfolio, p.summary
  ];
  if (textFields.some(val => val.length > 0)) return true;
  return (
    p.skills.length > 0 ||
    p.projects.length > 0 ||
    p.experience.length > 0 ||
    p.education.length > 0 ||
    p.certifications.length > 0
  );
}

/**
 * Structured error thrown by server proxy/upload helpers.
 */
function createServiceError(code, message, status = 0, canFallbackLocal = true) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  err.canFallbackLocal = canFallbackLocal;
  return err;
}

/**
 * Helper to detect non-JSON proxy/auth responses and parse JSON safely.
 */
async function readJsonPayload(res) {
  const contentType = res.headers && typeof res.headers.get === "function"
    ? (res.headers.get("content-type") || "").toLowerCase()
    : "";
  const isHtml = contentType.includes("text/html");
  let payload = {};
  let parsedOk = false;

  if (typeof res.json === "function") {
    try {
      payload = await res.json();
      parsedOk = Boolean(payload && typeof payload === "object");
    } catch {
      payload = {};
      parsedOk = false;
    }
  }

  return { payload, parsedOk, isHtml };
}

function getHttpFallbackMessage(status, fallbackLabel) {
  if (status === 413) {
    return "The uploaded file exceeds the server or proxy size limit. Please upload a smaller file (max 8 MB).";
  }
  if (status === 502 || status === 503 || status === 504) {
    return "The parsing server is temporarily unavailable or restarted. Please wait a moment and try again.";
  }
  return `${fallbackLabel} (HTTP ${status}).`;
}

/**
 * Query server health & whether server-side GEMINI_API_KEY is configured.
 */
async function fetchServerStatus() {
  try {
    const res = await fetch("/api/health", {
      method: "GET",
      credentials: "same-origin"
    });
    if (!res.ok) return { geminiConfigured: false, ok: false };
    const { payload, parsedOk } = await readJsonPayload(res);
    if (!parsedOk || payload.status !== "ok") return { geminiConfigured: false, ok: false };
    return {
      ok: true,
      geminiConfigured: Boolean(payload.geminiConfigured),
      maxUploadBytes: Number(payload.maxUploadBytes) || 8 * 1024 * 1024
    };
  } catch {
    return { geminiConfigured: false, ok: false };
  }
}

/**
 * Upload a resume file to the local app server parser (/api/parse-file).
 * Supports PDF, DOCX, TXT, PNG, and JPG/JPEG.
 */
async function uploadAndParseFile(file, options = {}) {
  if (typeof window !== "undefined" && window.location && window.location.protocol === "file:") {
    throw createServiceError(
      "NO_SERVER_ORIGIN",
      "This page was opened directly as a local file. Start the Folio STUDIO server (npm run dev) and open http://localhost:3000.",
      0,
      false
    );
  }

  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : DEFAULT_UPLOAD_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const formData = new FormData();
  formData.append("resumeFile", file);

  try {
    const res = await fetch("/api/parse-file", {
      method: "POST",
      body: formData,
      credentials: "same-origin",
      signal: controller.signal
    });

    const { payload, parsedOk, isHtml } = await readJsonPayload(res);

    if (res.redirected || (res.ok && isHtml)) {
      throw createServiceError(
        "AUTH_EXPIRED",
        "Your preview session needs to be refreshed before uploading files. Reload the page and try again.",
        401,
        false
      );
    }

    if (!res.ok) {
      throw createServiceError(
        payload.code || (res.status >= 502 ? "SERVER_UNAVAILABLE" : "UPLOAD_FAILED"),
        payload.message || getHttpFallbackMessage(res.status, "File parsing failed"),
        res.status,
        false
      );
    }

    if (!parsedOk) {
      throw createServiceError(
        "INVALID_RESPONSE",
        "The server returned an unexpected non-JSON response while parsing the file. Please reload and try again.",
        502,
        false
      );
    }

    if (typeof payload.text !== "string" || !payload.text.trim()) {
      throw createServiceError(
        "NO_TEXT_EXTRACTED",
        "No readable text was found in the uploaded file.",
        422,
        false
      );
    }

    return payload;
  } catch (err) {
    if (err.name === "AbortError") {
      throw createServiceError(
        "TIMEOUT",
        "File parsing timed out. Large image OCR files can take longer — please try a smaller file or TXT/DOCX.",
        504,
        false
      );
    }
    if (err.code) throw err;
    const detail = err && typeof err.message === "string" && err.message.trim()
      ? ` (${err.message.trim()})`
      : "";
    throw createServiceError(
      "NETWORK_ERROR",
      `Could not reach the server to parse the file${detail}. Check that the server is running and reload the preview before trying again.`,
      0,
      false
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Send raw resume/bio text to the server-side Gemini API proxy (/api/gemini/extract).
 * Does NOT silently fall back to local parsing on failure.
 */
async function extractWithGeminiProxy(userPrompt, options = {}) {
  const text = typeof userPrompt === "string" ? userPrompt.trim() : "";
  if (!text) {
    throw createServiceError("EMPTY_INPUT", "Please provide resume or bio text to extract.", 400, false);
  }

  const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : DEFAULT_API_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch("/api/gemini/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ text }),
      signal: controller.signal
    });

    const { payload, parsedOk, isHtml } = await readJsonPayload(res);

    if (res.redirected || (res.ok && isHtml)) {
      throw createServiceError(
        "AUTH_EXPIRED",
        "Your preview session needs to be refreshed. Reload the page and try again, or click Use Local Parser Instead.",
        401,
        true
      );
    }

    if (!res.ok) {
      throw createServiceError(
        payload.code || "UPSTREAM_ERROR",
        payload.message || getHttpFallbackMessage(res.status, "Gemini extraction failed"),
        res.status,
        payload.canFallbackLocal !== false
      );
    }

    if (!parsedOk || !payload.profile || typeof payload.profile !== "object") {
      throw createServiceError(
        "INVALID_RESPONSE",
        "Server returned an invalid profile payload.",
        502,
        true
      );
    }

    return normalizeProfileData(payload.profile);
  } catch (err) {
    if (err.name === "AbortError") {
      throw createServiceError(
        "TIMEOUT",
        "The Gemini extraction request timed out. You can retry or click Use Local Parser Instead.",
        504,
        true
      );
    }
    if (err.code) throw err;
    throw createServiceError(
      "NETWORK_ERROR",
      "Could not reach the server. Check your connection and try again, or click Use Local Parser Instead.",
      0,
      true
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Helper to slice labeled multiline sections from structured resume text.
 */
function extractSectionLines(text, sectionNames) {
  const lines = text.split(/\r?\n/);
  const headingPattern = new RegExp(`^\\s*(?:${sectionNames.join("|")})\\s*:?\\s*$`, "i");
  const stopPattern = /^\s*(?:summary|objective|profile|skills|technical skills|projects|key projects|experience|work experience|employment|education|academics|certifications|credentials|awards|languages|interests|contact)\s*:?\s*$/i;

  let inside = false;
  const collected = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!inside) {
      if (headingPattern.test(line)) {
        inside = true;
      }
      continue;
    }
    if (stopPattern.test(line)) break;
    if (line) collected.push(line.replace(/^[-•*]\s*/, ""));
  }

  return collected;
}

/**
 * Explicit local fallback parser.
 * Extracts only information present in the provided text; missing fields remain blank.
 */
function parsePromptLocally(prompt) {
  if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
    return createEmptyProfile();
  }

  const text = prompt.trim();
  const profile = createEmptyProfile();

  // 1. Name detection (explicit labels or capitalized intro phrase on a single line)
  const nameMatch = text.match(/(?:^|\n)[ \t]*[Nn]ame[ \t]*:[ \t]*([A-Z][a-z]+(?:[ \t]+[A-Z][a-z]+){1,2})/) ||
                    text.match(/(?:[Mm]y name is|[Ii] am|[Ii]'m)[ \t]+([A-Z][a-z]+(?:[ \t]+[A-Z][a-z]+){1,2})/) ||
                    text.match(/^([A-Z][a-z]+(?:[ \t]+[A-Z][a-z]+){1,2})(?=[,\n\r.])/);
  if (nameMatch && nameMatch[1]) {
    profile.name = nameMatch[1].trim();
  }

  // 2. Title detection (only when explicitly labeled)
  const titleMatch = text.match(/(?:^|\n)\s*(?:[Tt]itle|[Rr]ole)\s*:\s*([^\n\r]+)/);
  if (titleMatch && titleMatch[1]) {
    profile.title = titleMatch[1].trim();
  }

  // 3. Location detection (explicit label or "Based in ...")
  const locMatch = text.match(/(?:^|\n)\s*[Ll]ocation\s*:\s*([^\n\r]+)/) ||
                   text.match(/\b[Bb]ased in\s+([A-Z][a-zA-Z\s,.-]{2,50})(?=[.\n\r]|$)/);
  if (locMatch && locMatch[1]) {
    profile.location = locMatch[1].trim().replace(/[.,;]+$/, "");
  }

  // 4. Contact details
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) profile.email = emailMatch[1];

  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
  if (phoneMatch) profile.phone = phoneMatch[1].trim();

  // 5. Explicit URLs only (GitHub, LinkedIn, Portfolio/Website)
  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)?/i);
  if (githubMatch) profile.github = githubMatch[0];

  const linkedinMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9._%-]+/i);
  if (linkedinMatch) profile.linkedin = linkedinMatch[0];

  const portfolioMatch = text.match(/(?:[Pp]ortfolio|[Ww]ebsite)\s*:\s*(https?:\/\/[^\s<>"]+)/i);
  if (portfolioMatch) profile.portfolio = portfolioMatch[1].replace(/[.,;)]+$/, "");

  // 6. Skills extraction (safe matching including C++ / C# / Node.js)
  const skillPatterns = [
    { label: "Python", pattern: /\bPython\b/i },
    { label: "C++", pattern: /(?:^|[\s,;/()\-])C\+\+(?=$|[\s,;/().\-])/i },
    { label: "C#", pattern: /(?:^|[\s,;/()\-])C#(?=$|[\s,;/().\-])/i },
    { label: "Java", pattern: /\bJava\b/i },
    { label: "JavaScript", pattern: /\bJavaScript\b/i },
    { label: "TypeScript", pattern: /\bTypeScript\b/i },
    { label: "React", pattern: /\bReact\b/i },
    { label: "Vue", pattern: /\bVue(?:\.?js)?\b/i },
    { label: "Angular", pattern: /\bAngular\b/i },
    { label: "Next.js", pattern: /\bNext\.?js\b/i },
    { label: "Node.js", pattern: /\bNode\.?js\b/i },
    { label: "Express", pattern: /\bExpress(?:\.?js)?\b/i },
    { label: "HTML5", pattern: /\bHTML5?\b/i },
    { label: "CSS3", pattern: /\bCSS3?\b/i },
    { label: "SQL", pattern: /\bSQL\b/i },
    { label: "PostgreSQL", pattern: /\bPostgreSQL\b/i },
    { label: "MySQL", pattern: /\bMySQL\b/i },
    { label: "MongoDB", pattern: /\bMongoDB\b/i },
    { label: "Redis", pattern: /\bRedis\b/i },
    { label: "Microsoft Azure", pattern: /\bAzure\b/i },
    { label: "AWS", pattern: /\bAWS\b/i },
    { label: "GCP", pattern: /\b(?:GCP|Google Cloud)\b/i },
    { label: "Docker", pattern: /\bDocker\b/i },
    { label: "Kubernetes", pattern: /\bKubernetes\b/i },
    { label: "FastAPI", pattern: /\bFastAPI\b/i },
    { label: "Django", pattern: /\bDjango\b/i },
    { label: "Flask", pattern: /\bFlask\b/i },
    { label: "Git", pattern: /\bGit\b/i },
    { label: "GitHub", pattern: /\bGitHub\b/i },
    { label: "Machine Learning", pattern: /\bMachine Learning\b/i },
    { label: "PyTorch", pattern: /\bPyTorch\b/i },
    { label: "TensorFlow", pattern: /\bTensorFlow\b/i },
    { label: "Scikit-Learn", pattern: /\bScikit-Learn\b/i },
    { label: "MLOps", pattern: /\bMLOps\b/i },
    { label: "DVC", pattern: /\bDVC\b/i },
    { label: "MLflow", pattern: /\bMLflow\b/i },
    { label: "Pandas", pattern: /\bPandas\b/i },
    { label: "NumPy", pattern: /\bNumPy\b/i },
    { label: "Tailwind CSS", pattern: /\bTailwind(?:\s+CSS)?\b/i },
    { label: "Bootstrap", pattern: /\bBootstrap\b/i },
    { label: "GraphQL", pattern: /\bGraphQL\b/i },
    { label: "REST APIs", pattern: /\bREST(?:ful)?\s*APIs?\b/i }
  ];

  const detectedSkills = [];
  skillPatterns.forEach(({ label, pattern }) => {
    if (pattern.test(text) && !detectedSkills.includes(label)) {
      detectedSkills.push(label);
    }
  });
  profile.skills = detectedSkills;

  // 7. Pipe-delimited or labeled structured sections (never fabricate missing entries)
  const projectLines = extractSectionLines(text, ["projects", "key projects"]);
  profile.projects = projectLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      title: parts[0] || "",
      techStack: parts[1] ? parts[1].split(",").map(t => t.trim()).filter(Boolean) : [],
      description: parts[2] || "",
      link: parts[3] || ""
    };
  });

  const expLines = extractSectionLines(text, ["experience", "work experience", "employment"]);
  profile.experience = expLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      role: parts[0] || "",
      company: parts[1] || "",
      duration: parts[2] || "",
      description: parts[3] || ""
    };
  });

  const eduLines = extractSectionLines(text, ["education", "academics"]);
  profile.education = eduLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      degree: parts[0] || "",
      institution: parts[1] || "",
      year: parts[2] || "",
      grade: parts[3] || ""
    };
  });

  const certLines = extractSectionLines(text, ["certifications", "credentials"]);
  profile.certifications = certLines.map(line => {
    const parts = line.split("|").map(p => p.trim());
    return {
      name: parts[0] || "",
      issuer: parts[1] || "",
      year: parts[2] || "",
      credentialId: parts[3] || ""
    };
  });

  // 8. Summary uses explicit Summary section or user's own text without inventing details
  const summaryLines = extractSectionLines(text, ["summary", "objective", "profile"]);
  const summarySource = summaryLines.length > 0 ? summaryLines.join(" ") : text;
  if (summarySource.length <= 280) {
    profile.summary = summarySource;
  } else {
    const truncated = summarySource.slice(0, 280);
    const lastSpace = truncated.lastIndexOf(" ");
    profile.summary = (lastSpace > 120 ? truncated.slice(0, lastSpace) : truncated).trim() + "…";
  }

  return normalizeProfileData(profile);
}
