import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PORTFOLIO_TEMPLATES, COLOR_PALETTES, FONT_OPTIONS } from '../../data/templateData';
import { Palette, Check, Sparkles, X, Layers, Eye, EyeOff } from 'lucide-react';
import { PortfolioSectionKey } from '../../types/portfolio';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PortfolioCustomizer: React.FC<Props> = ({ isOpen, onClose }) => {
  const { portfolio, updateCustomization, toggleSectionVisibility } = usePortfolio();
  const { customization } = portfolio;

  if (!isOpen) return null;

  const sections: { key: PortfolioSectionKey; label: string }[] = [
    { key: 'hero', label: 'Hero Banner' },
    { key: 'about', label: 'About Me & Stats' },
    { key: 'skills', label: 'Skills & Technologies' },
    { key: 'projects', label: 'Featured Projects' },
    { key: 'experience', label: 'Work Experience' },
    { key: 'education', label: 'Education & Certs' },
    { key: 'contact', label: 'Contact Form & Socials' },
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 text-xs">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-brand-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Portfolio Customization</h3>
        </div>
        <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 overflow-y-auto space-y-6 flex-1">
        {/* Template Themes */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Theme Template
          </label>
          <div className="grid grid-cols-2 gap-3">
            {PORTFOLIO_TEMPLATES.map((tmpl) => {
              const isSelected = customization.theme === tmpl.id;
              return (
                <div
                  key={tmpl.id}
                  onClick={() => updateCustomization({ theme: tmpl.id })}
                  className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-brand-500 bg-brand-50/20 dark:bg-brand-950/20 shadow-sm ring-1 ring-brand-500'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{tmpl.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-500" />}
                  </div>
                  <p className="text-[10px] text-slate-500 line-clamp-2">{tmpl.styleDescription}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Accent Colors */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Accent Color
          </label>
          <div className="flex flex-wrap gap-2 items-center">
            {COLOR_PALETTES.map((c) => (
              <button
                key={c.value}
                onClick={() => updateCustomization({ accentColor: c.value })}
                style={{ backgroundColor: c.value }}
                title={c.name}
                className={`w-7 h-7 rounded-full transition-transform ${
                  customization.accentColor === c.value ? 'scale-125 ring-2 ring-brand-500 ring-offset-2' : 'hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Typography */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Typography
          </label>
          <select
            value={customization.fontFamily}
            onChange={(e) => updateCustomization({ fontFamily: e.target.value as any })}
            className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-medium"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        {/* Section Visibility */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Visible Sections
          </label>
          <div className="space-y-2">
            {sections.map((sec) => {
              const isVisible = customization.visibleSections[sec.key] ?? true;
              return (
                <div
                  key={sec.key}
                  onClick={() => toggleSectionVisibility(sec.key)}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{sec.label}</span>
                  {isVisible ? (
                    <Eye className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
        <button
          onClick={onClose}
          className="px-5 py-2 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-sm"
        >
          Done
        </button>
      </div>
    </div>
  );
};
