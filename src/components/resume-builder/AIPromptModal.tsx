import React, { useState } from 'react';
import { Sparkles, X, Wand2, RefreshCw, Trash2, Check } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { useResume } from '../../context/ResumeContext';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_PROMPTS = [
  'Create a professional software developer resume. I am a B.Tech CSE student with Python, Java, SQL and React skills. I have completed an Azure certification and built 3 projects.',
  'Senior Fullstack Engineer with 5 years experience in React, TypeScript, Node.js, and AWS. Led a team of 6 engineers, reduced latency by 40%, and architected microservices.',
  'Data Scientist and ML Engineer proficient in Python, PyTorch, TensorFlow, SQL, and Pandas. Built an NLP sentiment classifier and published a research paper.',
  'Product Manager with background in SaaS analytics, user retention strategies, Agile sprint planning, and cross-functional leadership.',
];

export const AIPromptModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const { applyAIGeneratedData, resume } = useResume();
  const { error } = useToast();

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const generated = await aiService.generateResumeFromPrompt(prompt);
      applyAIGeneratedData(generated);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      onClose();
    } catch (err: any) {
      error('AI Generation Failed', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImproveExisting = async () => {
    setLoading(true);
    try {
      const contextSummary = `${resume.personal.jobTitle} with skills: ${resume.skills.map((s) => s.skills.join(', ')).join(', ')}`;
      const generated = await aiService.generateResumeFromPrompt(
        `Improve and polish this resume profile for: ${contextSummary}. ${prompt || ''}`
      );
      applyAIGeneratedData(generated);
      confetti({ particleCount: 50, spread: 50 });
      onClose();
    } catch (err: any) {
      error('Improvement Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Resume Builder</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Describe your background, skills, or target role in plain English
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Enter your prompt or raw background
            </label>
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Create a professional software developer resume. I am a B.Tech CSE student with Python, Java, SQL and React skills. I have completed an Azure certification and built 3 projects..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 leading-relaxed"
            />
          </div>

          {/* Sample Prompts Chips */}
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Or try one of these examples:
            </div>
            <div className="space-y-1.5">
              {SAMPLE_PROMPTS.map((sp, idx) => (
                <button
                  key={idx}
                  onClick={() => setPrompt(sp)}
                  className="w-full text-left text-xs p-2 rounded-lg bg-slate-100 dark:bg-slate-800/60 hover:bg-brand-50 dark:hover:bg-brand-950/40 text-slate-700 dark:text-slate-300 transition-colors truncate block"
                >
                  "{sp}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setPrompt('')}
            disabled={!prompt || loading}
            className="text-xs text-slate-500 hover:text-rose-500 flex items-center gap-1 font-medium transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleImproveExisting}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Improve Existing Info
            </button>

            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || loading}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Generating Structured Data...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" /> Generate with AI
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
