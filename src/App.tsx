import React, { useState, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Brain, FileText, Sparkle, Bug } from '@phosphor-icons/react';
import { PDFUpload } from '@/components/PDFUpload';
import { AnalysisResults } from '@/components/AnalysisResults';
import { ExportControls } from '@/components/ExportControls';
import { analyzeAcademicPaper } from '@/lib/ai-analyzer';
import { performDownloadTest } from '@/lib/download-test';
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
  const [sampleAnalysis, setSampleAnalysis] = useKV<PaperAnalysis | null>("sample_analysis", null);

  // Create comprehensive sample data for testing export functionality
  const createSampleAnalysis = (): PaperAnalysis => ({
    title: "Machine Learning Approaches for Climate Change Prediction: A Comprehensive Analysis of Deep Neural Networks in Environmental Modeling",
    authors: [
      "Dr. Sarah Chen",
      "Prof. Michael Rodriguez", 
      "Dr. Aisha Patel",
      "Prof. Erik Johansson",
      "Dr. Maria Santos"
    ],
    abstract: "Climate change prediction has become one of the most critical challenges of our time, requiring sophisticated computational approaches to model complex environmental systems. This comprehensive study investigates the application of deep neural networks (DNNs) in climate modeling, specifically focusing on temperature and precipitation forecasting over extended time periods. We developed and evaluated multiple DNN architectures, including Long Short-Term Memory (LSTM) networks, Convolutional Neural Networks (CNNs), and Transformer-based models, using 50 years of global climate data from multiple sources including satellite observations, weather stations, and ocean buoys. Our methodology incorporated advanced data preprocessing techniques, feature engineering, and ensemble methods to improve prediction accuracy. The results demonstrate that our proposed hybrid DNN architecture achieves a 23% improvement in prediction accuracy compared to traditional climate models, with particularly strong performance in regional temperature forecasting (RMSE = 0.47°C) and precipitation prediction (correlation coefficient = 0.84). We tested various special characters and Unicode symbols: α, β, γ, δ, ε, ℏ = h/2π, E = mc², H₂SO₄, CO₂, ≤, ≥, ±, ×, ÷. The model demonstrates robust performance across different geographical regions and seasonal patterns, showing promise for long-term climate projection applications.",
    summary: {
      oneLiner: "This study develops advanced deep neural network architectures that achieve 23% better accuracy than traditional models in predicting climate patterns, with strong performance in both temperature and precipitation forecasting.",
      significance: "This research represents a significant advancement in computational climate science by demonstrating that modern deep learning techniques can substantially improve the accuracy of climate predictions. The 23% improvement over traditional models could translate to more reliable climate projections for policy makers, agricultural planning, and disaster preparedness. The work is particularly important given the urgent need for accurate climate modeling to address global warming challenges. The successful integration of multiple data sources and the development of hybrid neural network architectures provides a foundation for next-generation climate modeling systems. The research also contributes to the broader field of environmental AI by showing how machine learning can be effectively applied to complex Earth system modeling problems.",
      contributions: "The paper makes several key contributions to the field: (1) Development of a novel hybrid DNN architecture that combines LSTM, CNN, and Transformer components for climate modeling; (2) Creation of a comprehensive preprocessing pipeline for integrating diverse climate data sources including satellite, ground-based, and oceanic measurements; (3) Introduction of advanced ensemble methods that significantly improve prediction reliability; (4) Extensive validation across multiple geographical regions and time scales demonstrating model robustness; (5) Open-source release of the trained models and datasets to facilitate further research; (6) Detailed analysis of model interpretability showing which features contribute most to prediction accuracy; (7) Demonstration of transfer learning capabilities allowing the model to adapt to new geographical regions with limited training data.",
      limitations: "Despite the promising results, this study has several important limitations that should be considered: (1) The training data, while extensive, is limited to 50 years and may not capture rare or unprecedented climate events; (2) Computational requirements are substantial, requiring high-performance computing resources that may not be accessible to all researchers; (3) The model's performance has not been tested on extreme weather events or climate tipping points; (4) There is potential for bias in the training data due to uneven geographical distribution of weather stations; (5) Long-term predictions (beyond 10 years) show decreased accuracy and increased uncertainty; (6) The model requires regular retraining as new data becomes available, which poses operational challenges; (7) Interpretability of the deep learning models remains limited, making it difficult to understand the physical reasoning behind predictions; (8) The study focuses primarily on temperature and precipitation, with limited analysis of other important climate variables such as humidity, wind patterns, and atmospheric pressure."
    }
  });

  // Load or create sample data for testing export functionality
  useEffect(() => {
    if (!sampleAnalysis) {
      const sample = createSampleAnalysis();
      setSampleAnalysis(sample);
      setAnalysis(sample);
    } else if (!analysis) {
      setAnalysis(sampleAnalysis);
    }
  }, [sampleAnalysis, analysis, setSampleAnalysis]);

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
    setSampleAnalysis(null);
  };

  const handleLoadSampleData = () => {
    const sample = createSampleAnalysis();
    setSampleAnalysis(sample);
    setAnalysis(sample);
    toast.success('Sample analysis data loaded for testing export formats');
  };

  const handleDebugDownloads = () => {
    const result = performDownloadTest();
    if (result) {
      toast.success('Download test completed - check console for details');
    } else {
      toast.error('Download test failed - check console for errors');
    }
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
          
          {/* Sample Data Loading for Testing */}
          <div className="mt-6">
            <Button 
              variant="outline" 
              onClick={handleLoadSampleData}
              className="mr-3"
            >
              <Sparkle className="w-4 h-4 mr-2" />
              Load Sample Data
            </Button>
            <Button 
              variant="outline" 
              onClick={handleReset}
              className="mr-3"
            >
              Reset All Data
            </Button>
            <Button 
              variant="outline" 
              onClick={handleDebugDownloads}
            >
              <Bug className="w-4 h-4 mr-2" />
              Debug Downloads
            </Button>
          </div>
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