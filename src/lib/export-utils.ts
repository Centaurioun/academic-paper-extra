import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { PaperAnalysis, ExportFormat } from './types';

// Extend jsPDF interface for AutoTable plugin
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

// Helper to safely create filename from title
const createFileName = (title: string): string => {
  return title
    .slice(0, 50)
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .toLowerCase();
};

// Helper to trigger download with user gesture
const triggerDownload = (blob: Blob, fileName: string) => {
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    
    // Ensure the element is added to DOM before clicking
    document.body.appendChild(a);
    
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      try {
        a.click();
        console.log(`Download triggered for: ${fileName}`);
      } catch (clickError) {
        console.error('Click failed:', clickError);
        // Fallback: try opening in new window
        window.open(url, '_blank');
      } finally {
        // Clean up after a short delay
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);
      }
    });
  } catch (error) {
    console.error('Download trigger failed:', error);
    throw new Error('Failed to trigger download');
  }
};

// Helper to add a section to the PDF with proper text wrapping
const addSection = (doc: jsPDF, title: string, content: string | string[], yPos: number): number => {
  // Check if we need a new page
  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(title, 15, yPos);
  yPos += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const text = Array.isArray(content) ? content.join(', ') : content;
  const splitText = doc.splitTextToSize(text, 180); // 180mm width
  doc.text(splitText, 15, yPos);
  
  yPos += (splitText.length * 5) + 12;
  return yPos;
};

const exportToPdf = (analysis: PaperAnalysis): void => {
  if (!analysis) {
    throw new Error("No analysis result available to export.");
  }

  try {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(analysis.title, 180);
    doc.text(titleLines, 15, 20);
    
    let yPos = 20 + (titleLines.length * 7) + 8;

    // Authors
    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    const authorText = analysis.authors.join(', ');
    const authorLines = doc.splitTextToSize(authorText, 180);
    doc.text(authorLines, 15, yPos);
    yPos += (authorLines.length * 5) + 15;
    
    // Sections
    yPos = addSection(doc, "Abstract", analysis.abstract, yPos);
    yPos = addSection(doc, "One-Liner Summary", analysis.summary.oneLiner, yPos);
    yPos = addSection(doc, "Significance", analysis.summary.significance, yPos);
    yPos = addSection(doc, "Contributions", analysis.summary.contributions, yPos);
    yPos = addSection(doc, "Limitations", analysis.summary.limitations, yPos);

    const fileName = createFileName(analysis.title);
    const pdfBlob = doc.output('blob');
    triggerDownload(pdfBlob, `${fileName}_analysis.pdf`);
  } catch (error) {
    console.error('PDF export error:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
};

const exportToJson = (analysis: PaperAnalysis): void => {
  if (!analysis) {
    throw new Error("No analysis result available to export.");
  }

  try {
    const jsonContent = JSON.stringify(analysis, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const fileName = createFileName(analysis.title);
    triggerDownload(blob, `${fileName}_analysis.json`);
  } catch (error) {
    console.error('JSON export error:', error);
    throw new Error('Failed to generate JSON file. Please try again.');
  }
};

const exportToMarkdown = (analysis: PaperAnalysis): void => {
  if (!analysis) {
    throw new Error("No analysis result available to export.");
  }

  try {
    const mdContent = `# ${analysis.title}

**Authors:** ${analysis.authors.join(', ')}

---

## Abstract
${analysis.abstract}

## One-Liner Summary
${analysis.summary.oneLiner}

## Significance
${analysis.summary.significance}

## Contributions
${analysis.summary.contributions}

## Limitations
${analysis.summary.limitations}
`;

    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const fileName = createFileName(analysis.title);
    triggerDownload(blob, `${fileName}_analysis.md`);
  } catch (error) {
    console.error('Markdown export error:', error);
    throw new Error('Failed to generate Markdown file. Please try again.');
  }
};

const exportToCsv = (analysis: PaperAnalysis): void => {
  if (!analysis) {
    throw new Error("No analysis result available to export.");
  }

  try {
    const csvRows = [
      ['Field', 'Content'],
      ['Title', analysis.title],
      ['Authors', analysis.authors.join('; ')],
      ['Abstract', analysis.abstract],
      ['One-Liner Summary', analysis.summary.oneLiner],
      ['Significance', analysis.summary.significance],
      ['Contributions', analysis.summary.contributions],
      ['Limitations', analysis.summary.limitations]
    ];

    const csvContent = csvRows
      .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const fileName = createFileName(analysis.title);
    triggerDownload(blob, `${fileName}_analysis.csv`);
  } catch (error) {
    console.error('CSV export error:', error);
    throw new Error('Failed to generate CSV file. Please try again.');
  }
};

export const exportAnalysis = async (analysis: PaperAnalysis, format: ExportFormat): Promise<void> => {
  if (!analysis) {
    throw new Error("No analysis result available to export.");
  }

  // Validate analysis has all required fields
  if (!analysis.title || !analysis.authors || !analysis.abstract || !analysis.summary) {
    throw new Error("Analysis data is incomplete. Please regenerate the analysis.");
  }

  try {
    console.log(`Starting export for format: ${format}`);
    
    switch (format) {
      case 'pdf':
        exportToPdf(analysis);
        console.log('PDF export completed');
        break;
      case 'json':
        exportToJson(analysis);
        console.log('JSON export completed');
        break;
      case 'markdown':
        exportToMarkdown(analysis);
        console.log('Markdown export completed');
        break;
      case 'csv':
        exportToCsv(analysis);
        console.log('CSV export completed');
        break;
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
    
    // Add a small delay to ensure download starts
    await new Promise(resolve => setTimeout(resolve, 100));
    
  } catch (error) {
    console.error(`Export failed for format ${format}:`, error);
    throw error;
  }
};
