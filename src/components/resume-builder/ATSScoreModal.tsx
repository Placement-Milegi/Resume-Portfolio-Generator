import React, { useState, useMemo } from 'react';
import { ShieldCheck, X, AlertTriangle, CheckCircle2, TrendingUp, Sparkles, FileText } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { ATSService } from '../../services/atsService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ATSScoreModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { resume } = useResume();
  const [jobDescription, setJobDescription] = useState('');

  const analysis = useMemo(() => {
    return ATSService.analyzeResume(resume, jobDescription);
  }, [resume, jobDescription]);

  if (!isOpen) return null;

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-500 stroke-emerald-500';
    if (score >= 70) return 'text-brand-500 stroke-brand-500';
    if (score >= 50) return 'text-amber-500 stroke-amber-500';
    return 'text-rose-500 stroke-rose-500';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                ATS Resume Scanner & Optimizer
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                  AI Estimate
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Analyze keyword density, action verbs, and parseability for Applicant Tracking Systems
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Top Score Summary Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 dark:bg-slate-950/60 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            {/* Circular Score Gauge */}
            <div className="flex flex-col items-center justify-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className={getScoreColor(analysis.score)}
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * analysis.score) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">{analysis.score}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">/ 100</span>
                </div>
              </div>
              <div className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                Status: <span className={getScoreColor(analysis.score).split(' ')[0]}>{analysis.overallAssessment}</span>
              </div>
            </div>

            {/* Score Breakdown Bars */}
            <div className="md:col-span-2 space-y-3 justify-center flex flex-col">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Scoring Breakdown
              </h4>

              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between font-medium text-slate-600 dark:text-slate-400 mb-1">
                    <span>Contact & Completeness</span>
                    <span>{analysis.scoreBreakdown.completeness} / 25</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-brand-500 h-full rounded-full"
                      style={{ width: `${(analysis.scoreBreakdown.completeness / 25) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-medium text-slate-600 dark:text-slate-400 mb-1">
                    <span>Action Verbs & Phrasing</span>
                    <span>{analysis.scoreBreakdown.actionVerbs} / 25</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full"
                      style={{ width: `${(analysis.scoreBreakdown.actionVerbs / 25) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-medium text-slate-600 dark:text-slate-400 mb-1">
                    <span>Quantifiable Metrics & Impact</span>
                    <span>{analysis.scoreBreakdown.quantifiableMetrics} / 25</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-500 h-full rounded-full"
                      style={{ width: `${(analysis.scoreBreakdown.quantifiableMetrics / 25) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-medium text-slate-600 dark:text-slate-400 mb-1">
                    <span>Formatting & Technical Skills</span>
                    <span>{analysis.scoreBreakdown.formattingAndClarity} / 25</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${(analysis.scoreBreakdown.formattingAndClarity / 25) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Target Job Description Matcher */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-brand-500" /> Target Job Description (Optional)
            </label>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Paste the job posting you are applying for to check keyword overlap and missing requirements.
            </p>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste job posting text here (e.g. 'Looking for a Senior React Engineer with AWS, Docker, Python and GraphQL experience')..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Keywords Match Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20 space-y-2">
              <h5 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Detected & Matched Keywords ({analysis.matchedKeywords.length})
              </h5>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {analysis.matchedKeywords.length > 0 ? (
                  analysis.matchedKeywords.map((kw, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200"
                    >
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No common keywords detected yet.</span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-500/20 space-y-2">
              <h5 className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Missing Target Keywords ({analysis.missingKeywords.length})
              </h5>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {analysis.missingKeywords.length > 0 ? (
                  analysis.missingKeywords.map((kw, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200"
                    >
                      +{kw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">
                    {jobDescription ? 'Great match! No major skills missing.' : 'Paste a job description to see missing keywords.'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Actionable Suggestions */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-500" /> Actionable Improvements
            </h4>
            <div className="space-y-2">
              {analysis.suggestions.map((sug, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                >
                  <span
                    className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-md shrink-0 mt-0.5 ${
                      sug.priority === 'high'
                        ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        : 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300'
                    }`}
                  >
                    {sug.category}
                  </span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">{sug.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-500">
          <span>ATS scores are estimates designed to maximize interview callback rates.</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-sm transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
