import React from 'react';
import { MessageSquare, Sliders, Download, CheckCircle2 } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      icon: MessageSquare,
      title: 'Prompt or Enter Info',
      description: 'Describe your background, degree, target role, and skills in plain English. The AI parses it into structured sections instantly.',
    },
    {
      step: '02',
      icon: Sliders,
      title: 'Customize & ATS Check',
      description: 'Fine-tune bullet points, select from 8 templates, run the real-time ATS scanner, and polish phrasing with one click.',
    },
    {
      step: '03',
      icon: Download,
      title: 'Export PDF & Publish',
      description: 'Download your high-resolution A4 resume PDF and export your standalone responsive portfolio website ready for recruiters.',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-12 font-sans">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Simple 3-Step Process
        </h2>
        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          How NovaCV Works
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          From an idea or prompt to a finished, ATS-optimized application in under 3 minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={idx}
              className="relative bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-subtle flex flex-col justify-between space-y-6"
            >
              <div className="flex justify-between items-center">
                <span className="text-4xl font-black text-slate-200 dark:text-slate-800">{s.step}</span>
                <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-500">
                  <Icon className="w-6 h-6" />
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{s.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
