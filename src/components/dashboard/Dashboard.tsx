import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useResume } from '../../context/ResumeContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { StorageService } from '../../services/storageService';
import { PDFService } from '../../services/pdfService';
import { useToast } from '../../context/ToastContext';
import { CreateProjectModal } from './CreateProjectModal';
import {
  FileText,
  Globe,
  Plus,
  Copy,
  Trash2,
  Edit3,
  Download,
  FileJson,
  Sparkles,
  ShieldCheck,
  MoreVertical,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { ResumeData } from '../../types/resume';
import { PortfolioData } from '../../types/portfolio';

interface Props {
  onOpenResumeBuilder: () => void;
  onOpenPortfolioBuilder: () => void;
  onOpenLivePortfolio: () => void;
}

export const Dashboard: React.FC<Props> = ({
  onOpenResumeBuilder,
  onOpenPortfolioBuilder,
  onOpenLivePortfolio,
}) => {
  const { user } = useAuth();
  const { loadResume, resume: currentResume } = useResume();
  const { loadPortfolio, portfolio: currentPortfolio } = usePortfolio();
  const { success, error } = useToast();

  const [filter, setFilter] = useState<'all' | 'resume' | 'portfolio'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createInitialType, setCreateInitialType] = useState<'resume' | 'portfolio'>('resume');

  const [resumes, setResumes] = useState<ResumeData[]>(() => StorageService.getLocalResumes());
  const [portfolios, setPortfolios] = useState<PortfolioData[]>(() => StorageService.getLocalPortfolios());

  const refreshProjects = () => {
    setResumes(StorageService.getLocalResumes());
    setPortfolios(StorageService.getLocalPortfolios());
  };

  const handleEditResume = (id: string) => {
    loadResume(id);
    onOpenResumeBuilder();
  };

  const handleEditPortfolio = (id: string) => {
    loadPortfolio(id);
    onOpenPortfolioBuilder();
  };

  const handleDuplicateResume = (id: string) => {
    StorageService.duplicateResume(id);
    refreshProjects();
    success('Duplicated', 'Resume duplicated successfully.');
  };

  const handleDuplicatePortfolio = (id: string) => {
    StorageService.duplicatePortfolio(id);
    refreshProjects();
    success('Duplicated', 'Portfolio duplicated successfully.');
  };

  const handleDeleteResume = (id: string) => {
    if (resumes.length <= 1) {
      error('Cannot Delete', 'You must have at least one resume.');
      return;
    }
    StorageService.deleteResume(id);
    refreshProjects();
    success('Deleted', 'Resume deleted.');
  };

  const handleDeletePortfolio = (id: string) => {
    if (portfolios.length <= 1) {
      error('Cannot Delete', 'You must have at least one portfolio.');
      return;
    }
    StorageService.deletePortfolio(id);
    refreshProjects();
    success('Deleted', 'Portfolio deleted.');
  };

  const handleExportJSON = (data: any, name: string) => {
    StorageService.exportToJSON(data, `${name}.json`);
    success('JSON Exported', `${name}.json downloaded.`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 font-sans">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-blue-700 p-8 text-white shadow-premium">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-xs text-white">
              <Sparkles className="w-3.5 h-3.5" /> AI Powered Career Suite
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.fullName || 'Creator'}!
            </h1>
            <p className="text-sm text-blue-100 max-w-xl">
              Create and manage your ATS-friendly resumes and stunning developer portfolio websites with ease.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setCreateInitialType('resume');
                setIsCreateModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-white text-brand-700 shadow-md hover:bg-blue-50 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" /> Create Resume
            </button>
            <button
              onClick={() => {
                setCreateInitialType('portfolio');
                setIsCreateModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-brand-800/80 hover:bg-brand-900 text-white border border-white/20 shadow-md flex items-center gap-2 transition-all hover:scale-105"
            >
              <Globe className="w-4 h-4" /> Create Portfolio
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20 text-center sm:text-left">
          <div>
            <div className="text-2xl font-black">{resumes.length}</div>
            <div className="text-xs text-blue-200">Resumes Created</div>
          </div>
          <div>
            <div className="text-2xl font-black">{portfolios.length}</div>
            <div className="text-xs text-blue-200">Portfolios Active</div>
          </div>
          <div>
            <div className="text-2xl font-black">94%</div>
            <div className="text-xs text-blue-200">Avg. ATS Score</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/60 p-1 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 rounded-xl transition-all ${
              filter === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All Projects ({resumes.length + portfolios.length})
          </button>
          <button
            onClick={() => setFilter('resume')}
            className={`px-4 py-1.5 rounded-xl transition-all ${
              filter === 'resume'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Resumes ({resumes.length})
          </button>
          <button
            onClick={() => setFilter('portfolio')}
            className={`px-4 py-1.5 rounded-xl transition-all ${
              filter === 'portfolio'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Portfolios ({portfolios.length})
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* RESUMES */}
        {(filter === 'all' || filter === 'resume') &&
          resumes.map((res) => (
            <div
              key={res.id}
              className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-subtle hover:shadow-premium transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail Header */}
                <div
                  onClick={() => handleEditResume(res.id)}
                  className="h-44 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-4 cursor-pointer relative overflow-hidden group-hover:border-brand-500/40 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="w-1/2 h-3 rounded bg-slate-800 dark:bg-slate-200" />
                    <div className="w-1/3 h-2 rounded bg-brand-500" />
                    <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-2" />
                    <div className="space-y-1">
                      <div className="w-full h-1.5 rounded bg-slate-300 dark:bg-slate-700" />
                      <div className="w-5/6 h-1.5 rounded bg-slate-300 dark:bg-slate-700" />
                    </div>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-500 text-white">
                      Resume
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 text-[10px] font-semibold text-slate-500">
                    Template: {res.style.templateId}
                  </div>
                </div>

                <div className="mt-4 space-y-1">
                  <h3
                    onClick={() => handleEditResume(res.id)}
                    className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer hover:text-brand-500 transition-colors"
                  >
                    {res.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Clock className="w-3 h-3" />
                    <span>Updated {new Date(res.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <button
                  onClick={() => handleEditResume(res.id)}
                  className="px-3 py-1.5 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white flex items-center gap-1.5 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>

                <div className="flex items-center gap-1 text-slate-400">
                  <button
                    onClick={() => handleDuplicateResume(res.id)}
                    title="Duplicate Resume"
                    className="p-1.5 rounded-lg hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleExportJSON(res, res.title)}
                    title="Export JSON"
                    className="p-1.5 rounded-lg hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDeleteResume(res.id)}
                    title="Delete Resume"
                    className="p-1.5 rounded-lg hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

        {/* PORTFOLIOS */}
        {(filter === 'all' || filter === 'portfolio') &&
          portfolios.map((port) => (
            <div
              key={port.id}
              className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-subtle hover:shadow-premium transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail Header */}
                <div
                  onClick={() => handleEditPortfolio(port.id)}
                  className="h-44 rounded-2xl bg-slate-950 border border-slate-800 p-4 cursor-pointer relative overflow-hidden group-hover:border-purple-500/40 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/30 border border-purple-500/50" />
                    <div className="w-3/4 h-3 rounded bg-white" />
                    <div className="w-1/2 h-2 rounded bg-purple-400" />
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-600 text-white">
                      Portfolio
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 text-[10px] font-semibold text-slate-400">
                    Theme: {port.customization.theme}
                  </div>
                </div>

                <div className="mt-4 space-y-1">
                  <h3
                    onClick={() => handleEditPortfolio(port.id)}
                    className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer hover:text-purple-500 transition-colors"
                  >
                    {port.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Clock className="w-3 h-3" />
                    <span>Updated {new Date(port.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <button
                  onClick={() => handleEditPortfolio(port.id)}
                  className="px-3 py-1.5 rounded-xl font-bold bg-purple-600 hover:bg-purple-700 text-white flex items-center gap-1.5 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>

                <div className="flex items-center gap-1 text-slate-400">
                  <button
                    onClick={onOpenLivePortfolio}
                    title="Live View"
                    className="p-1.5 rounded-lg hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDuplicatePortfolio(port.id)}
                    title="Duplicate Portfolio"
                    className="p-1.5 rounded-lg hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDeletePortfolio(port.id)}
                    title="Delete Portfolio"
                    className="p-1.5 rounded-lg hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>

      {/* Create Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSelectResume={() => {
          refreshProjects();
          onOpenResumeBuilder();
        }}
        onSelectPortfolio={() => {
          refreshProjects();
          onOpenPortfolioBuilder();
        }}
        initialType={createInitialType}
      />
    </div>
  );
};
