import React from 'react';
import { ResumeData } from '../../../types/resume';
import { ModernTemplate } from './ModernTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { ATSFriendlyTemplate } from './ATSFriendlyTemplate';
import { ProfessionalTemplate } from './ProfessionalTemplate';
import { CreativeTemplate } from './CreativeTemplate';
import { DeveloperTemplate } from './DeveloperTemplate';
import { StudentTemplate } from './StudentTemplate';
import { ExecutiveTemplate } from './ExecutiveTemplate';

interface Props {
  data: ResumeData;
}

export const ResumeTemplateRenderer: React.FC<Props> = ({ data }) => {
  const templateId = data.style.templateId || 'modern';

  // Apply dynamic font family
  const fontMap: Record<string, string> = {
    Inter: 'font-sans',
    Outfit: 'font-display',
    Merriweather: 'font-serif',
    Poppins: 'font-sans',
    'Fira Code': 'font-mono',
    'Space Grotesk': 'font-sans',
  };

  const selectedFontClass = fontMap[data.style.fontFamily] || 'font-sans';

  const renderTemplate = () => {
    switch (templateId) {
      case 'minimal':
        return <MinimalTemplate data={data} />;
      case 'ats-friendly':
        return <ATSFriendlyTemplate data={data} />;
      case 'professional':
        return <ProfessionalTemplate data={data} />;
      case 'creative':
        return <CreativeTemplate data={data} />;
      case 'developer':
        return <DeveloperTemplate data={data} />;
      case 'student':
        return <StudentTemplate data={data} />;
      case 'executive':
        return <ExecutiveTemplate data={data} />;
      case 'modern':
      default:
        return <ModernTemplate data={data} />;
    }
  };

  return <div className={`w-full ${selectedFontClass}`}>{renderTemplate()}</div>;
};
