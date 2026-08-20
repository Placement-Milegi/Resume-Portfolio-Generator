import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  ResumeData,
  PersonalInfo,
  EducationItem,
  ExperienceItem,
  InternshipItem,
  ProjectItem,
  SkillCategory,
  CertificationItem,
  AchievementItem,
  AwardItem,
  LanguageItem,
  InterestItem,
  CustomSection,
  SectionKey,
  ResumeStyle,
} from '../types/resume';
import { SAMPLE_RESUME_DATA } from '../data/sampleData';
import { StorageService } from '../services/storageService';
import { dbService } from '../services/supabaseClient';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface ResumeContextType {
  resume: ResumeData;
  setResume: React.Dispatch<React.SetStateAction<ResumeData>>;
  saveStatus: 'saved' | 'saving' | 'unsaved';
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  updatePersonal: (data: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  updateEducationItem: (id: string, data: Partial<EducationItem>) => void;
  addEducation: () => void;
  deleteEducation: (id: string) => void;
  updateExperienceItem: (id: string, data: Partial<ExperienceItem>) => void;
  addExperience: () => void;
  deleteExperience: (id: string) => void;
  updateInternshipItem: (id: string, data: Partial<InternshipItem>) => void;
  addInternship: () => void;
  deleteInternship: (id: string) => void;
  updateProjectItem: (id: string, data: Partial<ProjectItem>) => void;
  addProject: () => void;
  deleteProject: (id: string) => void;
  updateSkillCategory: (id: string, data: Partial<SkillCategory>) => void;
  addSkillCategory: () => void;
  deleteSkillCategory: (id: string) => void;
  updateCertificationItem: (id: string, data: Partial<CertificationItem>) => void;
  addCertification: () => void;
  deleteCertification: (id: string) => void;
  updateAchievementItem: (id: string, data: Partial<AchievementItem>) => void;
  addAchievement: () => void;
  deleteAchievement: (id: string) => void;
  updateAwardItem: (id: string, data: Partial<AwardItem>) => void;
  addAward: () => void;
  deleteAward: (id: string) => void;
  updateLanguageItem: (id: string, data: Partial<LanguageItem>) => void;
  addLanguage: () => void;
  deleteLanguage: (id: string) => void;
  updateInterestItem: (id: string, data: Partial<InterestItem>) => void;
  addInterest: () => void;
  deleteInterest: (id: string) => void;
  updateCustomSection: (id: string, data: Partial<CustomSection>) => void;
  addCustomSection: () => void;
  deleteCustomSection: (id: string) => void;
  reorderSections: (newOrder: SectionKey[]) => void;
  toggleSectionVisibility: (key: SectionKey) => void;
  updateStyle: (style: Partial<ResumeStyle>) => void;
  loadResume: (id: string) => void;
  createNewResume: (title?: string, templateId?: ResumeStyle['templateId']) => ResumeData;
  saveCurrentResume: () => Promise<void>;
  applyAIGeneratedData: (aiData: Partial<ResumeData>) => void;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

export const ResumeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { success } = useToast();

  const [resume, setResumeState] = useState<ResumeData>(() => {
    const list = StorageService.getLocalResumes();
    return list[0] || SAMPLE_RESUME_DATA;
  });

  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  // Undo / Redo stacks
  const historyRef = useRef<ResumeData[]>([resume]);
  const historyIndexRef = useRef<number>(0);
  const isUndoRedoAction = useRef<boolean>(false);
  const saveTimeoutRef = useRef<any>(null);

  const pushHistory = (newResume: ResumeData) => {
    if (isUndoRedoAction.current) {
      isUndoRedoAction.current = false;
      return;
    }
    const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
    newHistory.push(JSON.parse(JSON.stringify(newResume)));
    if (newHistory.length > 30) newHistory.shift();
    historyRef.current = newHistory;
    historyIndexRef.current = newHistory.length - 1;
  };

  const setResume = useCallback((valueOrUpdater: React.SetStateAction<ResumeData>) => {
    setResumeState((prev) => {
      const next = typeof valueOrUpdater === 'function' ? valueOrUpdater(prev) : valueOrUpdater;
      pushHistory(next);
      setSaveStatus('unsaved');
      return next;
    });
  }, []);

  const undo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      isUndoRedoAction.current = true;
      const target = historyRef.current[historyIndexRef.current];
      setResumeState(JSON.parse(JSON.stringify(target)));
      setSaveStatus('unsaved');
    }
  };

  const redo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current++;
      isUndoRedoAction.current = true;
      const target = historyRef.current[historyIndexRef.current];
      setResumeState(JSON.parse(JSON.stringify(target)));
      setSaveStatus('unsaved');
    }
  };

  const canUndo = historyIndexRef.current > 0;
  const canRedo = historyIndexRef.current < historyRef.current.length - 1;

  // Autosave with debounce
  useEffect(() => {
    if (saveStatus === 'unsaved') {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        setSaveStatus('saving');
        StorageService.saveResume(resume);
        if (user) {
          await dbService.saveResume(resume, user.id);
        }
        setSaveStatus('saved');
      }, 1200);
    }
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [resume, saveStatus, user]);

  const saveCurrentResume = async () => {
    setSaveStatus('saving');
    StorageService.saveResume(resume);
    if (user) {
      await dbService.saveResume(resume, user.id);
    }
    setSaveStatus('saved');
    success('Resume Saved', 'All changes have been safely saved.');
  };

  const updatePersonal = (data: Partial<PersonalInfo>) => {
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...data },
    }));
  };

  const updateSummary = (summary: string) => {
    setResume((prev) => ({ ...prev, summary }));
  };

  // Education
  const updateEducationItem = (id: string, data: Partial<EducationItem>) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addEducation = () => {
    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      degree: 'Degree / Program',
      institution: 'University / College Name',
      startDate: '2020-08',
      endDate: '2024-05',
      highlights: [],
    };
    setResume((prev) => ({ ...prev, education: [newItem, ...prev.education] }));
  };

  const deleteEducation = (id: string) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  };

  // Experience
  const updateExperienceItem = (id: string, data: Partial<ExperienceItem>) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      position: 'Job Title',
      company: 'Company Name',
      location: 'City, State / Remote',
      startDate: '2023-01',
      endDate: 'Present',
      current: true,
      bulletPoints: ['Engineered scalable features delivering high performance and reliability.'],
    };
    setResume((prev) => ({ ...prev, experience: [newItem, ...prev.experience] }));
  };

  const deleteExperience = (id: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  };

  // Internships
  const updateInternshipItem = (id: string, data: Partial<InternshipItem>) => {
    setResume((prev) => ({
      ...prev,
      internships: prev.internships.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addInternship = () => {
    const newItem: InternshipItem = {
      id: `int-${Date.now()}`,
      role: 'Intern Role',
      company: 'Company Name',
      location: 'Remote',
      startDate: '2023-06',
      endDate: '2023-08',
      bulletPoints: ['Contributed to engineering sprints and resolved software issues.'],
    };
    setResume((prev) => ({ ...prev, internships: [newItem, ...(prev.internships || [])] }));
  };

  const deleteInternship = (id: string) => {
    setResume((prev) => ({
      ...prev,
      internships: prev.internships.filter((item) => item.id !== id),
    }));
  };

  // Projects
  const updateProjectItem = (id: string, data: Partial<ProjectItem>) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addProject = () => {
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'Project Title',
      techStack: ['React', 'TypeScript', 'Node.js'],
      description: 'An innovative project solving real-world problems.',
      bulletPoints: ['Architected core modules and implemented automated tests.'],
    };
    setResume((prev) => ({ ...prev, projects: [newItem, ...prev.projects] }));
  };

  const deleteProject = (id: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  };

  // Skills
  const updateSkillCategory = (id: string, data: Partial<SkillCategory>) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addSkillCategory = () => {
    const newItem: SkillCategory = {
      id: `sk-${Date.now()}`,
      name: 'Technical Skills',
      skills: ['Python', 'SQL', 'Git'],
    };
    setResume((prev) => ({ ...prev, skills: [...prev.skills, newItem] }));
  };

  const deleteSkillCategory = (id: string) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }));
  };

  // Certifications
  const updateCertificationItem = (id: string, data: Partial<CertificationItem>) => {
    setResume((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addCertification = () => {
    const newItem: CertificationItem = {
      id: `cert-${Date.now()}`,
      name: 'Certification Title',
      issuer: 'Issuing Organization',
      issueDate: '2024-01',
    };
    setResume((prev) => ({ ...prev, certifications: [newItem, ...prev.certifications] }));
  };

  const deleteCertification = (id: string) => {
    setResume((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== id),
    }));
  };

  // Achievements
  const updateAchievementItem = (id: string, data: Partial<AchievementItem>) => {
    setResume((prev) => ({
      ...prev,
      achievements: prev.achievements.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addAchievement = () => {
    const newItem: AchievementItem = {
      id: `ach-${Date.now()}`,
      title: 'Achievement Title',
      description: 'Description of key accomplishment and impact.',
      date: '2024',
    };
    setResume((prev) => ({ ...prev, achievements: [newItem, ...prev.achievements] }));
  };

  const deleteAchievement = (id: string) => {
    setResume((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((item) => item.id !== id),
    }));
  };

  // Awards
  const updateAwardItem = (id: string, data: Partial<AwardItem>) => {
    setResume((prev) => ({
      ...prev,
      awards: prev.awards.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addAward = () => {
    const newItem: AwardItem = {
      id: `aw-${Date.now()}`,
      title: 'Honor or Award',
      issuer: 'Awarding Body',
      date: '2024',
    };
    setResume((prev) => ({ ...prev, awards: [newItem, ...(prev.awards || [])] }));
  };

  const deleteAward = (id: string) => {
    setResume((prev) => ({
      ...prev,
      awards: (prev.awards || []).filter((item) => item.id !== id),
    }));
  };

  // Languages
  const updateLanguageItem = (id: string, data: Partial<LanguageItem>) => {
    setResume((prev) => ({
      ...prev,
      languages: prev.languages.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addLanguage = () => {
    const newItem: LanguageItem = {
      id: `lang-${Date.now()}`,
      language: 'English',
      proficiency: 'Fluent',
    };
    setResume((prev) => ({ ...prev, languages: [...prev.languages, newItem] }));
  };

  const deleteLanguage = (id: string) => {
    setResume((prev) => ({
      ...prev,
      languages: prev.languages.filter((item) => item.id !== id),
    }));
  };

  // Interests
  const updateInterestItem = (id: string, data: Partial<InterestItem>) => {
    setResume((prev) => ({
      ...prev,
      interests: prev.interests.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addInterest = () => {
    const newItem: InterestItem = {
      id: `int-${Date.now()}`,
      name: 'Open Source Development',
    };
    setResume((prev) => ({ ...prev, interests: [...prev.interests, newItem] }));
  };

  const deleteInterest = (id: string) => {
    setResume((prev) => ({
      ...prev,
      interests: prev.interests.filter((item) => item.id !== id),
    }));
  };

  // Custom sections
  const updateCustomSection = (id: string, data: Partial<CustomSection>) => {
    setResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }));
  };

  const addCustomSection = () => {
    const newSection: CustomSection = {
      id: `custom-${Date.now()}`,
      title: 'Publications & Research',
      items: [
        {
          id: `ci-${Date.now()}`,
          title: 'Research Paper Title',
          subtitle: 'Conference / Journal',
          date: '2024',
          description: 'Published paper detailing algorithm design and benchmark evaluation.',
        },
      ],
    };
    setResume((prev) => ({
      ...prev,
      customSections: [...prev.customSections, newSection],
      visibleSections: { ...prev.visibleSections, custom: true },
    }));
  };

  const deleteCustomSection = (id: string) => {
    setResume((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((item) => item.id !== id),
    }));
  };

  const reorderSections = (newOrder: SectionKey[]) => {
    setResume((prev) => ({ ...prev, sectionOrder: newOrder }));
  };

  const toggleSectionVisibility = (key: SectionKey) => {
    setResume((prev) => ({
      ...prev,
      visibleSections: {
        ...prev.visibleSections,
        [key]: !prev.visibleSections[key],
      },
    }));
  };

  const updateStyle = (style: Partial<ResumeStyle>) => {
    setResume((prev) => ({
      ...prev,
      style: { ...prev.style, ...style },
    }));
  };

  const loadResume = (id: string) => {
    const found = StorageService.getResumeById(id);
    if (found) {
      setResumeState(found);
      historyRef.current = [found];
      historyIndexRef.current = 0;
      setSaveStatus('saved');
    }
  };

  const createNewResume = (title: string = 'Untitled Resume', templateId: ResumeStyle['templateId'] = 'modern'): ResumeData => {
    const newResume: ResumeData = {
      ...JSON.parse(JSON.stringify(SAMPLE_RESUME_DATA)),
      id: `resume-${Date.now()}`,
      title,
      style: {
        ...SAMPLE_RESUME_DATA.style,
        templateId,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    StorageService.saveResume(newResume);
    setResumeState(newResume);
    historyRef.current = [newResume];
    historyIndexRef.current = 0;
    setSaveStatus('saved');
    return newResume;
  };

  const applyAIGeneratedData = (aiData: Partial<ResumeData>) => {
    setResume((prev) => {
      const merged: ResumeData = {
        ...prev,
        title: aiData.title || prev.title,
        personal: { ...prev.personal, ...(aiData.personal || {}) },
        summary: aiData.summary !== undefined ? aiData.summary : prev.summary,
        education: aiData.education && aiData.education.length > 0 ? aiData.education : prev.education,
        experience: aiData.experience && aiData.experience.length > 0 ? aiData.experience : prev.experience,
        projects: aiData.projects && aiData.projects.length > 0 ? aiData.projects : prev.projects,
        skills: aiData.skills && aiData.skills.length > 0 ? aiData.skills : prev.skills,
        certifications: aiData.certifications && aiData.certifications.length > 0 ? aiData.certifications : prev.certifications,
        updatedAt: new Date().toISOString(),
      };
      return merged;
    });
    success('AI Resume Generated', 'Your resume has been populated with structured data.');
  };

  return (
    <ResumeContext.Provider
      value={{
        resume,
        setResume,
        saveStatus,
        canUndo,
        canRedo,
        undo,
        redo,
        updatePersonal,
        updateSummary,
        updateEducationItem,
        addEducation,
        deleteEducation,
        updateExperienceItem,
        addExperience,
        deleteExperience,
        updateInternshipItem,
        addInternship,
        deleteInternship,
        updateProjectItem,
        addProject,
        deleteProject,
        updateSkillCategory,
        addSkillCategory,
        deleteSkillCategory,
        updateCertificationItem,
        addCertification,
        deleteCertification,
        updateAchievementItem,
        addAchievement,
        deleteAchievement,
        updateAwardItem,
        addAward,
        deleteAward,
        updateLanguageItem,
        addLanguage,
        deleteLanguage,
        updateInterestItem,
        addInterest,
        deleteInterest,
        updateCustomSection,
        addCustomSection,
        deleteCustomSection,
        reorderSections,
        toggleSectionVisibility,
        updateStyle,
        loadResume,
        createNewResume,
        saveCurrentResume,
        applyAIGeneratedData,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
};

export const useResume = () => {
  const context = useContext(ResumeContext);
  if (!context) throw new Error('useResume must be used within a ResumeProvider');
  return context;
};
