import React from 'react';
import { Sparkles, Github, Twitter, Linkedin, Heart } from 'lucide-react';

interface Props {
  onNavigateHome?: () => void;
  onNavigateToSection?: (sectionId: string) => void;
  onOpenResumeBuilder?: () => void;
  onOpenPortfolioBuilder?: () => void;
}

export const Footer: React.FC<Props> = ({
  onNavigateHome,
  onNavigateToSection,
  onOpenResumeBuilder,
  onOpenPortfolioBuilder,
}) => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-12 px-4 sm:px-6 font-sans text-xs text-slate-500 dark:text-slate-400">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
        {/* Brand */}
        <div className="space-y-3">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white text-base">
              Nova<span className="text-brand-500">CV</span>
            </span>
          </button>
          <p className="leading-relaxed">
            The next-generation AI resume and portfolio suite. Built to help engineers and job seekers land top interviews.
          </p>
        </div>

        {/* Product */}
        <div className="space-y-2">
          <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">Product</h4>
          <ul className="space-y-1.5 text-left">
            <li>
              <button
                onClick={onOpenResumeBuilder}
                className="hover:text-brand-500 transition-colors"
              >
                AI Resume Generator
              </button>
            </li>
            <li>
              <button
                onClick={onOpenPortfolioBuilder}
                className="hover:text-brand-500 transition-colors"
              >
                Portfolio Builder
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigateToSection?.('templates')}
                className="hover:text-brand-500 transition-colors"
              >
                ATS Resume Scanner
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigateToSection?.('templates')}
                className="hover:text-brand-500 transition-colors"
              >
                8 Resume Templates
              </button>
            </li>
          </ul>
        </div>

        {/* Resources */}
        <div className="space-y-2">
          <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">Resources</h4>
          <ul className="space-y-1.5 text-left">
            <li>
              <button
                onClick={() => onNavigateToSection?.('how-it-works')}
                className="hover:text-brand-500 transition-colors"
              >
                How It Works
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigateToSection?.('pricing')}
                className="hover:text-brand-500 transition-colors"
              >
                Pricing Plans
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigateToSection?.('faq')}
                className="hover:text-brand-500 transition-colors"
              >
                FAQ
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigateToSection?.('features')}
                className="hover:text-brand-500 transition-colors"
              >
                Features Overview
              </button>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div className="space-y-3">
          <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">Connect</h4>
          <div className="flex items-center gap-3">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-brand-500 transition-colors">
              <Github className="w-4 h-4" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-brand-500 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-brand-500 transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px]">
        <div>© {new Date().getFullYear()} NovaCV AI. All rights reserved.</div>
        <div className="flex items-center gap-1">
          <span>Crafted with</span>
          <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
          <span>for creators & engineers worldwide</span>
        </div>
      </div>
    </footer>
  );
};
