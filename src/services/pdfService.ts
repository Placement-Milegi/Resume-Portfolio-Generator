import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { PortfolioData } from '../types/portfolio';

export class PDFService {
  /**
   * Generates and downloads an A4 PDF from a DOM element (Resume or Portfolio).
   */
  public static async downloadElementAsPDF(
    elementId: string,
    filename: string = 'Resume.pdf',
    options?: {
      orientation?: 'portrait' | 'landscape';
      format?: 'a4';
      margin?: number;
    }
  ): Promise<boolean> {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element with id #${elementId} not found.`);
      return false;
    }

    try {
      // Temporarily ensure styles are applied cleanly
      const canvas = await html2canvas(element, {
        scale: 2.5, // High resolution for crisp text
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: element.scrollWidth,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({
        orientation: options?.orientation || 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // First page
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;

      // Additional pages if needed
      while (heightLeft > 5) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
      }

      pdf.save(filename);
      return true;
    } catch (err) {
      console.error('PDF Generation Error:', err);
      return false;
    }
  }

  /**
   * Triggers the browser's native print dialogue with proper print CSS.
   */
  public static triggerNativePrint() {
    window.print();
  }

  /**
   * Exports a self-contained, standalone single-file HTML bundle for the portfolio.
   */
  public static exportPortfolioHTML(portfolio: PortfolioData, renderedHtmlContent: string): void {
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${portfolio.hero.name} - ${portfolio.hero.tagline}</title>
  <meta name="description" content="${portfolio.hero.subheadline}">
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
    html { scroll-behavior: smooth; }
  </style>
</head>
<body class="bg-slate-900 text-slate-100 min-h-screen">
  ${renderedHtmlContent}
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${portfolio.slug || 'portfolio'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
