export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  photoUrl?: string;
  website?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  fieldOfStudy?: string;
  institution: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  gpa?: string;
  highlights?: string[];
}

export interface ExperienceItem {
  id: string;
  position: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  description?: string;
  bulletPoints: string[];
}

export interface InternshipItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  bulletPoints: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  role?: string;
  link?: string;
  github?: string;
  techStack: string[];
  description?: string;
  bulletPoints: string[];
}

export interface SkillCategory {
  id: string;
  name: string; // e.g. "Languages", "Frameworks", "Cloud & Tools", "Soft Skills"
  skills: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization?: string;
  date?: string;
  description: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: 'Native' | 'Fluent' | 'Proficient' | 'Intermediate' | 'Basic';
}

export interface InterestItem {
  id: string;
  name: string;
}

export interface ExtracurricularItem {
  id: string;
  activity: string;
  organization: string;
  date?: string;
  description: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  description?: string;
  bulletPoints?: string[];
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export type SectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'projects'
  | 'internships'
  | 'skills'
  | 'certifications'
  | 'achievements'
  | 'awards'
  | 'languages'
  | 'interests'
  | 'extracurricular'
  | 'custom';

export interface ResumeStyle {
  templateId: 'modern' | 'minimal' | 'ats-friendly' | 'professional' | 'creative' | 'developer' | 'student' | 'executive';
  fontFamily: 'Inter' | 'Outfit' | 'Merriweather' | 'Poppins' | 'Fira Code' | 'Space Grotesk';
  fontSize: 'small' | 'medium' | 'large';
  lineSpacing: 'compact' | 'normal' | 'relaxed';
  sectionSpacing: 'compact' | 'normal' | 'relaxed';
  accentColor: string;
  showPhoto: boolean;
  showIcons: boolean;
  dateFormat: 'MM/YYYY' | 'MMM YYYY' | 'YYYY';
}

export interface ResumeData {
  id: string;
  title: string;
  personal: PersonalInfo;
  summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  internships: InternshipItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  awards: AwardItem[];
  languages: LanguageItem[];
  interests: InterestItem[];
  extracurricular: ExtracurricularItem[];
  customSections: CustomSection[];
  sectionOrder: SectionKey[];
  visibleSections: Record<SectionKey, boolean>;
  style: ResumeStyle;
  createdAt: string;
  updatedAt: string;
}

export interface ATSAnalysisResult {
  score: number; // 0 - 100
  overallAssessment: 'Excellent' | 'Good' | 'Needs Improvement' | 'Critical Issues';
  matchedKeywords: string[];
  missingKeywords: string[];
  detectedSkills: string[];
  formattingWarnings: string[];
  suggestions: {
    category: 'Summary' | 'Impact & Metrics' | 'Skills' | 'Formatting' | 'Action Verbs';
    tip: string;
    priority: 'high' | 'medium' | 'low';
  }[];
  scoreBreakdown: {
    completeness: number; // /25
    actionVerbs: number; // /25
    quantifiableMetrics: number; // /25
    formattingAndClarity: number; // /25
  };
}
