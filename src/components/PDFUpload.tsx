import React, { useCallback, useState } from 'react';
import { Upload, FileText, Warning } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { extractTextFromPDF } from '@/lib/pdf-parser';
import { UploadState } from '@/lib/types';

interface PDFUploadProps {
  onUploadComplete: (text: string, fileName: string) => void;
  uploadState: UploadState;
  setUploadState: (state: UploadState) => void;
}

export function PDFUpload({ onUploadComplete, uploadState, setUploadState }: PDFUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.includes('pdf')) {
      setUploadState({
        ...uploadState,
        error: 'Please upload a PDF file.',
        isUploading: false
      });
      return;
    }

    setUploadState({
      ...uploadState,
      isUploading: true,
      isProcessing: true,
      error: null,
      fileName: file.name
    });

    try {
      const extractedText = await extractTextFromPDF(file);
      
      if (!extractedText.trim()) {
        throw new Error('No text could be extracted from this PDF. The file may be image-based or corrupted.');
      }

      setUploadState({
        ...uploadState,
        isUploading: false,
        isProcessing: false,
        extractedText,
        fileName: file.name,
        error: null
      });

      onUploadComplete(extractedText, file.name);
    } catch (error) {
      setUploadState({
        ...uploadState,
        isUploading: false,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'Failed to process the PDF file.',
        fileName: null,
        extractedText: null
      });
    }
  }, [uploadState, setUploadState, onUploadComplete]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, [handleFileUpload]);

  return (
    <div className="space-y-4">
      <Card 
        className={`
          relative border-2 border-dashed transition-all duration-200 cursor-pointer
          ${isDragOver 
            ? 'border-accent bg-accent/10' 
            : uploadState.isProcessing
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-primary/5'
          }
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !uploadState.isProcessing && document.getElementById('file-upload')?.click()}
      >
        <div className="p-12 text-center">
          {uploadState.isProcessing ? (
            <div className="space-y-4">
              <div className="animate-spin mx-auto w-12 h-12 border-4 border-primary border-t-transparent rounded-full"></div>
              <div>
                <h3 className="font-semibold text-lg">Processing PDF...</h3>
                <p className="text-muted-foreground">Extracting text content from your document</p>
              </div>
            </div>
          ) : uploadState.extractedText ? (
            <div className="space-y-4">
              <FileText className="mx-auto w-12 h-12 text-primary" />
              <div>
                <h3 className="font-semibold text-lg">PDF Processed Successfully</h3>
                <p className="text-muted-foreground">{uploadState.fileName}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {uploadState.extractedText.length.toLocaleString()} characters extracted
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="mx-auto w-12 h-12 text-muted-foreground" />
              <div>
                <h3 className="font-semibold text-lg">Upload Academic Paper</h3>
                <p className="text-muted-foreground">
                  Drag and drop a PDF file here, or click to browse
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Supports PDF files up to 50MB
                </p>
              </div>
            </div>
          )}
          
          <input
            id="file-upload"
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploadState.isProcessing}
          />
        </div>
      </Card>

      {uploadState.error && (
        <Alert variant="destructive">
          <Warning className="h-4 w-4" />
          <AlertDescription>{uploadState.error}</AlertDescription>
        </Alert>
      )}

      {uploadState.extractedText && (
        <Card className="p-4">
          <h4 className="font-semibold mb-2">Extracted Text Preview</h4>
          <div className="bg-muted p-3 rounded text-sm max-h-32 overflow-y-auto">
            {uploadState.extractedText.substring(0, 500)}
            {uploadState.extractedText.length > 500 && '...'}
          </div>
        </Card>
      )}
    </div>
  );
}