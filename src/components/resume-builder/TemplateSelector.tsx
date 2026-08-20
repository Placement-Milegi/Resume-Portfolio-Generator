import React from 'react';
import { RESUME_TEMPLATES } from '../../data/templateData';
import { useResume } from '../../context/ResumeContext';
import { Check, Sparkles, X } from 'lucide-react';
import { ResumeStyle } from '../../types/resume';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateSelector: React.FC<Props> = ({ isOpen, onClose }) => {
  const { resume, updateStyle } = useResume();
  const currentTemplate = resume.style.templateId;

  if (!isOpen) return null;

  const handleSelect = (templateId: ResumeStyle['templateId']) => {
    updateStyle({ templateId });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Select Resume Template
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                (Switch anytime without losing any information)
              </span>
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Templates Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 flex-1">
          {RESUME_TEMPLATES.map((tmpl) => {
            const isSelected = currentTemplate === tmpl.id;

            return (
              <div
                key={tmpl.id}
                onClick={() => handleSelect(tmpl.id)}
                className={`group cursor-pointer rounded-2xl border-2 p-3 transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 shadow-md ring-2 ring-brand-500/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-950/50'
                }`}
              >
                {/* Mockup Preview Card */}
                <div className="h-36 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-2.5 flex flex-col justify-between overflow-hidden relative shadow-2xs">
                  {tmpl.badge && (
                    <span className="absolute top-2 right-2 text-[8px] font-bold px-1.5 py-0.5 rounded bg-brand-500 text-white shadow-xs">
                      {tmpl.badge}
                    </span>
                  )}

                  {/* Abstract layout lines representing the template */}
                  <div className="space-y-1.5">
                    <div className="w-1/2 h-2.5 rounded bg-slate-800 dark:bg-slate-300" />
                    <div className="w-1/3 h-1.5 rounded bg-slate-400 dark:bg-slate-600" />
                    <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-1" />
                    <div className="space-y-1">
                      <div className="w-full h-1.5 rounded bg-slate-300 dark:bg-slate-700" />
                      <div className="w-4/5 h-1.5 rounded bg-slate-300 dark:bg-slate-700" />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>ATS: {tmpl.atsScore}%</span>
                    <span className="text-slate-400">{tmpl.category}</span>
                  </div>

                  {isSelected && (
                    <div className="absolute inset-0 bg-brand-500/10 flex items-center justify-center backdrop-blur-2xs">
                      <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-lg">
                        <Check className="w-5 h-5" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{tmpl.name}</h4>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400">Active</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug">
                    {tmpl.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-sm transition-colors"
          >
            Apply Template
          </button>
        </div>
      </div>
    </div>
  );
};
