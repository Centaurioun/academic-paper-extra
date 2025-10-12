export interface PaperAnalysis {
  title: string;
  authors: string[];
  abstract: string;
  summary: {
    oneLiner: string;
    significance: string;
    contributions: string;
    limitations: string;
  };
}

export interface UploadState {
  isUploading: boolean;
  isProcessing: boolean;
  isAnalyzing: boolean;
  error: string | null;
  fileName: string | null;
  extractedText: string | null;
}

export type ExportFormat = 'pdf' | 'json' | 'markdown' | 'csv';