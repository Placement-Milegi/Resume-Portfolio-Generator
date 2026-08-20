import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  PortfolioData,
  PortfolioHero,
  PortfolioAbout,
  PortfolioSkillCategory,
  PortfolioProjectItem,
  PortfolioExperienceItem,
  PortfolioEducationItem,
  PortfolioCertificationItem,
  PortfolioAchievementItem,
  PortfolioContact,
  PortfolioCustomization,
  PortfolioSectionKey,
} from '../types/portfolio';
import { SAMPLE_PORTFOLIO_DATA } from '../data/sampleData';
import { StorageService } from '../services/storageService';
import { dbService } from '../services/supabaseClient';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface PortfolioContextType {
  portfolio: PortfolioData;
  setPortfolio: React.Dispatch<React.SetStateAction<PortfolioData>>;
  saveStatus: 'saved' | 'saving' | 'unsaved';
  updateHero: (data: Partial<PortfolioHero>) => void;
  updateAbout: (data: Partial<PortfolioAbout>) => void;
  updateSkills: (skills: PortfolioSkillCategory[]) => void;
  updateProjectItem: (id: string, data: Partial<PortfolioProjectItem>) => void;
  addProject: () => void;
  deleteProject: (id: string) => void;
  updateExperienceItem: (id: string, data: Partial<PortfolioExperienceItem>) => void;
  addExperience: () => void;
  deleteExperience: (id: string) => void;
  updateEducationItem: (id: string, data: Partial<PortfolioEducationItem>) => void;
  addEducation: () => void;
  deleteEducation: (id: string) => void;
  updateContact: (data: Partial<PortfolioContact>) => void;
  updateCustomization: (data: Partial<PortfolioCustomization>) => void;
  reorderSections: (newOrder: PortfolioSectionKey[]) => void;
  toggleSectionVisibility: (key: PortfolioSectionKey) => void;
  loadPortfolio: (id: string) => void;
  createNewPortfolio: (title?: string) => PortfolioData;
  saveCurrentPortfolio: () => Promise<void>;
  applyAIGeneratedPortfolio: (aiData: Partial<PortfolioData>) => void;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { success } = useToast();

  const [portfolio, setPortfolioState] = useState<PortfolioData>(() => {
    const list = StorageService.getLocalPortfolios();
    return list[0] || SAMPLE_PORTFOLIO_DATA;
  });

  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const saveTimeoutRef = useRef<any>(null);

  const setPortfolio = (valueOrUpdater: React.SetStateAction<PortfolioData>) => {
    setPortfolioState((prev) => {
      const next = typeof valueOrUpdater === 'function' ? valueOrUpdater(prev) : valueOrUpdater;
      setSaveStatus('unsaved');
      return next;
    });
  };

  useEffect(() => {
    if (saveStatus === 'unsaved') {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        setSaveStatus('saving');
        StorageService.savePortfolio(portfolio);
        if (user) {
          await dbService.savePortfolio(portfolio, user.id);
        }
        setSaveStatus('saved');
      }, 1200);
    }
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [portfolio, saveStatus, user]);

  const saveCurrentPortfolio = async () => {
    setSaveStatus('saving');
    StorageService.savePortfolio(portfolio);
    if (user) {
      await dbService.savePortfolio(portfolio, user.id);
    }
    setSaveStatus('saved');
    success('Portfolio Saved', 'All portfolio changes saved successfully.');
  };

  const updateHero = (data: Partial<PortfolioHero>) => {
    setPortfolio((prev) => ({
      ...prev,
      hero: { ...prev.hero, ...data },
    }));
  };

  const updateAbout = (data: Partial<PortfolioAbout>) => {
    setPortfolio((prev) => ({
      ...prev,
      about: { ...prev.about, ...data },
    }));
  };

  const updateSkills = (skills: PortfolioSkillCategory[]) => {
    setPortfolio((prev) => ({ ...prev, skills }));
  };

  const updateProjectItem = (id: string, data: Partial<PortfolioProjectItem>) => {
    setPortfolio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...data } : p)),
    }));
  };

  const addProject = () => {
    const newItem: PortfolioProjectItem = {
      id: `p-${Date.now()}`,
      title: 'New Featured Project',
      tagline: 'High performance web application',
      description: 'An innovative project solving real-world challenges with modern architecture.',
      category: 'Web Dev',
      techStack: ['React', 'TypeScript', 'Node.js', 'Tailwind'],
      liveUrl: 'https://example.com',
      githubUrl: 'https://github.com',
      featured: false,
    };
    setPortfolio((prev) => ({ ...prev, projects: [newItem, ...prev.projects] }));
  };

  const deleteProject = (id: string) => {
    setPortfolio((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const updateExperienceItem = (id: string, data: Partial<PortfolioExperienceItem>) => {
    setPortfolio((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, ...data } : e)),
    }));
  };

  const addExperience = () => {
    const newItem: PortfolioExperienceItem = {
      id: `pe-${Date.now()}`,
      role: 'Fullstack Engineer',
      company: 'Tech Corp',
      location: 'Remote',
      period: '2023 - Present',
      description: 'Building modern web applications and cloud integrations.',
      achievements: ['Delivered key product features on schedule'],
    };
    setPortfolio((prev) => ({ ...prev, experience: [newItem, ...prev.experience] }));
  };

  const deleteExperience = (id: string) => {
    setPortfolio((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
  };

  const updateEducationItem = (id: string, data: Partial<PortfolioEducationItem>) => {
    setPortfolio((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, ...data } : e)),
    }));
  };

  const addEducation = () => {
    const newItem: PortfolioEducationItem = {
      id: `ped-${Date.now()}`,
      degree: 'B.Tech in Computer Science',
      institution: 'University of Engineering',
      period: '2020 - 2024',
    };
    setPortfolio((prev) => ({ ...prev, education: [newItem, ...prev.education] }));
  };

  const deleteEducation = (id: string) => {
    setPortfolio((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  const updateContact = (data: Partial<PortfolioContact>) => {
    setPortfolio((prev) => ({
      ...prev,
      contact: { ...prev.contact, ...data },
    }));
  };

  const updateCustomization = (data: Partial<PortfolioCustomization>) => {
    setPortfolio((prev) => ({
      ...prev,
      customization: { ...prev.customization, ...data },
    }));
  };

  const reorderSections = (newOrder: PortfolioSectionKey[]) => {
    setPortfolio((prev) => ({
      ...prev,
      customization: { ...prev.customization, sectionOrder: newOrder },
    }));
  };

  const toggleSectionVisibility = (key: PortfolioSectionKey) => {
    setPortfolio((prev) => ({
      ...prev,
      customization: {
        ...prev.customization,
        visibleSections: {
          ...prev.customization.visibleSections,
          [key]: !prev.customization.visibleSections[key],
        },
      },
    }));
  };

  const loadPortfolio = (id: string) => {
    const found = StorageService.getPortfolioById(id);
    if (found) {
      setPortfolioState(found);
      setSaveStatus('saved');
    }
  };

  const createNewPortfolio = (title: string = 'My Portfolio'): PortfolioData => {
    const newPort: PortfolioData = {
      ...JSON.parse(JSON.stringify(SAMPLE_PORTFOLIO_DATA)),
      id: `portfolio-${Date.now()}`,
      title,
      slug: title.toLowerCase().replace(/\s+/g, '-'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    StorageService.savePortfolio(newPort);
    setPortfolioState(newPort);
    setSaveStatus('saved');
    return newPort;
  };

  const applyAIGeneratedPortfolio = (aiData: Partial<PortfolioData>) => {
    setPortfolio((prev) => ({
      ...prev,
      title: aiData.title || prev.title,
      slug: aiData.slug || prev.slug,
      hero: aiData.hero ? { ...prev.hero, ...aiData.hero } : prev.hero,
      about: aiData.about ? { ...prev.about, ...aiData.about } : prev.about,
      skills: aiData.skills && aiData.skills.length > 0 ? aiData.skills : prev.skills,
      projects: aiData.projects && aiData.projects.length > 0 ? aiData.projects : prev.projects,
      customization: aiData.customization ? { ...prev.customization, ...aiData.customization } : prev.customization,
      updatedAt: new Date().toISOString(),
    }));
    success('AI Portfolio Generated', 'Your portfolio has been populated with custom sections.');
  };

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        setPortfolio,
        saveStatus,
        updateHero,
        updateAbout,
        updateSkills,
        updateProjectItem,
        addProject,
        deleteProject,
        updateExperienceItem,
        addExperience,
        deleteExperience,
        updateEducationItem,
        addEducation,
        deleteEducation,
        updateContact,
        updateCustomization,
        reorderSections,
        toggleSectionVisibility,
        loadPortfolio,
        createNewPortfolio,
        saveCurrentPortfolio,
        applyAIGeneratedPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error('usePortfolio must be used within a PortfolioProvider');
  return context;
};
