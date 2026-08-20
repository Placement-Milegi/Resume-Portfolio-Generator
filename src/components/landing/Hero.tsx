import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, FileText, Globe, CheckCircle2 } from 'lucide-react';

interface Props {
  onBuildResume: () => void;
  onCreatePortfolio: () => void;
}

export const Hero: React.FC<Props> = ({ onBuildResume, onCreatePortfolio }) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-500/15 dark:bg-brand-500/20 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-purple-500/10 dark:bg-purple-500/15 blur-[100px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-8">
        {/* Top Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Gen AI Resume & Portfolio Suite 2.0</span>
        </div>

        {/* Headlines */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Your Career. <br />
            <span className="bg-gradient-to-r from-brand-500 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              Powered by AI.
            </span>
          </h1>
          <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Create professional, ATS-friendly resumes and stunning portfolios in minutes. Enter your prompt or edit manually with live A4 preview and instant PDF export.
          </p>
        </div>

        {/* Dual CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            onClick={onBuildResume}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-sm bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center justify-center gap-2.5 transition-all hover:scale-105"
          >
            <FileText className="w-4 h-4" />
            <span>Build My Resume</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onCreatePortfolio}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-sm bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 shadow-subtle flex items-center justify-center gap-2.5 transition-all hover:scale-105"
          >
            <Globe className="w-4 h-4 text-brand-500" />
            <span>Create My Portfolio</span>
          </button>
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>100% Free to Try</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-brand-500" />
            <span>ATS Score Optimized</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-500" />
            <span>No Hallucinated Data</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-500" />
            <span>High-Res A4 PDF Download</span>
          </div>
        </div>

        {/* Interactive Product Mockup Preview */}
        <div className="pt-8 relative max-w-5xl mx-auto">
          <div className="rounded-3xl p-2 bg-gradient-to-b from-slate-200/80 to-slate-300/40 dark:from-slate-800/80 dark:to-slate-900/40 shadow-2xl border border-slate-200/50 dark:border-slate-800/50">
            <div className="rounded-2xl bg-white dark:bg-slate-950 p-4 sm:p-6 overflow-hidden text-left border border-slate-200 dark:border-slate-800">
              {/* Window Bar */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold text-slate-400 ml-2">novacv.app/builder</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
                  Live Split-Screen Engine
                </span>
              </div>

              {/* Mockup Content */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* Left Prompt Simulation */}
                <div className="space-y-4 bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                    <Sparkles className="w-4 h-4 text-brand-500" />
                    <span>AI Prompt to Structured Resume</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono">
                    "Create a software developer resume for a B.Tech CSE graduate with Python, React, SQL and Azure certification..."
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-emerald-500 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Parsed into 12 sections
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">ATS Score: 94/100</span>
                  </div>
                </div>

                {/* Right Template Teaser */}
                <div className="bg-slate-50 dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="w-32 h-3.5 rounded bg-brand-500" />
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                      A4 Ready
                    </span>
                  </div>
                  <div className="w-24 h-2 rounded bg-slate-400 dark:bg-slate-600" />
                  <div className="space-y-1.5 pt-2">
                    <div className="w-full h-2 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="w-5/6 h-2 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="w-4/6 h-2 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
