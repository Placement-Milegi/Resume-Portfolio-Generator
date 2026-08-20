import React, { useState } from 'react';
import { aiService, AIConfig } from '../../services/aiService';
import { getSupabaseConfig, saveSupabaseConfig } from '../../services/supabaseClient';
import { useToast } from '../../context/ToastContext';
import { Settings, Key, Database, X, Check, Sparkles, Shield, Cpu } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { success } = useToast();

  const [aiConfig, setAiConfig] = useState<AIConfig>(() => aiService.getConfig());
  const [supabaseConfig, setSupabaseConfigState] = useState(() => getSupabaseConfig());

  if (!isOpen) return null;

  const handleSave = () => {
    aiService.saveConfig(aiConfig);
    saveSupabaseConfig(supabaseConfig);
    success('Settings Saved', 'AI provider and database preferences updated.');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden text-xs">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-500">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Application Settings</h3>
              <p className="text-[11px] text-slate-500">Configure AI models, API keys, and Supabase database</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* AI Provider Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-xs">
              <Cpu className="w-4 h-4 text-brand-500" />
              <span>AI Provider & Intelligence Engine</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAiConfig({ ...aiConfig, provider: 'local' })}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  aiConfig.provider === 'local'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 font-bold ring-1 ring-brand-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="font-bold">Smart Local NLP</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Zero API key needed</div>
              </button>

              <button
                type="button"
                onClick={() => setAiConfig({ ...aiConfig, provider: 'gemini' })}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  aiConfig.provider === 'gemini'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 font-bold ring-1 ring-brand-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="font-bold">Google Gemini</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Flash 1.5 / 2.0</div>
              </button>

              <button
                type="button"
                onClick={() => setAiConfig({ ...aiConfig, provider: 'openai' })}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  aiConfig.provider === 'openai'
                    ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400 font-bold ring-1 ring-brand-500'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="font-bold">OpenAI GPT-4o</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Custom API Key</div>
              </button>
            </div>

            {aiConfig.provider !== 'local' && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {aiConfig.provider === 'gemini' ? 'Gemini API Key' : 'OpenAI API Key'}
                  </label>
                  <input
                    type="password"
                    value={aiConfig.apiKey || ''}
                    onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
                    placeholder={aiConfig.provider === 'gemini' ? 'AIzaSy...' : 'sk-...'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Your key is stored securely in your browser's local storage and used directly.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Supabase Section */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-xs">
              <Database className="w-4 h-4 text-brand-500" />
              <span>Supabase Cloud Sync (Optional)</span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Supabase Project URL
              </label>
              <input
                type="text"
                value={supabaseConfig.url || ''}
                onChange={(e) => setSupabaseConfigState({ ...supabaseConfig, url: e.target.value })}
                placeholder="https://xyz.supabase.co"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Supabase Anon Key
              </label>
              <input
                type="password"
                value={supabaseConfig.anonKey || ''}
                onChange={(e) => setSupabaseConfigState({ ...supabaseConfig, anonKey: e.target.value })}
                placeholder="eyJhbGciOi..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-sm flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
