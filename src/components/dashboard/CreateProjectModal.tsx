import React, { useState } from 'react';
import { Sparkles, FileText, Globe, X, ArrowRight } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { usePortfolio } from '../../context/PortfolioContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectResume: () => void;
  onSelectPortfolio: () => void;
  initialType?: 'resume' | 'portfolio';
}

export const CreateProjectModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSelectResume,
  onSelectPortfolio,
  initialType = 'resume',
}) => {
  const [projectType, setProjectType] = useState<'resume' | 'portfolio'>(initialType);
  const [title, setTitle] = useState('');
  const { createNewResume } = useResume();
  const { createNewPortfolio } = usePortfolio();

  if (!isOpen) return null;

  const handleCreate = () => {
    if (projectType === 'resume') {
      createNewResume(title || 'Untitled Resume');
      onSelectResume();
    } else {
      createNewPortfolio(title || 'My Portfolio');
      onSelectPortfolio();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden text-xs">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Project</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setProjectType('resume')}
              className={`p-4 rounded-2xl border-2 text-left transition-all ${
                projectType === 'resume'
                  ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 ring-1 ring-brand-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <FileText className="w-5 h-5 text-brand-500 mb-2" />
              <div className="font-bold text-slate-900 dark:text-white text-xs">AI Resume</div>
              <div className="text-[11px] text-slate-500 mt-0.5">8 templates, ATS scoring, PDF download</div>
            </button>

            <button
              type="button"
              onClick={() => setProjectType('portfolio')}
              className={`p-4 rounded-2xl border-2 text-left transition-all ${
                projectType === 'portfolio'
                  ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 ring-1 ring-brand-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <Globe className="w-5 h-5 text-brand-500 mb-2" />
              <div className="font-bold text-slate-900 dark:text-white text-xs">AI Portfolio</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Custom themes, live preview & HTML export</div>
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Project Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={projectType === 'resume' ? 'e.g. Software Engineer Resume' : 'e.g. Sarthak Portfolio'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="px-5 py-2 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center gap-1.5"
          >
            <span>Create & Edit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
