import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PortfolioEditor } from './PortfolioEditor';
import { PortfolioPreview } from './PortfolioPreview';
import { PortfolioCustomizer } from './PortfolioCustomizer';
import { PortfolioAIPromptModal } from './PortfolioAIPromptModal';
import { PDFService } from '../../services/pdfService';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  Palette,
  Laptop,
  Tablet,
  Smartphone,
  Download,
  Code,
  Share2,
  ExternalLink,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Printer,
} from 'lucide-react';

interface Props {
  onBackToDashboard: () => void;
  onOpenLiveView: () => void;
}

export const PortfolioBuilder: React.FC<Props> = ({ onBackToDashboard, onOpenLiveView }) => {
  const { portfolio, setPortfolio, saveStatus } = usePortfolio();
  const { success, error } = useToast();

  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const fileName = `${portfolio.hero.name.replace(/\s+/g, '_')}_Portfolio.pdf`;
      const ok = await PDFService.downloadElementAsPDF('portfolio-render-target', fileName);
      if (ok) {
        success('Portfolio PDF Downloaded', 'Your portfolio PDF has been exported.');
      } else {
        error('PDF Failed', 'Could not render portfolio PDF.');
      }
    } catch (err: any) {
      error('PDF Failed', err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleExportHTML = () => {
    const target = document.getElementById('portfolio-render-target');
    if (!target) return;
    PDFService.exportPortfolioHTML(portfolio, target.innerHTML);
    success('HTML Exported', 'Self-contained portfolio website HTML downloaded.');
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/#portfolio-preview`;
    navigator.clipboard.writeText(url);
    success('Link Copied', 'Portfolio link copied to clipboard.');
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 overflow-hidden font-sans">
      {/* Top Header Bar */}
      <header className="h-14 bg-slate-950 border-b border-slate-800 px-4 flex items-center justify-between z-30 shrink-0">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={portfolio.title}
              onChange={(e) => setPortfolio((prev) => ({ ...prev, title: e.target.value }))}
              className="font-bold text-sm text-white bg-transparent border-b border-transparent hover:border-slate-700 focus:border-brand-500 focus:outline-none px-1 py-0.5 max-w-[180px] sm:max-w-xs"
            />
            {saveStatus === 'saving' ? (
              <span className="hidden sm:flex items-center gap-1 text-[11px] text-amber-400">
                <Loader2 className="w-3 h-3 animate-spin" /> Saving...
              </span>
            ) : (
              <span className="hidden sm:flex items-center gap-1 text-[11px] text-emerald-400">
                <CheckCircle2 className="w-3 h-3" /> Saved
              </span>
            )}
          </div>
        </div>

        {/* Center: Device Switchers */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setDevice('desktop')}
            title="Desktop View"
            className={`p-1.5 rounded-lg transition-colors ${
              device === 'desktop' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Laptop className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDevice('tablet')}
            title="Tablet View"
            className={`p-1.5 rounded-lg transition-colors ${
              device === 'tablet' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDevice('mobile')}
            title="Mobile View"
            className={`p-1.5 rounded-lg transition-colors ${
              device === 'mobile' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* AI Button */}
          <button
            onClick={() => setIsPromptModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Builder</span>
          </button>

          {/* Theme Customizer */}
          <button
            onClick={() => setIsCustomizerOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Palette className="w-3.5 h-3.5 text-brand-400" />
            <span className="hidden md:inline">Theme</span>
          </button>

          {/* Live View */}
          <button
            onClick={onOpenLiveView}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hidden sm:flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Full Preview</span>
          </button>

          {/* Export HTML */}
          <button
            onClick={handleExportHTML}
            title="Export Standalone HTML"
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hidden md:flex items-center"
          >
            <Code className="w-3.5 h-3.5" />
          </button>

          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            title="Copy Public Link"
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hidden sm:flex items-center"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Editor */}
        <div
          className={`w-full md:w-1/2 lg:w-5/12 h-full border-r border-slate-800 overflow-hidden ${
            mobileTab === 'edit' ? 'block' : 'hidden md:block'
          }`}
        >
          <PortfolioEditor />
        </div>

        {/* Right: Live Responsive Preview */}
        <div
          className={`w-full md:w-1/2 lg:w-7/12 h-full overflow-hidden ${
            mobileTab === 'preview' ? 'block' : 'hidden md:block'
          }`}
        >
          <PortfolioPreview device={device} />
        </div>
      </div>

      {/* Modals & Drawers */}
      <PortfolioCustomizer isOpen={isCustomizerOpen} onClose={() => setIsCustomizerOpen(false)} />
      <PortfolioAIPromptModal isOpen={isPromptModalOpen} onClose={() => setIsPromptModalOpen(false)} />
    </div>
  );
};
