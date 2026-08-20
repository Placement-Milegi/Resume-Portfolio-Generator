export interface PortfolioHero {
  name: string;
  tagline: string;
  subheadline: string;
  bio: string;
  avatarUrl?: string;
  statusBadge: string; // e.g. "Available for hire", "Open to internships"
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  resumeDownloadUrl?: string;
}

export interface PortfolioStat {
  label: string;
  value: string;
  description?: string;
}

export interface PortfolioAbout {
  title: string;
  paragraphs: string[];
  highlights: string[];
  stats: PortfolioStat[];
  avatarUrl?: string;
}

export interface PortfolioSkillItem {
  name: string;
  level?: number; // 1 - 100
  icon?: string;
}

export interface PortfolioSkillCategory {
  category: string;
  skills: PortfolioSkillItem[];
}

export interface PortfolioProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string; // e.g. "Web Dev", "AI / ML", "Mobile App"
  techStack: string[];
  liveUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  featured: boolean;
}

export interface PortfolioExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  period: string;
  description: string;
  achievements: string[];
}

export interface PortfolioEducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details?: string;
}

export interface PortfolioSocialLinks {
  github?: string;
  linkedin?: string;
  leetcode?: string;
  twitter?: string;
  email?: string;
  dribbble?: string;
  kaggle?: string;
}

export interface PortfolioContact {
  heading: string;
  subheading: string;
  email: string;
  phone?: string;
  location?: string;
  formEnabled: boolean;
  socials: PortfolioSocialLinks;
}

export interface PortfolioCertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  badge?: string;
}

export interface PortfolioAchievementItem {
  id: string;
  title: string;
  description: string;
  date?: string;
}

export type PortfolioSectionKey =
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'achievements'
  | 'contact';

export interface PortfolioCustomization {
  theme: 'modern-dark' | 'minimal-light' | 'creative-gradient' | 'developer-terminal';
  accentColor: string;
  fontFamily: 'Inter' | 'Outfit' | 'Space Grotesk' | 'Fira Code' | 'Poppins';
  backgroundStyle: 'mesh' | 'grid' | 'dots' | 'clean' | 'aurora';
  animations: boolean;
  sectionOrder: PortfolioSectionKey[];
  visibleSections: Record<PortfolioSectionKey, boolean>;
}

export interface PortfolioData {
  id: string;
  title: string;
  slug: string;
  hero: PortfolioHero;
  about: PortfolioAbout;
  skills: PortfolioSkillCategory[];
  projects: PortfolioProjectItem[];
  experience: PortfolioExperienceItem[];
  education: PortfolioEducationItem[];
  certifications: PortfolioCertificationItem[];
  achievements: PortfolioAchievementItem[];
  contact: PortfolioContact;
  customization: PortfolioCustomization;
  createdAt: string;
  updatedAt: string;
}
