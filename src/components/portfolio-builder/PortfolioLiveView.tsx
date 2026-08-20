import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PortfolioTemplateRenderer } from './templates/PortfolioTemplateRenderer';
import { ArrowLeft } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export const PortfolioLiveView: React.FC<Props> = ({ onBack }) => {
  const { portfolio } = usePortfolio();

  return (
    <div className="relative w-full min-h-screen bg-slate-950">
      {/* Floating Back to Editor Button */}
      <div className="fixed top-4 left-4 z-50">
        <button
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-850 text-white border border-slate-700 shadow-xl backdrop-blur-md flex items-center gap-2 text-xs font-bold transition-transform hover:scale-105"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Editor
        </button>
      </div>

      <PortfolioTemplateRenderer data={portfolio} isStandalone={true} />
    </div>
  );
};
