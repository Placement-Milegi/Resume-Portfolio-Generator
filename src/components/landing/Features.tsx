import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  LayoutTemplate,
  Download,
  Globe,
  Sliders,
  FileCode,
  Zap,
  Lock,
} from 'lucide-react';

export const Features: React.FC = () => {
  const features = [
    {
      icon: Sparkles,
      title: 'Prompt-to-Resume AI',
      description: 'Enter a single prompt or paste your background. Our AI structures everything into standard sections with zero hallucinated data.',
      badge: 'Core Feature',
    },
    {
      icon: ShieldCheck,
      title: 'Real-time ATS Scoring',
      description: 'Instant feedback on parseability, action verbs, and quantifiable metrics with target job description keyword matching.',
      badge: '98%+ Pass Rate',
    },
    {
      icon: LayoutTemplate,
      title: '8 Professional Templates',
      description: 'Switch between Modern, Minimal, ATS-Friendly, Developer, Creative, Student, and Executive designs without losing data.',
    },
    {
      icon: Globe,
      title: 'AI Portfolio Builder',
      description: 'Generate responsive portfolio websites with live device frames (Desktop/Tablet/Mobile), interactive project cards, and contact forms.',
      badge: 'Full Website',
    },
    {
      icon: Download,
      title: 'High-Res A4 PDF & HTML',
      description: 'Download pixel-perfect, selectable-text A4 PDFs for job applications and export self-contained HTML for your portfolio.',
    },
    {
      icon: Sliders,
      title: 'Deep Customization',
      description: 'Customize fonts, font sizes, line spacing, section order, color palettes, and profile photos with instant live previews.',
    },
  ];

  return (
    <section id="features" className="py-20 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Engineered For Success
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Everything you need to land your dream job
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            A complete career platform combining structured AI generation, ATS compliance, and web portfolios.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-subtle hover:shadow-premium hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="p-3 rounded-2xl bg-brand-50 dark:bg-brand-950 text-brand-500">
                      <Icon className="w-5 h-5" />
                    </div>
                    {feat.badge && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                        {feat.badge}
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{feat.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{feat.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
