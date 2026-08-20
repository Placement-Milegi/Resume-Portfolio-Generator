import React, { useState } from 'react';
import { RESUME_TEMPLATES, PORTFOLIO_TEMPLATES } from '../../data/templateData';
import { FileText, Globe, Check, ArrowRight } from 'lucide-react';

interface Props {
  onSelectResumeTemplate: (templateId: string) => void;
  onSelectPortfolioTemplate: (templateId: string) => void;
}

export const TemplateShowcase: React.FC<Props> = ({
  onSelectResumeTemplate,
  onSelectPortfolioTemplate,
}) => {
  const [tab, setTab] = useState<'resume' | 'portfolio'>('resume');

  return (
    <section id="templates" className="py-20 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Designer Templates
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Crafted for every career level & industry
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Switch between templates instantly. All layouts are designed for ATS readability and visual elegance.
          </p>

          {/* Toggle Switch */}
          <div className="inline-flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <button
              onClick={() => setTab('resume')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                tab === 'resume'
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Resume Templates (8)
            </button>
            <button
              onClick={() => setTab('portfolio')}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                tab === 'portfolio'
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Portfolio Templates (4)
            </button>
          </div>
        </div>

        {/* Resumes Grid */}
        {tab === 'resume' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {RESUME_TEMPLATES.map((t) => (
              <div
                key={t.id}
                onClick={() => onSelectResumeTemplate(t.id)}
                className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-subtle hover:shadow-premium transition-all duration-200 flex flex-col justify-between cursor-pointer hover:border-brand-500/50"
              >
                <div className="space-y-3">
                  <div className="h-44 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-3 flex flex-col justify-between relative overflow-hidden">
                    {t.badge && (
                      <span className="absolute top-2.5 right-2.5 text-[9px] font-bold px-2 py-0.5 rounded-md bg-brand-500 text-white">
                        {t.badge}
                      </span>
                    )}

                    <div className="space-y-1.5">
                      <div className="w-1/2 h-2.5 rounded bg-slate-800 dark:bg-slate-200" />
                      <div className="w-1/3 h-1.5 rounded bg-brand-500" />
                      <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-1" />
                      <div className="space-y-1">
                        <div className="w-full h-1.5 rounded bg-slate-300 dark:bg-slate-700" />
                        <div className="w-4/5 h-1.5 rounded bg-slate-300 dark:bg-slate-700" />
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span>ATS: {t.atsScore}%</span>
                      <span>{t.category}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-brand-500 transition-colors">
                      {t.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {t.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-brand-600 dark:text-brand-400">
                  <span>Use Template</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Portfolios Grid */}
        {tab === 'portfolio' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {PORTFOLIO_TEMPLATES.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectPortfolioTemplate(p.id)}
                className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-subtle hover:shadow-premium transition-all duration-200 flex flex-col justify-between cursor-pointer hover:border-purple-500/50"
              >
                <div className="space-y-3">
                  <div className="h-44 rounded-2xl bg-slate-950 border border-slate-800 p-4 flex flex-col justify-between relative overflow-hidden">
                    {p.badge && (
                      <span className="absolute top-2.5 right-2.5 text-[9px] font-bold px-2 py-0.5 rounded-md bg-purple-600 text-white">
                        {p.badge}
                      </span>
                    )}

                    <div className="space-y-2">
                      <div className="w-8 h-8 rounded-full bg-purple-500/30 border border-purple-500/50" />
                      <div className="w-3/4 h-2.5 rounded bg-white" />
                      <div className="w-1/2 h-1.5 rounded bg-purple-400" />
                    </div>

                    <div className="text-[10px] font-bold text-slate-400 pt-2 border-t border-slate-800">
                      {p.name}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-purple-500 transition-colors">
                      {p.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400">
                  <span>Use Theme</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
