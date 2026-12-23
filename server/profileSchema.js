/**
 * Shared profile schema and normalization helpers for server-side validation.
 */

export const PROFILE_JSON_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string", description: "Full name if explicitly provided, else empty string." },
    title: { type: "string", description: "Professional title or degree if provided, else empty string." },
    email: { type: "string", description: "Email address if provided, else empty string." },
    phone: { type: "string", description: "Phone number if provided, else empty string." },
    location: { type: "string", description: "City, state, or country if provided, else empty string." },
    github: { type: "string", description: "GitHub URL if explicitly provided, else empty string." },
    linkedin: { type: "string", description: "LinkedIn URL if explicitly provided, else empty string." },
    portfolio: { type: "string", description: "Personal website URL if explicitly provided, else empty string." },
    summary: { type: "string", description: "Concise 2-3 sentence ATS professional summary based strictly on provided facts." },
    skills: {
      type: "array",
      items: { type: "string" },
      description: "Technical and domain skills explicitly mentioned."
    },
    projects: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          techStack: { type: "array", items: { type: "string" } },
          description: { type: "string" },
          link: { type: "string" }
        },
        required: ["title", "techStack", "description", "link"]
      }
    },
    experience: {
      type: "array",
      items: {
        type: "object",
        properties: {
          role: { type: "string" },
          company: { type: "string" },
          duration: { type: "string" },
          description: { type: "string" }
        },
        required: ["role", "company", "duration", "description"]
      }
    },
    education: {
      type: "array",
      items: {
        type: "object",
        properties: {
          degree: { type: "string" },
          institution: { type: "string" },
          year: { type: "string" },
          grade: { type: "string" }
        },
        required: ["degree", "institution", "year", "grade"]
      }
    },
    certifications: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          issuer: { type: "string" },
          year: { type: "string" },
          credentialId: { type: "string" }
        },
        required: ["name", "issuer", "year", "credentialId"]
      }
    }
  },
  required: [
    "name",
    "title",
    "email",
    "phone",
    "location",
    "github",
    "linkedin",
    "portfolio",
    "summary",
    "skills",
    "projects",
    "experience",
    "education",
    "certifications"
  ]
};

export function createEmptyProfile() {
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

function toSafeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function toSafeUrl(value) {
  const str = toSafeString(value);
  if (!str) return "";
  try {
    const parsed = new URL(str);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}

function toStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export function normalizeProfileData(raw) {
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
          link: toSafeUrl(p.link)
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
    github: toSafeUrl(raw.github),
    linkedin: toSafeUrl(raw.linkedin),
    portfolio: toSafeUrl(raw.portfolio),
    avatar: "",
    summary: toSafeString(raw.summary),
    skills: toStringArray(raw.skills),
    projects,
    experience,
    education,
    certifications
  };
}
