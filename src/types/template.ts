export interface ResumeTemplateInfo {
  id: 'modern' | 'minimal' | 'ats-friendly' | 'professional' | 'creative' | 'developer' | 'student' | 'executive';
  name: string;
  category: 'Popular' | 'Technical' | 'Classic' | 'Academic';
  description: string;
  badge?: string;
  atsScore: number;
  previewImage: string;
  recommendedFor: string[];
}

export interface PortfolioTemplateInfo {
  id: 'modern-dark' | 'minimal-light' | 'creative-gradient' | 'developer-terminal';
  name: string;
  description: string;
  badge?: string;
  previewImage: string;
  accent: string;
  styleDescription: string;
}
