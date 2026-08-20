import React, { useState } from 'react';
import { useResume } from '../../context/ResumeContext';
import { ResumeEditor } from './ResumeEditor';
import { ResumePreview } from './ResumePreview';
import { AIPromptModal } from './AIPromptModal';
import { ATSScoreModal } from './ATSScoreModal';
import { TemplateSelector } from './TemplateSelector';
import { PDFService } from '../../services/pdfService';
import { StorageService } from '../../services/storageService';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  ShieldCheck,
  LayoutTemplate,
  Download,
  Printer,
  Undo2,
  Redo2,
  Save,
  FileJson,
  CheckCircle2,
  Loader2,
  ArrowLeft,
} from 'lucide-react';

interface Props {
  onBackToDashboard: () => void;
}

export const ResumeBuilder: React.FC<Props> = ({ onBackToDashboard }) => {
  const { resume, setResume, saveStatus, canUndo, canRedo, undo, redo, saveCurrentResume } = useResume();
  const { success, error } = useToast();

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [isATSModalOpen, setIsATSModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const fileName = `${resume.personal.fullName.replace(/\s+/g, '_') || 'Resume'}_CV.pdf`;
      const ok = await PDFService.downloadElementAsPDF('resume-a4-canvas', fileName);
      if (ok) {
        success('PDF Downloaded', 'Your high-resolution resume PDF is ready.');
      } else {
        error('PDF Export Failed', 'Could not generate PDF. Please try native print.');
      }
    } catch (err: any) {
      error('PDF Export Failed', err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    PDFService.triggerNativePrint();
  };

  const handleExportJSON = () => {
    StorageService.exportToJSON(resume, `${resume.title || 'resume'}.json`);
    success('JSON Exported', 'Resume data exported as JSON.');
  };

  return (
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-950 overflow-hidden font-sans">
      {/* Top Header Bar */}
      <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between z-30 shrink-0">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={resume.title}
              onChange={(e) => setResume((prev) => ({ ...prev, title: e.target.value }))}
              className="font-bold text-sm text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-brand-500 focus:outline-none px-1 py-0.5 max-w-[200px] sm:max-w-xs"
            />

            {/* Save indicator */}
            <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400">
              {saveStatus === 'saving' ? (
                <span className="flex items-center gap-1 text-amber-500">
                  <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                </span>
              ) : (
                <span className="flex items-center gap-1 text-emerald-500">
                  <CheckCircle2 className="w-3 h-3" /> Saved
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Undo / Redo & Mobile Tabs */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              className="p-1 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              className="p-1 rounded text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 disabled:opacity-30"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="flex md:hidden bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setMobileTab('edit')}
              className={`px-3 py-1 rounded-lg ${
                mobileTab === 'edit'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Edit
            </button>
            <button
              onClick={() => setMobileTab('preview')}
              className={`px-3 py-1 rounded-lg ${
                mobileTab === 'preview'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Preview
            </button>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          {/* AI Prompt Button */}
          <button
            onClick={() => setIsPromptModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-500/10 hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Builder</span>
          </button>

          {/* ATS Checker Button */}
          <button
            onClick={() => setIsATSModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ATS Check</span>
          </button>

          {/* Template Switcher */}
          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Templates</span>
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            title="Print Resume"
            className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hidden sm:flex items-center"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>

          {/* Download PDF Button */}
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow flex items-center gap-1.5 transition-all hover:scale-105 disabled:opacity-50"
          >
            {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>Download PDF</span>
          </button>
        </div>
      </header>

      {/* Main Split Screen Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Editor (Visible on desktop or when mobileTab === 'edit') */}
        <div
          className={`w-full md:w-1/2 lg:w-5/12 h-full border-r border-slate-200 dark:border-slate-800 overflow-hidden ${
            mobileTab === 'edit' ? 'block' : 'hidden md:block'
          }`}
        >
          <ResumeEditor />
        </div>

        {/* Right: Live A4 Preview (Visible on desktop or when mobileTab === 'preview') */}
        <div
          className={`w-full md:w-1/2 lg:w-7/12 h-full overflow-hidden ${
            mobileTab === 'preview' ? 'block' : 'hidden md:block'
          }`}
        >
          <ResumePreview />
        </div>
      </div>

      {/* Modals */}
      <AIPromptModal isOpen={isPromptModalOpen} onClose={() => setIsPromptModalOpen(false)} />
      <ATSScoreModal isOpen={isATSModalOpen} onClose={() => setIsATSModalOpen(false)} />
      <TemplateSelector isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} />
    </div>
  );
};
