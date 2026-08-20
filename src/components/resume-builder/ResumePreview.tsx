import React, { useState } from 'react';
import { useResume } from '../../context/ResumeContext';
import { ResumeTemplateRenderer } from './templates/ResumeTemplateRenderer';
import { COLOR_PALETTES, FONT_OPTIONS } from '../../data/templateData';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Palette,
  Type,
  AlignLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sliders,
} from 'lucide-react';
import { ResumeStyle } from '../../types/resume';

export const ResumePreview: React.FC = () => {
  const { resume, updateStyle } = useResume();
  const [zoom, setZoom] = useState<number>(0.9);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showStyleSettings, setShowStyleSettings] = useState<boolean>(false);

  const handleZoomIn = () => setZoom((prev) => Math.min(1.5, prev + 0.1));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.5, prev - 0.1));
  const handleResetZoom = () => setZoom(0.9);

  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs">
        {/* Style Controls Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowStyleSettings(!showStyleSettings)}
            className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1.5 transition-colors ${
              showStyleSettings
                ? 'bg-brand-500 text-white border-brand-500'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" /> Style & Colors
          </button>
        </div>

        {/* Zoom & Screen Controls */}
        <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleResetZoom}
            className="px-2 py-0.5 text-[11px] font-semibold hover:text-slate-900 dark:hover:text-white"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-3.5 bg-slate-300 dark:bg-slate-600 mx-1" />

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
            className="p-1 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Style Settings Bar */}
      {showStyleSettings && (
        <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-in slide-in-from-top-2 duration-150 text-xs">
          {/* Accent Colors */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">
              Accent Color
            </label>
            <div className="flex flex-wrap gap-1.5 items-center">
              {COLOR_PALETTES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => updateStyle({ accentColor: c.value })}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    resume.style.accentColor === c.value ? 'scale-125 ring-2 ring-brand-500 ring-offset-1' : 'hover:scale-110'
                  }`}
                />
              ))}
              <input
                type="color"
                value={resume.style.accentColor}
                onChange={(e) => updateStyle({ accentColor: e.target.value })}
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0 ml-1"
                title="Custom Color"
              />
            </div>
          </div>

          {/* Typography */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">
              Font Family
            </label>
            <select
              value={resume.style.fontFamily}
              onChange={(e) => updateStyle({ fontFamily: e.target.value as any })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sizing & Spacing */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase">
              Spacing & Details
            </label>
            <div className="flex items-center gap-3 pt-1">
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={resume.style.showPhoto}
                  onChange={(e) => updateStyle({ showPhoto: e.target.checked })}
                  className="rounded text-brand-500"
                />
                <span>Photo</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={resume.style.showIcons}
                  onChange={(e) => updateStyle({ showIcons: e.target.checked })}
                  className="rounded text-brand-500"
                />
                <span>Icons</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Live A4 Canvas Container */}
      <div
        className={`flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start transition-all ${
          isFullscreen ? 'fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md p-10' : ''
        }`}
      >
        {isFullscreen && (
          <button
            onClick={() => setIsFullscreen(false)}
            className="fixed top-6 right-6 z-50 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white hover:bg-slate-800"
          >
            <Minimize2 className="w-5 h-5" />
          </button>
        )}

        {/* Exact A4 Standard Page Wrapper */}
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: 'transform 0.15s ease-out',
            width: '210mm',
            minHeight: '297mm',
          }}
          className="shadow-2xl rounded-sm overflow-hidden bg-white text-slate-900 mb-12"
        >
          <div id="resume-a4-canvas" className="w-full bg-white min-h-[297mm]">
            <ResumeTemplateRenderer data={resume} />
          </div>
        </div>
      </div>
    </div>
  );
};
