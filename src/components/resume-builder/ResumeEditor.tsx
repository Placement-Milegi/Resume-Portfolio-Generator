import React, { useState } from 'react';
import { useResume } from '../../context/ResumeContext';
import {
  User,
  FileText,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Cpu,
  Award,
  Globe,
  Sparkles,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Eye,
  EyeOff,
  Wand2,
  Layers,
  Heart,
  PlusCircle,
} from 'lucide-react';
import { AIEnhancerModal } from './AIEnhancerModal';
import { SectionKey } from '../../types/resume';

export const ResumeEditor: React.FC = () => {
  const {
    resume,
    updatePersonal,
    updateSummary,
    addEducation,
    updateEducationItem,
    deleteEducation,
    addExperience,
    updateExperienceItem,
    deleteExperience,
    addProject,
    updateProjectItem,
    deleteProject,
    addSkillCategory,
    updateSkillCategory,
    deleteSkillCategory,
    addCertification,
    updateCertificationItem,
    deleteCertification,
    addAchievement,
    updateAchievementItem,
    deleteAchievement,
    addLanguage,
    updateLanguageItem,
    deleteLanguage,
    addInterest,
    updateInterestItem,
    deleteInterest,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
    toggleSectionVisibility,
    reorderSections,
  } = useResume();

  const [activeTab, setActiveTab] = useState<string>('personal');
  const [enhancerConfig, setEnhancerConfig] = useState<{
    isOpen: boolean;
    initialText: string;
    onApply: (text: string) => void;
    title: string;
  }>({
    isOpen: false,
    initialText: '',
    onApply: () => {},
    title: '',
  });

  const openEnhancer = (title: string, initialText: string, onApply: (text: string) => void) => {
    setEnhancerConfig({ isOpen: true, title, initialText, onApply });
  };

  const sectionsList: { id: SectionKey; label: string; icon: any }[] = [
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'skills', label: 'Skills', icon: Cpu },
    { id: 'certifications', label: 'Certifications', icon: Award },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'languages', label: 'Languages', icon: Globe },
    { id: 'interests', label: 'Interests', icon: Heart },
    { id: 'custom', label: 'Custom Sections', icon: Layers },
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 overflow-hidden text-xs">
      {/* Horizontal Nav Bar */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 p-2 gap-1.5 bg-slate-50/50 dark:bg-slate-950/40 no-scrollbar">
        <button
          onClick={() => setActiveTab('personal')}
          className={`px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 shrink-0 transition-all ${
            activeTab === 'personal'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
          }`}
        >
          <User className="w-3.5 h-3.5" /> Personal
        </button>

        {sectionsList.map((sec) => {
          const Icon = sec.icon;
          const isVisible = resume.visibleSections[sec.id] ?? true;

          return (
            <button
              key={sec.id}
              onClick={() => setActiveTab(sec.id)}
              className={`px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
                activeTab === sec.id
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{sec.label}</span>
              {!isVisible && <EyeOff className="w-3 h-3 opacity-50 ml-0.5" />}
            </button>
          );
        })}
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* PERSONAL INFO TAB */}
        {activeTab === 'personal' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Personal & Contact Information</h3>
                <p className="text-[11px] text-slate-500">Your core contact information for recruiters</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={resume.personal.fullName}
                  onChange={(e) => updatePersonal({ fullName: e.target.value })}
                  placeholder="Sarthak"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Professional Title / Role
                </label>
                <input
                  type="text"
                  value={resume.personal.jobTitle}
                  onChange={(e) => updatePersonal({ jobTitle: e.target.value })}
                  placeholder="Software Engineer | Fullstack Developer"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={resume.personal.email}
                  onChange={(e) => updatePersonal({ email: e.target.value })}
                  placeholder="sarthak@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={resume.personal.phone}
                  onChange={(e) => updatePersonal({ phone: e.target.value })}
                  placeholder="+1 (555) 019-2834"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Location (City, Country)
                </label>
                <input
                  type="text"
                  value={resume.personal.location}
                  onChange={(e) => updatePersonal({ location: e.target.value })}
                  placeholder="San Francisco, CA"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Profile Photo URL (Optional)
                </label>
                <input
                  type="text"
                  value={resume.personal.photoUrl || ''}
                  onChange={(e) => updatePersonal({ photoUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  LinkedIn URL or Handle
                </label>
                <input
                  type="text"
                  value={resume.personal.linkedin || ''}
                  onChange={(e) => updatePersonal({ linkedin: e.target.value })}
                  placeholder="linkedin.com/in/jordanlee"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GitHub Profile URL or Handle
                </label>
                <input
                  type="text"
                  value={resume.personal.github || ''}
                  onChange={(e) => updatePersonal({ github: e.target.value })}
                  placeholder="github.com/jordanlee"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY TAB */}
        {activeTab === 'summary' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Professional Summary</h3>
                <p className="text-[11px] text-slate-500">2-4 high impact sentences highlighting strengths & achievements</p>
              </div>
              <button
                onClick={() =>
                  openEnhancer('Improve Summary', resume.summary, (improved) => updateSummary(improved))
                }
                className="px-3 py-1.5 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 font-bold flex items-center gap-1.5 transition-colors"
              >
                <Wand2 className="w-3.5 h-3.5" /> AI Enhance Summary
              </button>
            </div>

            <textarea
              rows={6}
              value={resume.summary}
              onChange={(e) => updateSummary(e.target.value)}
              placeholder="Write a concise overview of your background, technical expertise, and career accomplishments..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs leading-relaxed focus:ring-1 focus:ring-brand-500"
            />
          </div>
        )}

        {/* EXPERIENCE TAB */}
        {activeTab === 'experience' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Work Experience</h3>
                <p className="text-[11px] text-slate-500">Roles, companies, dates, and metric-backed impact bullets</p>
              </div>
              <button
                onClick={addExperience}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>

            <div className="space-y-4">
              {resume.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      #{idx + 1} {exp.position || 'Untitled Role'} — {exp.company || 'Company'}
                    </span>
                    <button
                      onClick={() => deleteExperience(exp.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Job Position
                      </label>
                      <input
                        type="text"
                        value={exp.position}
                        onChange={(e) => updateExperienceItem(exp.id, { position: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => updateExperienceItem(exp.id, { company: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Start Date
                      </label>
                      <input
                        type="text"
                        value={exp.startDate}
                        onChange={(e) => updateExperienceItem(exp.id, { startDate: e.target.value })}
                        placeholder="2023-01"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        End Date
                      </label>
                      <input
                        type="text"
                        value={exp.endDate}
                        onChange={(e) => updateExperienceItem(exp.id, { endDate: e.target.value })}
                        placeholder="Present"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                  </div>

                  {/* Bullet Points */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                        Bullet Points (One per line)
                      </label>
                      <button
                        onClick={() =>
                          openEnhancer(
                            `Improve Bullets for ${exp.position}`,
                            exp.bulletPoints.join('\n'),
                            (improved) =>
                              updateExperienceItem(exp.id, {
                                bulletPoints: improved.split('\n').filter((l) => l.trim().length > 0),
                              })
                          )
                        }
                        className="text-[10px] font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
                      >
                        <Wand2 className="w-3 h-3" /> AI Improve Bullets
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={exp.bulletPoints.join('\n')}
                      onChange={(e) =>
                        updateExperienceItem(exp.id, {
                          bulletPoints: e.target.value.split('\n'),
                        })
                      }
                      placeholder="• Engineered real-time event pipeline with React..."
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EDUCATION TAB */}
        {activeTab === 'education' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Education & Degrees</h3>
                <p className="text-[11px] text-slate-500">Colleges, universities, degrees, and GPA highlights</p>
              </div>
              <button
                onClick={addEducation}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Education
              </button>
            </div>

            <div className="space-y-4">
              {resume.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      #{idx + 1} {edu.degree || 'Degree'} — {edu.institution || 'University'}
                    </span>
                    <button onClick={() => deleteEducation(edu.id)} className="text-slate-400 hover:text-rose-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Degree / Program
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => updateEducationItem(edu.id, { degree: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Institution / University
                      </label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => updateEducationItem(edu.id, { institution: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Start - End Date
                      </label>
                      <input
                        type="text"
                        value={`${edu.startDate} - ${edu.endDate}`}
                        onChange={(e) => {
                          const parts = e.target.value.split('-');
                          updateEducationItem(edu.id, {
                            startDate: parts[0]?.trim() || '',
                            endDate: parts[1]?.trim() || '',
                          });
                        }}
                        placeholder="2020 - 2024"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        GPA / Grade
                      </label>
                      <input
                        type="text"
                        value={edu.gpa || ''}
                        onChange={(e) => updateEducationItem(edu.id, { gpa: e.target.value })}
                        placeholder="3.85 / 4.0"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Projects</h3>
                <p className="text-[11px] text-slate-500">Key technical and personal projects</p>
              </div>
              <button
                onClick={addProject}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Project
              </button>
            </div>

            <div className="space-y-4">
              {resume.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      #{idx + 1} {proj.title || 'Untitled Project'}
                    </span>
                    <button onClick={() => deleteProject(proj.id)} className="text-slate-400 hover:text-rose-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Project Title
                      </label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => updateProjectItem(proj.id, { title: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Tech Stack (comma separated)
                      </label>
                      <input
                        type="text"
                        value={proj.techStack.join(', ')}
                        onChange={(e) =>
                          updateProjectItem(proj.id, {
                            techStack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Brief Description
                    </label>
                    <input
                      type="text"
                      value={proj.description || ''}
                      onChange={(e) => updateProjectItem(proj.id, { description: e.target.value })}
                      placeholder="An AI-powered developer tool that automatically detects security vulnerabilities..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400">
                        Bullet Points
                      </label>
                      <button
                        onClick={() =>
                          openEnhancer(
                            `Improve Project Bullets: ${proj.title}`,
                            (proj.bulletPoints || []).join('\n'),
                            (improved) =>
                              updateProjectItem(proj.id, {
                                bulletPoints: improved.split('\n').filter((l) => l.trim().length > 0),
                              })
                          )
                        }
                        className="text-[10px] font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
                      >
                        <Wand2 className="w-3 h-3" /> AI Improve
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={(proj.bulletPoints || []).join('\n')}
                      onChange={(e) =>
                        updateProjectItem(proj.id, {
                          bulletPoints: e.target.value.split('\n'),
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SKILLS TAB */}
        {activeTab === 'skills' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Skills & Competencies</h3>
                <p className="text-[11px] text-slate-500">Categorized skills (Languages, Frameworks, Cloud, Tools)</p>
              </div>
              <button
                onClick={addSkillCategory}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Category
              </button>
            </div>

            <div className="space-y-4">
              {resume.skills.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <input
                      type="text"
                      value={cat.name}
                      onChange={(e) => updateSkillCategory(cat.id, { name: e.target.value })}
                      className="font-bold text-xs bg-transparent border-b border-dashed border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                    />
                    <button
                      onClick={() => deleteSkillCategory(cat.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Skills (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={cat.skills.join(', ')}
                      onChange={(e) =>
                        updateSkillCategory(cat.id, {
                          skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CERTIFICATIONS TAB */}
        {activeTab === 'certifications' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Certifications & Licenses</h3>
                <p className="text-[11px] text-slate-500">Verified credentials from accredited organizations</p>
              </div>
              <button
                onClick={addCertification}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Certification
              </button>
            </div>

            <div className="space-y-3">
              {resume.certifications.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center"
                >
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => updateCertificationItem(c.id, { name: e.target.value })}
                    placeholder="Certificate Name"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                  />
                  <input
                    type="text"
                    value={c.issuer}
                    onChange={(e) => updateCertificationItem(c.id, { issuer: e.target.value })}
                    placeholder="Issuer (e.g. AWS, Microsoft)"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={c.issueDate}
                      onChange={(e) => updateCertificationItem(c.id, { issueDate: e.target.value })}
                      placeholder="2024-01"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
                    />
                    <button
                      onClick={() => deleteCertification(c.id)}
                      className="text-slate-400 hover:text-rose-500 p-1.5 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LANGUAGES & OTHER TAB */}
        {activeTab === 'languages' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Languages</h3>
                <p className="text-[11px] text-slate-500">Spoken and written language proficiencies</p>
              </div>
              <button
                onClick={addLanguage}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Language
              </button>
            </div>

            <div className="space-y-2">
              {resume.languages.map((l) => (
                <div key={l.id} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={l.language}
                    onChange={(e) => updateLanguageItem(l.id, { language: e.target.value })}
                    placeholder="Language"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                  />
                  <select
                    value={l.proficiency}
                    onChange={(e) => updateLanguageItem(l.id, { proficiency: e.target.value as any })}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
                  >
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Proficient">Proficient</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Basic">Basic</option>
                  </select>
                  <button onClick={() => deleteLanguage(l.id)} className="text-slate-400 hover:text-rose-500 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Enhancer Dialog Modal */}
      <AIEnhancerModal
        isOpen={enhancerConfig.isOpen}
        onClose={() => setEnhancerConfig((prev) => ({ ...prev, isOpen: false }))}
        initialText={enhancerConfig.initialText}
        onApply={enhancerConfig.onApply}
        title={enhancerConfig.title}
      />
    </div>
  );
};
