import React, { useState, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Brain, FileText, Sparkle } from '@phosphor-icons/react';
import { PDFUpload } from '@/components/PDFUpload';
import { AnalysisResults } from '@/components/AnalysisResults';
import { ExportControls } from '@/components/ExportControls';
import { analyzeAcademicPaper } from '@/lib/ai-analyzer';
import { PaperAnalysis, UploadState } from '@/lib/types';
import { toast } from 'sonner';
import { useKV } from '@github/spark/hooks';

function App() {
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    isProcessing: false,
    isAnalyzing: false,
    error: null,
    fileName: null,
    extractedText: null
  });
  
  const [analysis, setAnalysis] = useState<PaperAnalysis | null>(null);
  const [sampleAnalysis] = useKV<PaperAnalysis | null>("sample_analysis", null);

  // Load sample data for testing export functionality
  useEffect(() => {
    if (sampleAnalysis && !analysis) {
      setAnalysis(sampleAnalysis);
    }
  }, [sampleAnalysis, analysis]);

  const handleUploadComplete = (text: string, fileName: string) => {
    setUploadState(prev => ({
      ...prev,
      extractedText: text,
      fileName
    }));
  };

  const handleAnalyze = async () => {
    if (!uploadState.extractedText) {
      toast.error('Please upload a PDF first');
      return;
    }

    setUploadState(prev => ({ ...prev, isAnalyzing: true, error: null }));

    try {
      const result = await analyzeAcademicPaper(uploadState.extractedText);
      setAnalysis(result);
      toast.success('Analysis completed successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to analyze the paper';
      setUploadState(prev => ({ ...prev, error: errorMessage }));
      toast.error(errorMessage);
    } finally {
      setUploadState(prev => ({ ...prev, isAnalyzing: false }));
    }
  };

  const handleReset = () => {
    setUploadState({
      isUploading: false,
      isProcessing: false,
      isAnalyzing: false,
      error: null,
      fileName: null,
      extractedText: null
    });
    setAnalysis(null);
  };

  const getProgressValue = () => {
    if (analysis) return 100;
    if (uploadState.isAnalyzing) return 75;
    if (uploadState.extractedText) return 50;
    if (uploadState.isProcessing) return 25;
    return 0;
  };

  const getProgressLabel = () => {
    if (analysis) return 'Analysis Complete';
    if (uploadState.isAnalyzing) return 'Analyzing Paper...';
    if (uploadState.extractedText) return 'Text Extracted';
    if (uploadState.isProcessing) return 'Processing PDF...';
    return 'Ready to Upload';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Academic Paper Extractor</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Transform academic papers into structured, AI-analyzed documents with professional export capabilities
          </p>
        </div>

        {/* Progress Indicator */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{getProgressLabel()}</span>
              </div>
              <Progress value={getProgressValue()} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="space-y-8">
          {/* Upload Section */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold">1. Upload PDF</h2>
            </div>
            <PDFUpload 
              onUploadComplete={handleUploadComplete}
              uploadState={uploadState}
              setUploadState={setUploadState}
            />
          </section>

          {/* Analysis Section */}
          {uploadState.extractedText && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Sparkle className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold">2. AI Analysis</h2>
              </div>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1">
                      <p className="text-muted-foreground mb-4">
                        Ready to analyze your academic paper. This will extract key information including title, authors, abstract, and generate insights about significance, contributions, and limitations.
                      </p>
                      <div className="flex gap-3">
                        <Button 
                          onClick={handleAnalyze}
                          disabled={uploadState.isAnalyzing}
                          className="min-w-[120px]"
                        >
                          {uploadState.isAnalyzing ? (
                            <>
                              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <Brain className="w-4 h-4 mr-2" />
                              Analyze Paper
                            </>
                          )}
                        </Button>
                        <Button variant="outline" onClick={handleReset}>
                          Start Over
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Results Section */}
          {analysis && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold">3. Analysis Results</h2>
              </div>
              <AnalysisResults analysis={analysis} />
            </section>
          )}

          {/* Export Section */}
          {analysis && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-semibold">4. Export Results</h2>
              </div>
              <ExportControls analysis={analysis} />
            </section>
          )}
        </div>
      </div>
      
      <Toaster />
    </div>
  );
}

export default App;