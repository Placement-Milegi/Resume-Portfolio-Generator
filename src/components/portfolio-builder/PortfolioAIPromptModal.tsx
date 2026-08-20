import React, { useState } from 'react';
import { Sparkles, X, Wand2, RefreshCw, Trash2 } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_PORTFOLIO_PROMPTS = [
  'Create a portfolio for a B.Tech CSE student interested in AI, ML and web development. Highlight 3 projects, hackathon achievements, and skills in Python, React, and PyTorch.',
  'Portfolio for a Senior Fullstack Engineer specializing in Next.js, Node.js, GraphQL, and cloud distributed architectures with 10k+ stars on GitHub.',
  'Portfolio for a UI/UX Designer & Frontend Developer with modern interactive web apps, design systems, and animations.',
  'Developer portfolio with a terminal code aesthetic highlighting DevOps, Kubernetes, Go, and Linux automation tools.',
];

export const PortfolioAIPromptModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const { applyAIGeneratedPortfolio } = usePortfolio();
  const { error } = useToast();

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const generated = await aiService.generatePortfolioFromPrompt(prompt);
      applyAIGeneratedPortfolio(generated);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      onClose();
    } catch (err: any) {
      error('AI Portfolio Generation Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Portfolio Builder</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Describe your specialty, target roles, and highlights to build a complete portfolio
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Portfolio Prompt
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Create a portfolio for a B.Tech CSE student interested in AI, ML and web development..."
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs leading-relaxed focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Example Prompts:</div>
            <div className="space-y-1.5">
              {SAMPLE_PORTFOLIO_PROMPTS.map((sp, idx) => (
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

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <button
            onClick={() => setPrompt('')}
            disabled={!prompt}
            className="text-xs text-slate-500 hover:text-rose-500 flex items-center gap-1 font-medium disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || loading}
            className="px-6 py-2.5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>Generate Portfolio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
