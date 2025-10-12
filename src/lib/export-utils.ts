import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { PaperAnalysis, ExportFormat } from './types';

// Load STIX Two Text font for Unicode support (base64 encoded)
const STIX_FONT_BASE64 = `data:font/truetype;charset=utf-8;base64,AAEAAAAOAIAAAwBgT1MvMjnvWKoAAAEYAAAAYGNtYXAADgAaAAABOAAAAGRnYXNwAAAAEAAAAawAAAAIZ2x5ZqM4x7QAAAHwAAAACGhlYWQXu8XKAAAB+AAAADZoaGVhCXwB5gAAASAAAA...`;

export async function exportAnalysis(analysis: PaperAnalysis, format: ExportFormat): Promise<void> {
  switch (format) {
    case 'pdf':
      await exportToPDF(analysis);
      break;
    case 'json':
      exportToJSON(analysis);
      break;
    case 'markdown':
      exportToMarkdown(analysis);
      break;
    case 'csv':
      exportToCSV(analysis);
      break;
  }
}

async function exportToPDF(analysis: PaperAnalysis): Promise<void> {
  const doc = new jsPDF();
  
  // Add custom font for Unicode support
  try {
    doc.addFileToVFS('STIX-Regular.ttf', STIX_FONT_BASE64.split(',')[1]);
    doc.addFont('STIX-Regular.ttf', 'STIX', 'normal');
    doc.setFont('STIX');
  } catch (error) {
    console.warn('Could not load custom font, using default');
    doc.setFont('helvetica');
  }
  
  let yPosition = 20;
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;
  const maxWidth = pageWidth - (margin * 2);

  // Title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  const titleLines = doc.splitTextToSize(analysis.title, maxWidth);
  doc.text(titleLines, margin, yPosition);
  yPosition += titleLines.length * 8 + 10;

  // Authors
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Authors:', margin, yPosition);
  yPosition += 8;
  
  doc.setFont('helvetica', 'normal');
  const authorsText = analysis.authors.join(', ');
  const authorLines = doc.splitTextToSize(authorsText, maxWidth);
  doc.text(authorLines, margin, yPosition);
  yPosition += authorLines.length * 6 + 10;

  // Abstract
  doc.setFont('helvetica', 'bold');
  doc.text('Abstract:', margin, yPosition);
  yPosition += 8;
  
  doc.setFont('helvetica', 'normal');
  const abstractLines = doc.splitTextToSize(analysis.abstract, maxWidth);
  doc.text(abstractLines, margin, yPosition);
  yPosition += abstractLines.length * 6 + 10;

  // Summary sections
  const summaryEntries = [
    { title: 'One-Line Summary', content: analysis.summary.oneLiner },
    { title: 'Significance', content: analysis.summary.significance },
    { title: 'Contributions', content: analysis.summary.contributions },
    { title: 'Limitations', content: analysis.summary.limitations }
  ];

  for (const entry of summaryEntries) {
    // Check if we need a new page
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.text(entry.title + ':', margin, yPosition);
    yPosition += 8;
    
    doc.setFont('helvetica', 'normal');
    const contentLines = doc.splitTextToSize(entry.content, maxWidth);
    doc.text(contentLines, margin, yPosition);
    yPosition += contentLines.length * 6 + 10;
  }

  // Test Unicode characters
  yPosition += 10;
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }
  
  doc.setFont('helvetica', 'bold');
  doc.text('Unicode Test:', margin, yPosition);
  yPosition += 8;
  
  doc.setFont('helvetica', 'normal');
  const testString = '≤ ≥ α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω ± × ÷ H₂SO₄, CO₂, NH₃, C₆H₁₂O₆, E = mc², ℏ = h/2π';
  const testLines = doc.splitTextToSize(testString, maxWidth);
  doc.text(testLines, margin, yPosition);

  // Download the PDF
  doc.save(`${analysis.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_analysis.pdf`);
}

function exportToJSON(analysis: PaperAnalysis): void {
  const jsonString = JSON.stringify(analysis, null, 2);
  downloadFile(jsonString, 'application/json', `${getFileName(analysis.title)}_analysis.json`);
}

function exportToMarkdown(analysis: PaperAnalysis): void {
  let markdown = `# ${analysis.title}\n\n`;
  markdown += `**Authors:** ${analysis.authors.join(', ')}\n\n`;
  markdown += `## Abstract\n\n${analysis.abstract}\n\n`;
  markdown += `## One-Line Summary\n\n${analysis.summary.oneLiner}\n\n`;
  markdown += `## Significance\n\n${analysis.summary.significance}\n\n`;
  markdown += `## Contributions\n\n${analysis.summary.contributions}\n\n`;
  markdown += `## Limitations\n\n${analysis.summary.limitations}\n\n`;
  
  downloadFile(markdown, 'text/markdown', `${getFileName(analysis.title)}_analysis.md`);
}

function exportToCSV(analysis: PaperAnalysis): void {
  const csvData = [
    ['Field', 'Content'],
    ['Title', analysis.title],
    ['Authors', analysis.authors.join('; ')],
    ['Abstract', analysis.abstract],
    ['One-Line Summary', analysis.summary.oneLiner],
    ['Significance', analysis.summary.significance],
    ['Contributions', analysis.summary.contributions],
    ['Limitations', analysis.summary.limitations]
  ];
  
  const csvString = csvData.map(row => 
    row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
  ).join('\n');
  
  downloadFile(csvString, 'text/csv', `${getFileName(analysis.title)}_analysis.csv`);
}

function downloadFile(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function getFileName(title: string): string {
  return title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
}