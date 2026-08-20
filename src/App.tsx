import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { useResume } from './context/ResumeContext';
import { usePortfolio } from './context/PortfolioContext';

// Landing Page Components
import { Navbar } from './components/landing/Navbar';
import { Hero } from './components/landing/Hero';
import { Features } from './components/landing/Features';
import { HowItWorks } from './components/landing/HowItWorks';
import { TemplateShowcase } from './components/landing/TemplateShowcase';
import { Testimonials } from './components/landing/Testimonials';
import { Pricing } from './components/landing/Pricing';
import { FAQ } from './components/landing/FAQ';
import { Footer } from './components/landing/Footer';

// App Views
import { Dashboard } from './components/dashboard/Dashboard';
import { ResumeBuilder } from './components/resume-builder/ResumeBuilder';
import { PortfolioBuilder } from './components/portfolio-builder/PortfolioBuilder';
import { PortfolioLiveView } from './components/portfolio-builder/PortfolioLiveView';

// Modals
import { AuthModal } from './components/auth/AuthModal';
import { SettingsModal } from './components/auth/SettingsModal';

type AppView = 'landing' | 'dashboard' | 'resume-builder' | 'portfolio-builder' | 'portfolio-live';

export const App: React.FC = () => {
  const { user } = useAuth();
  const { createNewResume } = useResume();
  const { createNewPortfolio } = usePortfolio();

  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [authModalConfig, setAuthModalConfig] = useState<{ isOpen: boolean; mode: 'signin' | 'signup' }>({
    isOpen: false,
    mode: 'signin',
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const openAuth = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalConfig({ isOpen: true, mode });
  };

  const handleBuildResumeFromHero = () => {
    setCurrentView('resume-builder');
  };

  const handleCreatePortfolioFromHero = () => {
    setCurrentView('portfolio-builder');
  };

  const handleSelectResumeTemplate = (templateId: string) => {
    createNewResume('New Resume', templateId as any);
    setCurrentView('resume-builder');
  };

  const handleSelectPortfolioTemplate = (templateId: string) => {
    createNewPortfolio('My Portfolio');
    setCurrentView('portfolio-builder');
  };

  const handleNavigateHome = () => {
    if (currentView !== 'landing') {
      setCurrentView('landing');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToSection = (sectionId: string) => {
    if (currentView !== 'landing') {
      setCurrentView('landing');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white transition-colors duration-200">
      {/* 1. LANDING PAGE VIEW */}
      {currentView === 'landing' && (
        <div className="flex-1 flex flex-col">
          <Navbar
            currentView={currentView}
            onOpenAuth={openAuth}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenDashboard={() => setCurrentView('dashboard')}
            onOpenResumeBuilder={() => setCurrentView('resume-builder')}
            onOpenPortfolioBuilder={() => setCurrentView('portfolio-builder')}
            onNavigateHome={handleNavigateHome}
            onNavigateToSection={handleNavigateToSection}
          />
          <main className="flex-1">
            <Hero
              onBuildResume={handleBuildResumeFromHero}
              onCreatePortfolio={handleCreatePortfolioFromHero}
            />
            <Features />
            <TemplateShowcase
              onSelectResumeTemplate={handleSelectResumeTemplate}
              onSelectPortfolioTemplate={handleSelectPortfolioTemplate}
            />
            <HowItWorks />
            <Testimonials />
            <Pricing onSelectPlan={() => openAuth('signup')} />
            <FAQ />
          </main>
          <Footer
            onNavigateHome={handleNavigateHome}
            onNavigateToSection={handleNavigateToSection}
            onOpenResumeBuilder={() => setCurrentView('resume-builder')}
            onOpenPortfolioBuilder={() => setCurrentView('portfolio-builder')}
          />
        </div>
      )}

      {/* 2. DASHBOARD VIEW */}
      {currentView === 'dashboard' && (
        <div className="flex-1 flex flex-col">
          <Navbar
            currentView={currentView}
            onOpenAuth={openAuth}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenDashboard={() => setCurrentView('dashboard')}
            onOpenResumeBuilder={() => setCurrentView('resume-builder')}
            onOpenPortfolioBuilder={() => setCurrentView('portfolio-builder')}
            onNavigateHome={handleNavigateHome}
            onNavigateToSection={handleNavigateToSection}
          />
          <main className="flex-1">
            <Dashboard
              onOpenResumeBuilder={() => setCurrentView('resume-builder')}
              onOpenPortfolioBuilder={() => setCurrentView('portfolio-builder')}
              onOpenLivePortfolio={() => setCurrentView('portfolio-live')}
            />
          </main>
          <Footer
            onNavigateHome={handleNavigateHome}
            onNavigateToSection={handleNavigateToSection}
            onOpenResumeBuilder={() => setCurrentView('resume-builder')}
            onOpenPortfolioBuilder={() => setCurrentView('portfolio-builder')}
          />
        </div>
      )}

      {/* 3. RESUME BUILDER VIEW */}
      {currentView === 'resume-builder' && (
        <ResumeBuilder onBackToDashboard={() => setCurrentView(user ? 'dashboard' : 'landing')} />
      )}

      {/* 4. PORTFOLIO BUILDER VIEW */}
      {currentView === 'portfolio-builder' && (
        <PortfolioBuilder
          onBackToDashboard={() => setCurrentView(user ? 'dashboard' : 'landing')}
          onOpenLiveView={() => setCurrentView('portfolio-live')}
        />
      )}

      {/* 5. FULLSCREEN PORTFOLIO LIVE VIEW */}
      {currentView === 'portfolio-live' && (
        <PortfolioLiveView onBack={() => setCurrentView('portfolio-builder')} />
      )}

      {/* Global Auth & Settings Modals */}
      <AuthModal
        isOpen={authModalConfig.isOpen}
        onClose={() => setAuthModalConfig((prev) => ({ ...prev, isOpen: false }))}
        initialMode={authModalConfig.mode}
      />

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
};
