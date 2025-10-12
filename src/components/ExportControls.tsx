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
      </CardContent>
    </Card>
  );
}