import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  User,
  Sparkles,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Cpu,
  Mail,
  Plus,
  Trash2,
  Share2,
} from 'lucide-react';

export const PortfolioEditor: React.FC = () => {
  const {
    portfolio,
    updateHero,
    updateAbout,
    updateSkills,
    addProject,
    updateProjectItem,
    deleteProject,
    addExperience,
    updateExperienceItem,
    deleteExperience,
    addEducation,
    updateEducationItem,
    deleteEducation,
    updateContact,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<string>('hero');

  const tabs = [
    { id: 'hero', label: 'Hero', icon: User },
    { id: 'about', label: 'About', icon: Sparkles },
    { id: 'skills', label: 'Skills', icon: Cpu },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 overflow-hidden text-xs">
      {/* Top Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 p-2 gap-1.5 bg-slate-50/50 dark:bg-slate-950/40 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-xl font-semibold flex items-center gap-1.5 shrink-0 transition-all ${
                activeTab === tab.id
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* HERO TAB */}
        {activeTab === 'hero' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Hero Banner Information</h3>
              <p className="text-[11px] text-slate-500">First impression headline, avatar, and call to action buttons</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={portfolio.hero.name}
                  onChange={(e) => updateHero({ name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tagline / Main Headline
                </label>
                <input
                  type="text"
                  value={portfolio.hero.tagline}
                  onChange={(e) => updateHero({ tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bio / Introduction
                </label>
                <textarea
                  rows={3}
                  value={portfolio.hero.bio}
                  onChange={(e) => updateHero({ bio: e.target.value })}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Status Badge Text
                </label>
                <input
                  type="text"
                  value={portfolio.hero.statusBadge}
                  onChange={(e) => updateHero({ statusBadge: e.target.value })}
                  placeholder="Open to full-time roles & projects"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Avatar Image URL
                </label>
                <input
                  type="text"
                  value={portfolio.hero.avatarUrl || ''}
                  onChange={(e) => updateHero({ avatarUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Primary CTA Text
                </label>
                <input
                  type="text"
                  value={portfolio.hero.primaryCtaText}
                  onChange={(e) => updateHero({ primaryCtaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Primary CTA Link
                </label>
                <input
                  type="text"
                  value={portfolio.hero.primaryCtaLink}
                  onChange={(e) => updateHero({ primaryCtaLink: e.target.value })}
                  placeholder="#projects"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === 'projects' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Portfolio Projects</h3>
                <p className="text-[11px] text-slate-500">Showcase your live apps, open source repos, and case studies</p>
              </div>
              <button
                onClick={addProject}
                className="px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Project
              </button>
            </div>

            <div className="space-y-4">
              {portfolio.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">
                      #{idx + 1} {proj.title || 'Untitled Project'}
                    </span>
                    <button onClick={() => deleteProject(proj.id)} className="text-slate-400 hover:text-rose-500 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => updateProjectItem(proj.id, { title: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Category Tag
                      </label>
                      <input
                        type="text"
                        value={proj.category}
                        onChange={(e) => updateProjectItem(proj.id, { category: e.target.value })}
                        placeholder="Web Dev / AI / Systems"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) => updateProjectItem(proj.id, { description: e.target.value })}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={proj.liveUrl || ''}
                      onChange={(e) => updateProjectItem(proj.id, { liveUrl: e.target.value })}
                      placeholder="Live Demo URL"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                    />
                    <input
                      type="text"
                      value={proj.githubUrl || ''}
                      onChange={(e) => updateProjectItem(proj.id, { githubUrl: e.target.value })}
                      placeholder="GitHub URL"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                    />
                    <input
                      type="text"
                      value={proj.imageUrl || ''}
                      onChange={(e) => updateProjectItem(proj.id, { imageUrl: e.target.value })}
                      placeholder="Cover Image URL"
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT & SOCIALS TAB */}
        {activeTab === 'contact' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Contact & Social Links</h3>
              <p className="text-[11px] text-slate-500">Enable recruiters to easily reach you</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={portfolio.contact.email}
                  onChange={(e) => updateContact({ email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  GitHub Profile Link
                </label>
                <input
                  type="text"
                  value={portfolio.contact.socials.github || ''}
                  onChange={(e) =>
                    updateContact({
                      socials: { ...portfolio.contact.socials, github: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  LinkedIn Profile Link
                </label>
                <input
                  type="text"
                  value={portfolio.contact.socials.linkedin || ''}
                  onChange={(e) =>
                    updateContact({
                      socials: { ...portfolio.contact.socials, linkedin: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  LeetCode Profile Link
                </label>
                <input
                  type="text"
                  value={portfolio.contact.socials.leetcode || ''}
                  onChange={(e) =>
                    updateContact({
                      socials: { ...portfolio.contact.socials, leetcode: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-medium"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
