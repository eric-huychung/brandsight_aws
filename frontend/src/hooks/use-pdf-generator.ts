import { useState, useCallback } from 'react';
import { generatePDFFromDashboard, PDFGenerationOptions } from '@/lib/pdf-utils';

interface UsePDFGeneratorOptions extends PDFGenerationOptions {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function usePDFGenerator(options: UsePDFGeneratorOptions = {}) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePDFFromCurrentPage = useCallback(async (
    customOptions?: Partial<PDFGenerationOptions>
  ) => {
    setIsGenerating(true);
    setError(null);

    try {
      // Find the main content area of the dashboard with better fallbacks
      let dashboardElement = document.querySelector('[data-dashboard="true"]') as HTMLElement;
      
      if (!dashboardElement) {
        dashboardElement = document.querySelector('main') as HTMLElement;
      }
      
      if (!dashboardElement) {
        dashboardElement = document.querySelector('.main-content') as HTMLElement;
      }
      
      if (!dashboardElement) {
        dashboardElement = document.querySelector('.p-6.space-y-6') as HTMLElement;
      }
      
      if (!dashboardElement) {
        // Last resort - get the body but this might include navigation
        dashboardElement = document.body;
      }
      
      if (!dashboardElement) {
        throw new Error('Dashboard content not found');
      }

      // Generate PDF from the actual dashboard content
      await generatePDFFromDashboard(dashboardElement, { 
        ...options, 
        ...customOptions 
      });
      
      options.onSuccess?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error occurred');
      setError(error.message);
      options.onError?.(error);
    } finally {
      setIsGenerating(false);
    }
  }, [options]);

  const generatePDFFromElement = useCallback(async (
    element: HTMLElement,
    customOptions?: Partial<PDFGenerationOptions>
  ) => {
    setIsGenerating(true);
    setError(null);

    try {
      await generatePDFFromDashboard(element, { ...options, ...customOptions });
      options.onSuccess?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error occurred');
      setError(error.message);
      options.onError?.(error);
    } finally {
      setIsGenerating(false);
    }
  }, [options]);

  return {
    generatePDF: generatePDFFromCurrentPage,
    generatePDFFromElement,
    isGenerating,
    error,
    clearError: () => setError(null)
  };
}
