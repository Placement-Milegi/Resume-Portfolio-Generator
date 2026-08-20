import React from 'react';
import { PortfolioData } from '../../../types/portfolio';
import { ModernDarkPortfolio } from './ModernDarkPortfolio';
import { MinimalLightPortfolio } from './MinimalLightPortfolio';

interface Props {
  data: PortfolioData;
  isStandalone?: boolean;
}

export const PortfolioTemplateRenderer: React.FC<Props> = ({ data, isStandalone }) => {
  const theme = data.customization.theme || 'modern-dark';

  switch (theme) {
    case 'minimal-light':
      return <MinimalLightPortfolio data={data} />;
    case 'modern-dark':
    case 'creative-gradient':
    case 'developer-terminal':
    default:
      return <ModernDarkPortfolio data={data} isStandalone={isStandalone} />;
  }
};
