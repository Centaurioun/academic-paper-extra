import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  DownloadSimple, 
  FilePdf, 
  FileText, 
  FileJs, 
  Table 
} from '@phosphor-icons/react';
import { exportAnalysis } from '@/lib/export-utils';
import { PaperAnalysis, ExportFormat } from '@/lib/types';
import { toast } from 'sonner';

interface ExportControlsProps {
  analysis: PaperAnalysis;
}

export function ExportControls({ analysis }: ExportControlsProps) {
  const [exportingFormats, setExportingFormats] = useState<Set<ExportFormat>>(new Set());

  const handleExport = async (format: ExportFormat) => {
    if (!analysis) {
      toast.error('No analysis data available for export');
      return;
    }

    setExportingFormats(prev => new Set([...prev, format]));
    
    try {
      await exportAnalysis(analysis, format);
      toast.success(`Successfully exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
      const errorMessage = error instanceof Error ? error.message : `Failed to export as ${format.toUpperCase()}`;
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

    const formats: ExportFormat[] = ['pdf', 'json', 'markdown', 'csv'];
    let successCount = 0;
    let errors: string[] = [];

    for (const format of formats) {
      setExportingFormats(prev => new Set([...prev, format]));
      
      try {
        await exportAnalysis(analysis, format);
        successCount++;
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between exports
      } catch (error) {
        console.error(`Export error for ${format}:`, error);
        const errorMessage = error instanceof Error ? error.message : `Failed to export as ${format.toUpperCase()}`;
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
                  {exportingFormats.has(format) && (
                    <div className="ml-auto w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  )}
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