import { ResumeData } from '../types/resume';
import { PortfolioData } from '../types/portfolio';
import { SAMPLE_RESUME_DATA, SAMPLE_PORTFOLIO_DATA } from '../data/sampleData';

const RESUMES_STORAGE_KEY = 'novacv_resumes';
const PORTFOLIOS_STORAGE_KEY = 'novacv_portfolios';
const RESUME_VERSIONS_KEY = 'novacv_resume_versions';

export class StorageService {
  // Resumes
  public static getLocalResumes(): ResumeData[] {
    try {
      const data = localStorage.getItem(RESUMES_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse resumes from localStorage', e);
    }
    // Default seed
    const initial = [SAMPLE_RESUME_DATA];
    this.saveLocalResumes(initial);
    return initial;
  }

  public static saveLocalResumes(resumes: ResumeData[]): void {
    try {
      localStorage.setItem(RESUMES_STORAGE_KEY, JSON.stringify(resumes));
    } catch (e) {
      console.error('Failed to save resumes to localStorage', e);
    }
  }

  public static getResumeById(id: string): ResumeData | undefined {
    const list = this.getLocalResumes();
    return list.find((r) => r.id === id);
  }

  public static saveResume(resume: ResumeData): void {
    const list = this.getLocalResumes();
    const index = list.findIndex((r) => r.id === resume.id);
    const updated = { ...resume, updatedAt: new Date().toISOString() };
    if (index >= 0) {
      list[index] = updated;
    } else {
      list.unshift(updated);
    }
    this.saveLocalResumes(list);
    this.saveVersionSnapshot(updated);
  }

  public static deleteResume(id: string): void {
    const list = this.getLocalResumes().filter((r) => r.id !== id);
    this.saveLocalResumes(list);
  }

  public static duplicateResume(id: string): ResumeData | null {
    const original = this.getResumeById(id);
    if (!original) return null;

    const copy: ResumeData = {
      ...JSON.parse(JSON.stringify(original)),
      id: `resume-${Date.now()}`,
      title: `${original.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.saveResume(copy);
    return copy;
  }

  // Portfolios
  public static getLocalPortfolios(): PortfolioData[] {
    try {
      const data = localStorage.getItem(PORTFOLIOS_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse portfolios from localStorage', e);
    }
    // Default seed
    const initial = [SAMPLE_PORTFOLIO_DATA];
    this.saveLocalPortfolios(initial);
    return initial;
  }

  public static saveLocalPortfolios(portfolios: PortfolioData[]): void {
    try {
      localStorage.setItem(PORTFOLIOS_STORAGE_KEY, JSON.stringify(portfolios));
    } catch (e) {
      console.error('Failed to save portfolios to localStorage', e);
    }
  }

  public static getPortfolioById(id: string): PortfolioData | undefined {
    const list = this.getLocalPortfolios();
    return list.find((p) => p.id === id);
  }

  public static savePortfolio(portfolio: PortfolioData): void {
    const list = this.getLocalPortfolios();
    const index = list.findIndex((p) => p.id === portfolio.id);
    const updated = { ...portfolio, updatedAt: new Date().toISOString() };
    if (index >= 0) {
      list[index] = updated;
    } else {
      list.unshift(updated);
    }
    this.saveLocalPortfolios(list);
  }

  public static deletePortfolio(id: string): void {
    const list = this.getLocalPortfolios().filter((p) => p.id !== id);
    this.saveLocalPortfolios(list);
  }

  public static duplicatePortfolio(id: string): PortfolioData | null {
    const original = this.getPortfolioById(id);
    if (!original) return null;

    const copy: PortfolioData = {
      ...JSON.parse(JSON.stringify(original)),
      id: `portfolio-${Date.now()}`,
      title: `${original.title} (Copy)`,
      slug: `${original.slug}-copy`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.savePortfolio(copy);
    return copy;
  }

  // Versioning snapshots
  private static saveVersionSnapshot(resume: ResumeData): void {
    try {
      const allVersions = JSON.parse(localStorage.getItem(RESUME_VERSIONS_KEY) || '{}');
      const itemVersions = allVersions[resume.id] || [];
      itemVersions.unshift({
        timestamp: new Date().toISOString(),
        title: resume.title,
        data: resume,
      });
      // Keep last 10 versions
      allVersions[resume.id] = itemVersions.slice(0, 10);
      localStorage.setItem(RESUME_VERSIONS_KEY, JSON.stringify(allVersions));
    } catch (e) {
      // ignore
    }
  }

  public static getResumeVersions(resumeId: string): Array<{ timestamp: string; title: string; data: ResumeData }> {
    try {
      const allVersions = JSON.parse(localStorage.getItem(RESUME_VERSIONS_KEY) || '{}');
      return allVersions[resumeId] || [];
    } catch (e) {
      return [];
    }
  }

  // JSON Import & Export
  public static exportToJSON(data: any, filename: string): void {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
