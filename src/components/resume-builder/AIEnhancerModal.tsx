import React, { useState } from 'react';
import { Sparkles, X, Check, Wand2, RefreshCw, Copy } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { useToast } from '../../context/ToastContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialText: string;
  onApply: (improvedText: string) => void;
  title?: string;
  context?: { role?: string; tech?: string[] };
}

export const AIEnhancerModal: React.FC<Props> = ({
  isOpen,
  onClose,
  initialText,
  onApply,
  title = 'AI Content Enhancer',
  context,
}) => {
  const [inputText, setInputText] = useState(initialText);
  const [enhancedText, setEnhancedText] = useState('');
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const { success, error } = useToast();

  React.useEffect(() => {
    setInputText(initialText);
    setEnhancedText('');
  }, [initialText, isOpen]);

  if (!isOpen) return null;

  const handleAction = async (action: any, label: string) => {
    setLoadingAction(label);
    try {
      const result = await aiService.enhanceText(inputText, action, context);
      setEnhancedText(result);
      success('Enhanced', `${label} applied successfully.`);
    } catch (err: any) {
      error('Enhancement Failed', err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const actions = [
    { id: 'make-ats', label: 'Make ATS Friendly', desc: 'Optimize formatting and strong keywords' },
    { id: 'add-metrics', label: 'Add Metrics & Impact', desc: 'Add realistic quantifiable achievements' },
    { id: 'action-verbs', label: 'Use Power Action Verbs', desc: 'Start lines with high-impact power verbs' },
    { id: 'fix-grammar', label: 'Fix Grammar & Typos', desc: 'Clean punctuation, casing, and grammar' },
    { id: 'professional', label: 'Make More Professional', desc: 'Elevate tone for recruiters' },
    { id: 'shorten', label: 'Shorten & Condense', desc: 'Cut fluff and improve conciseness' },
    { id: 'expand', label: 'Expand Details', desc: 'Add depth and descriptive scope' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enhance your resume text while strictly preserving accuracy
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Action Chips */}
          <div className="flex flex-wrap gap-2">
            {actions.map((act) => (
              <button
                key={act.id}
                onClick={() => handleAction(act.id, act.label)}
                disabled={!!loadingAction}
                className={`text-xs px-3 py-1.5 rounded-xl font-semibold border transition-all flex items-center gap-1.5 ${
                  loadingAction === act.label
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400'
                }`}
              >
                {loadingAction === act.label && <RefreshCw className="w-3 h-3 animate-spin" />}
                {act.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Original */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Original Text
              </label>
              <textarea
                rows={7}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            {/* Enhanced Result */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-brand-600 dark:text-brand-400">
                  AI Enhanced Output
                </label>
                {enhancedText && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(enhancedText);
                      success('Copied to clipboard');
                    }}
                    className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                )}
              </div>
              <textarea
                rows={7}
                value={enhancedText}
                onChange={(e) => setEnhancedText(e.target.value)}
                placeholder="Click any AI action above to see improved output here..."
                className="w-full p-3 rounded-xl border border-brand-500/30 bg-brand-50/20 dark:bg-brand-950/20 text-slate-900 dark:text-white text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (enhancedText) onApply(enhancedText);
              onClose();
            }}
            disabled={!enhancedText}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center gap-1.5 transition-all disabled:opacity-40"
          >
            <Check className="w-4 h-4" /> Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};
