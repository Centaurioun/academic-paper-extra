import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  DownloadSimple, 
  FilePdf, 
  FileText, 
  FileJs, 
  Table,
  CheckCircle,
  Warning
} from '@phosphor-icons/react';
import { exportAnalysis } from '@/lib/export-utils';
import { PaperAnalysis, ExportFormat } from '@/lib/types';
import { toast } from 'sonner';

interface ExportControlsProps {
  analysis: PaperAnalysis;
}

export function ExportControls({ analysis }: ExportControlsProps) {
  const [exportingFormats, setExportingFormats] = useState<Set<ExportFormat>>(new Set());
  const [exportResults, setExportResults] = useState<Map<ExportFormat, 'success' | 'error'>>(new Map());

  const testDownloadSupport = () => {
    try {
      // Test if we can create download links
      const testBlob = new Blob(['test'], { type: 'text/plain' });
      const testUrl = URL.createObjectURL(testBlob);
      const testLink = document.createElement('a');
      testLink.href = testUrl;
      testLink.download = 'test.txt';
      
      // Clean up
      URL.revokeObjectURL(testUrl);
      
      console.log('Download support: Available');
      return true;
    } catch (error) {
      console.error('Download support: Not available', error);
      toast.error('Download functionality is not supported in this browser');
      return false;
    }
  };

  const handleExport = async (format: ExportFormat) => {
    if (!analysis) {
      toast.error('No analysis data available for export');
      return;
    }

    if (!testDownloadSupport()) {
      return;
    }

    setExportingFormats(prev => new Set([...prev, format]));
    setExportResults(prev => {
      const newMap = new Map(prev);
      newMap.delete(format); // Clear previous result
      return newMap;
    });
    
    try {
      console.log(`Attempting export for format: ${format}`);
      await exportAnalysis(analysis, format);
      
      setExportResults(prev => {
        const newMap = new Map(prev);
        newMap.set(format, 'success');
        return newMap;
      });
      
      toast.success(`Successfully exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
      const errorMessage = error instanceof Error ? error.message : `Failed to export as ${format.toUpperCase()}`;
      
      setExportResults(prev => {
        const newMap = new Map(prev);
        newMap.set(format, 'error');
        return newMap;
      });
      
      toast.error(errorMessage);
    } finally {
      setExportingFormats(prev => {
        const newSet = new Set([...prev]);
        newSet.delete(format);
        return newSet;
      });
    }
  };

  const handleTestAllFormats = async () => {
    if (!analysis) {
      toast.error('No analysis data available for export testing');
      return;
    }

    if (!testDownloadSupport()) {
      return;
    }

    const formats: ExportFormat[] = ['pdf', 'json', 'markdown', 'csv'];
    let successCount = 0;
    let errors: string[] = [];

    // Clear previous results
    setExportResults(new Map());

    toast.info('Testing all export formats...');

    for (const format of formats) {
      setExportingFormats(prev => new Set([...prev, format]));
      
      try {
        console.log(`Testing export format: ${format}`);
        await exportAnalysis(analysis, format);
        
        setExportResults(prev => {
          const newMap = new Map(prev);
          newMap.set(format, 'success');
          return newMap;
        });
        
        successCount++;
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between exports
      } catch (error) {
        console.error(`Export error for ${format}:`, error);
        const errorMessage = error instanceof Error ? error.message : `Failed to export as ${format.toUpperCase()}`;
        
        setExportResults(prev => {
          const newMap = new Map(prev);
          newMap.set(format, 'error');
          return newMap;
        });
        
        errors.push(`${format.toUpperCase()}: ${errorMessage}`);
      } finally {
        setExportingFormats(prev => {
          const newSet = new Set([...prev]);
          newSet.delete(format);
          return newSet;
        });
      }
    }

    if (successCount === formats.length) {
      toast.success(`Successfully tested all ${formats.length} export formats! 🎉`);
    } else {
      toast.error(`${successCount}/${formats.length} formats exported successfully. Errors: ${errors.join(', ')}`);
    }
  };

  const getResultIcon = (format: ExportFormat) => {
    const result = exportResults.get(format);
    if (result === 'success') {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    } else if (result === 'error') {
      return <Warning className="w-4 h-4 text-red-600" />;
    }
    return null;
  };

  const exportButtons = [
    {
      format: 'pdf' as ExportFormat,
      label: 'PDF',
      icon: FilePdf,
      description: 'High-quality document with Unicode support',
      variant: 'default' as const
    },
    {
      format: 'json' as ExportFormat,
      label: 'JSON',
      icon: FileJs,
      description: 'Structured data for programmatic use',
      variant: 'secondary' as const
    },
    {
      format: 'markdown' as ExportFormat,
      label: 'Markdown',
      icon: FileText,
      description: 'Formatted text for documentation',
      variant: 'secondary' as const
    },
    {
      format: 'csv' as ExportFormat,
      label: 'CSV',
      icon: Table,
      description: 'Spreadsheet-compatible format',
      variant: 'secondary' as const
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DownloadSimple className="w-5 h-5" />
          Export Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Button
            onClick={handleTestAllFormats}
            className="w-full"
            disabled={exportingFormats.size > 0}
          >
            <DownloadSimple className="w-4 h-4 mr-2" />
            Test All Export Formats
            {exportingFormats.size > 0 && (
              <div className="ml-2 w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            )}
          </Button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or export individual formats
              </span>
            </div>
          </div>
          
          <div className="grid gap-3 sm:grid-cols-2">
            {exportButtons.map(({ format, label, icon: Icon, description, variant }) => (
              <Button
                key={format}
                variant={variant}
                className="h-auto p-4 flex flex-col items-start gap-2"
                onClick={() => handleExport(format)}
                disabled={exportingFormats.has(format)}
              >
                <div className="flex items-center gap-2 w-full">
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{label}</span>
                  <div className="ml-auto flex items-center gap-2">
                    {getResultIcon(format)}
                    {exportingFormats.has(format) && (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    )}
                  </div>
                </div>
                <p className="text-xs text-left opacity-70 font-normal">
                  {description}
                </p>
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}