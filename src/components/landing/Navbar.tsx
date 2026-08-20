import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Sparkles,
  Sun,
  Moon,
  LogIn,
  LogOut,
  Settings,
  LayoutDashboard,
  FileText,
  Globe,
  LayoutTemplate,
  Home,
  Menu,
  X,
} from 'lucide-react';

interface Props {
  currentView: string;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
  onOpenSettings: () => void;
  onOpenDashboard: () => void;
  onOpenResumeBuilder: () => void;
  onOpenPortfolioBuilder: () => void;
  onNavigateHome: () => void;
  onNavigateToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<Props> = ({
  currentView,
  onOpenAuth,
  onOpenSettings,
  onOpenDashboard,
  onOpenResumeBuilder,
  onOpenPortfolioBuilder,
  onNavigateHome,
  onNavigateToSection,
}) => {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    onNavigateToSection(sectionId);
    setMobileMenuOpen(false);
  };

  const handleHomeClick = () => {
    onNavigateHome();
    setMobileMenuOpen(false);
  };

  const handleResumeClick = () => {
    onOpenResumeBuilder();
    setMobileMenuOpen(false);
  };

  const handlePortfolioClick = () => {
    onOpenPortfolioBuilder();
    setMobileMenuOpen(false);
  };

  const handleDashboardClick = () => {
    onOpenDashboard();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-slate-950/85 border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 transition-colors">
      <div className="max-w-7xl mx-auto h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <button
            onClick={handleHomeClick}
            className="flex items-center gap-2.5 group text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-blue-600 flex items-center justify-center text-white shadow-glow group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white leading-none">
                Nova<span className="text-brand-500">CV</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
                AI Career Suite
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <button
              onClick={handleHomeClick}
              className={`hover:text-brand-500 transition-colors ${
                currentView === 'landing' ? 'text-brand-600 dark:text-brand-400 font-bold' : ''
              }`}
            >
              Home
            </button>
            <button
              onClick={handleResumeClick}
              className="hover:text-brand-500 transition-colors flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5 text-brand-500" />
              <span>Resume Generator</span>
            </button>
            <button
              onClick={handlePortfolioClick}
              className="hover:text-brand-500 transition-colors flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5 text-purple-500" />
              <span>Portfolio Generator</span>
            </button>
            <button
              onClick={() => handleNavClick('templates')}
              className="hover:text-brand-500 transition-colors"
            >
              Templates
            </button>
            <button
              onClick={() => handleNavClick('features')}
              className="hover:text-brand-500 transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => handleNavClick('how-it-works')}
              className="hover:text-brand-500 transition-colors"
            >
              How It Works
            </button>
            <button
              onClick={() => handleNavClick('pricing')}
              className="hover:text-brand-500 transition-colors"
            >
              Pricing
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className="hover:text-brand-500 transition-colors"
            >
              FAQ
            </button>
          </nav>
        </div>

        {/* Right CTA / Auth Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Settings & AI API Keys"
          >
            <Settings className="w-4 h-4" />
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDashboardClick}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  currentView === 'dashboard'
                    ? 'bg-brand-500 text-white shadow-glow'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button
                onClick={signOut}
                title="Sign Out"
                className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('signin')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-glow transition-all hover:scale-105"
              >
                Get Started Free
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            title="Open Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden py-4 border-t border-slate-200 dark:border-slate-800 space-y-2 animate-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-2 gap-2 pb-2">
            <button
              onClick={handleResumeClick}
              className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-bold text-xs flex items-center justify-center gap-1.5 border border-brand-200 dark:border-brand-800/60"
            >
              <FileText className="w-4 h-4" /> Resume Builder
            </button>
            <button
              onClick={handlePortfolioClick}
              className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 font-bold text-xs flex items-center justify-center gap-1.5 border border-purple-200 dark:border-purple-800/60"
            >
              <Globe className="w-4 h-4" /> Portfolio Builder
            </button>
          </div>

          <div className="flex flex-col space-y-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <button
              onClick={handleHomeClick}
              className="text-left py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick('templates')}
              className="text-left py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Templates
            </button>
            <button
              onClick={() => handleNavClick('features')}
              className="text-left py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Features
            </button>
            <button
              onClick={() => handleNavClick('how-it-works')}
              className="text-left py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              How It Works
            </button>
            <button
              onClick={() => handleNavClick('pricing')}
              className="text-left py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Pricing
            </button>
            <button
              onClick={() => handleNavClick('faq')}
              className="text-left py-2 px-3 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              FAQ
            </button>

            {!user && (
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => {
                    onOpenAuth('signin');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 rounded-xl text-center font-bold bg-slate-100 dark:bg-slate-800"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    onOpenAuth('signup');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 rounded-xl text-center font-bold bg-brand-500 text-white shadow-sm"
                >
                  Get Started Free
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
