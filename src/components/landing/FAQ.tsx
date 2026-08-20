import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export const FAQ: React.FC = () => {
  const faqs = [
    {
      q: 'How does the AI Resume Generator work?',
      a: 'You can enter a natural language prompt describing your education, skills, and projects, or enter them manually. The AI processes your prompt into structured JSON resume fields without inventing fake companies or qualifications.',
    },
    {
      q: 'Will my resume pass Applicant Tracking Systems (ATS)?',
      a: 'Yes! Our ATS Friendly templates and live ATS scanner are engineered to follow standard ATS formatting rules: standard header hierarchies, clear section names, parseable fonts, and high-impact action verbs.',
    },
    {
      q: 'Can I switch templates without losing my information?',
      a: 'Absolutely. Your resume and portfolio data is decoupled from visual styling. You can switch between any of our 8 resume templates or 4 portfolio themes with a single click, and all your content will be preserved.',
    },
    {
      q: 'How do I host or share my generated portfolio?',
      a: 'You can preview your portfolio live across desktop, tablet, and mobile frames, export a self-contained static HTML bundle, download a portfolio PDF, or copy your public share link.',
    },
    {
      q: 'Do I need an API key to use NovaCV?',
      a: 'No! NovaCV comes with an intelligent built-in local NLP parser that works out of the box with zero setup. If you want to connect your own Google Gemini or OpenAI API keys, you can do so in Settings.',
    },
  ];

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 space-y-10 font-sans">
      <div className="text-center space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Got Questions?
        </h2>
        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Frequently Asked Questions
        </h3>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-5 text-left flex justify-between items-center gap-4 text-sm font-bold text-slate-900 dark:text-white hover:text-brand-500 transition-colors"
              >
                <span>{faq.q}</span>
                {isOpen ? <ChevronUp className="w-4 h-4 shrink-0 text-brand-500" /> : <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />}
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
