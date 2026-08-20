import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PortfolioTemplateRenderer } from './templates/PortfolioTemplateRenderer';

interface Props {
  device: 'desktop' | 'tablet' | 'mobile';
}

export const PortfolioPreview: React.FC<Props> = ({ device }) => {
  const { portfolio } = usePortfolio();

  const getFrameWidth = () => {
    switch (device) {
      case 'mobile':
        return 'w-[375px] max-w-full';
      case 'tablet':
        return 'w-[768px] max-w-full';
      case 'desktop':
      default:
        return 'w-full';
    }
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-slate-900 flex justify-center p-4 sm:p-6">
      <div
        className={`${getFrameWidth()} transition-all duration-300 rounded-2xl shadow-2xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col`}
      >
        {/* Device Frame Header */}
        {device !== 'desktop' && (
          <div className="h-6 bg-slate-900 border-b border-slate-800 flex items-center justify-center relative shrink-0">
            <div className="w-12 h-1 bg-slate-700 rounded-full" />
          </div>
        )}

        {/* Live Portfolio Render */}
        <div id="portfolio-render-target" className="flex-1 overflow-y-auto">
          <PortfolioTemplateRenderer data={portfolio} />
        </div>
      </div>
    </div>
  );
};
