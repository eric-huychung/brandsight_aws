/**
 * Integration tests for competitive analysis components.
 * 
 * Tests the integration between:
 * - Frontend competitive analysis components
 * - Backend API integration
 * - Data transformation and visualization
 * - Error handling and loading states
 * - Real-time updates and caching
 */

import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { jest } from '@jest/globals';
import '@testing-library/jest-dom';

// Mock API client
const mockApiClient = {
  getCompetitiveAnalysis: jest.fn(),
  getCompetitiveTrends: jest.fn(),
  getBatchCompetitiveAnalysis: jest.fn(),
  getCompetitiveAnalysisWithoutRecommendations: jest.fn(),
};

jest.mock('../../lib/api-client', () => ({
  apiClient: mockApiClient,
}));

// Import components after mocking
import { CompetitiveDashboard } from '../competitive-dashboard';
import { EnhancedCompetitiveAnalysis } from '../enhanced-competitive-analysis';
import { CompetitiveAnalysisCharts } from '../competitive-analysis-charts';
import { CompetitiveTrendVisualization } from '../competitive-trend-visualization';

// Mock data for testing
const mockCompetitiveAnalysisData = {
  analysis_id: 'test-analysis-123',
  brand_name: 'Tesla',
  focus_topic: 'electric vehicle innovation',
  competitors: [
    {
      competitor_name: 'Ford',
      overall_score: 75.0,
      sentiment_score: 0.3,
      market_share_percentage: 20.0,
      topic_relevance_score: 0.8,
      competitive_strengths: ['Strong brand', 'Market presence'],
      competitive_weaknesses: ['Slow innovation'],
      key_differentiators: ['Traditional approach'],
    },
    {
      competitor_name: 'GM',
      overall_score: 70.0,
      sentiment_score: 0.2,
      market_share_percentage: 18.0,
      topic_relevance_score: 0.7,
      competitive_strengths: ['Manufacturing scale'],
      competitive_weaknesses: ['Brand perception'],
      key_differentiators: ['Cost efficiency'],
    },
  ],
  market_position: {
    market_position: 'leader',
    market_share_estimate: 35.0,
    competitive_advantages: ['Innovation', 'Brand strength'],
    competitive_gaps: ['Price point'],
    positioning_summary: 'Market leader in electric vehicles',
    topic_relevance_score: 0.9,
  },
  competitive_advantages: ['Innovation', 'Brand strength'],
  competitive_gaps: ['Price point'],
  insights: ['Tesla leads in innovation', 'Strong brand recognition'],
  recommendations: [
    {
      title: 'Expand market reach',
      description: 'Focus on emerging markets',
      priority: 'high',
      category: 'market_expansion',
    },
  ],
  analysis_timestamp: new Date().toISOString(),
};

const mockTrendData = {
  trend_data: [
    {
      metric_name: 'sentiment_score',
      time_series_data: [
        { date: '2024-01-01', value: 0.7, brand_value: 0.8 },
        { date: '2024-02-01', value: 0.75, brand_value: 0.85 },
        { date: '2024-03-01', value: 0.8, brand_value: 0.9 },
      ],
      trend_direction: 'up',
      trend_strength: 0.8,
    },
    {
      metric_name: 'market_share',
      time_series_data: [
        { date: '2024-01-01', value: 30, brand_value: 35 },
        { date: '2024-02-01', value: 32, brand_value: 36 },
        { date: '2024-03-01', value: 34, brand_value: 37 },
      ],
      trend_direction: 'up',
      trend_strength: 0.6,
    },
  ],
  visualization_data: {
    chart_data: [],
    trend_indicators: [],
    comparison_metrics: [],
  },
  predictions: [
    {
      metric: 'sentiment_score',
      predicted_value: 0.85,
      confidence: 0.8,
      timeframe: '3_months',
    },
  ],
};

describe('Competitive Analysis Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Claude-Powered Competitive Analysis Integration', () => {
    it('should integrate with Claude API for real competitive analysis', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: mockCompetitiveAnalysisData,
        success: true,
      });

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      // Wait for API call
      await waitFor(() => {
        expect(mockApiClient.getCompetitiveAnalysis).toHaveBeenCalledWith({
          brand_name: 'Tesla',
          focus_topic: 'electric vehicle innovation',
          competitors: ['Ford', 'GM'],
          generate_recommendations: true,
        });
      });

      // Verify Claude analysis data is displayed
      expect(screen.getByText('Tesla')).toBeInTheDocument();
      expect(screen.getByText('electric vehicle innovation')).toBeInTheDocument();
      expect(screen.getByText('Ford')).toBeInTheDocument();
      expect(screen.getByText('GM')).toBeInTheDocument();

      // Verify no mock data indicators
      const content = screen.getByTestId('competitive-analysis-content');
      expect(content).not.toHaveTextContent(/mock|fake|test|placeholder|dummy/i);
    });

    it('should handle Claude API failures without mock data fallback', async () => {
      const apiError = new Error('Claude API is currently unavailable');
      mockApiClient.getCompetitiveAnalysis.mockRejectedValue(apiError);

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      // Wait for error state
      await waitFor(() => {
        expect(screen.getByText(/unable to load competitive analysis/i)).toBeInTheDocument();
      });

      // Verify no mock data is shown
      expect(screen.queryByText(/mock|fake|test|placeholder|dummy/i)).not.toBeInTheDocument();

      // Verify retry functionality
      const retryButton = screen.getByText(/retry/i);
      expect(retryButton).toBeInTheDocument();
    });

    it('should validate focus topic integration in Claude analysis', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: {
          ...mockCompetitiveAnalysisData,
          focus_topic: 'sustainable energy solutions',
          market_position: {
            ...mockCompetitiveAnalysisData.market_position,
            topic_relevance_score: 0.95,
          },
        },
        success: true,
      });

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="sustainable energy solutions"
          competitors={['Ford', 'GM']}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('sustainable energy solutions')).toBeInTheDocument();
      });

      // Verify topic relevance is displayed
      expect(screen.getByText(/95%/)).toBeInTheDocument(); // Topic relevance score
    });
  });

  describe('Competitive Trend Analysis and Visualization', () => {
    it('should integrate trend analysis with visualization components', async () => {
      mockApiClient.getCompetitiveTrends.mockResolvedValue({
        data: mockTrendData,
        success: true,
      });

      render(
        <CompetitiveTrendVisualization
          brandName="Tesla"
          competitors={['Ford', 'GM']}
          focusTopic="electric vehicle innovation"
          timeRange={{ start: '2024-01-01', end: '2024-03-01' }}
        />
      );

      // Wait for trend data to load
      await waitFor(() => {
        expect(mockApiClient.getCompetitiveTrends).toHaveBeenCalledWith({
          brand_name: 'Tesla',
          competitors: ['Ford', 'GM'],
          focus_topic: 'electric vehicle innovation',
          start_date: '2024-01-01',
          end_date: '2024-03-01',
        });
      });

      // Verify trend charts are rendered
      expect(screen.getByTestId('sentiment-trend-chart')).toBeInTheDocument();
      expect(screen.getByTestId('market-share-trend-chart')).toBeInTheDocument();

      // Verify trend indicators
      expect(screen.getByTestId('trend-up-indicator')).toBeInTheDocument();
    });

    it('should display trend predictions with confidence intervals', async () => {
      mockApiClient.getCompetitiveTrends.mockResolvedValue({
        data: mockTrendData,
        success: true,
      });

      render(
        <CompetitiveTrendVisualization
          brandName="Tesla"
          competitors={['Ford', 'GM']}
          focusTopic="electric vehicle innovation"
          timeRange={{ start: '2024-01-01', end: '2024-03-01' }}
          showPredictions={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByTestId('trend-predictions')).toBeInTheDocument();
      });

      // Verify prediction data
      expect(screen.getByText(/predicted value: 0.85/i)).toBeInTheDocument();
      expect(screen.getByText(/confidence: 80%/i)).toBeInTheDocument();
    });

    it('should handle missing trend data gracefully', async () => {
      mockApiClient.getCompetitiveTrends.mockResolvedValue({
        data: { trend_data: [], visualization_data: {}, predictions: [] },
        success: true,
      });

      render(
        <CompetitiveTrendVisualization
          brandName="Tesla"
          competitors={['Ford', 'GM']}
          focusTopic="electric vehicle innovation"
          timeRange={{ start: '2024-01-01', end: '2024-03-01' }}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/no trend data available/i)).toBeInTheDocument();
      });

      // Verify no mock data is shown
      expect(screen.queryByText(/mock|fake|test|placeholder|dummy/i)).not.toBeInTheDocument();
    });
  });

  describe('Batch Competitive Analysis Processing', () => {
    it('should handle batch processing with multiple competitors', async () => {
      const batchData = {
        competitor_analyses: [
          { ...mockCompetitiveAnalysisData.competitors[0], analysis_id: 'batch-1' },
          { ...mockCompetitiveAnalysisData.competitors[1], analysis_id: 'batch-2' },
        ],
        processing_time: 12.5,
        cost_metrics: {
          token_usage: 4500,
          estimated_cost: 0.0225,
        },
        processing_stats: {
          parallel_requests: 3,
          cache_hits: 1,
        },
      };

      mockApiClient.getBatchCompetitiveAnalysis.mockResolvedValue({
        data: batchData,
        success: true,
      });

      render(
        <CompetitiveDashboard
          brandName="Microsoft"
          focusTopic="cloud computing services"
          competitors={['Google', 'Amazon', 'Apple', 'Meta', 'Oracle']}
          batchMode={true}
        />
      );

      // Wait for batch processing
      await waitFor(() => {
        expect(mockApiClient.getBatchCompetitiveAnalysis).toHaveBeenCalledWith({
          brand_name: 'Microsoft',
          focus_topic: 'cloud computing services',
          competitors: ['Google', 'Amazon', 'Apple', 'Meta', 'Oracle'],
        });
      });

      // Verify batch results display
      expect(screen.getByText(/processing time: 12.5s/i)).toBeInTheDocument();
      expect(screen.getByText(/cost: \$0.0225/i)).toBeInTheDocument();
      expect(screen.getByText(/parallel requests: 3/i)).toBeInTheDocument();
    });

    it('should show progress indicators during batch processing', async () => {
      // Mock delayed response
      mockApiClient.getBatchCompetitiveAnalysis.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({
          data: { competitor_analyses: [] },
          success: true,
        }), 1000))
      );

      render(
        <CompetitiveDashboard
          brandName="Microsoft"
          focusTopic="cloud computing services"
          competitors={['Google', 'Amazon', 'Apple']}
          batchMode={true}
        />
      );

      // Verify loading state
      expect(screen.getByTestId('batch-processing-indicator')).toBeInTheDocument();
      expect(screen.getByText(/processing 3 competitors/i)).toBeInTheDocument();

      // Wait for completion
      await waitFor(() => {
        expect(screen.queryByTestId('batch-processing-indicator')).not.toBeInTheDocument();
      }, { timeout: 2000 });
    });
  });

  describe('Analysis Without Recommendations', () => {
    it('should perform analysis without generating recommendations', async () => {
      const dataWithoutRecommendations = {
        ...mockCompetitiveAnalysisData,
        recommendations: [],
      };

      mockApiClient.getCompetitiveAnalysisWithoutRecommendations.mockResolvedValue({
        data: dataWithoutRecommendations,
        success: true,
      });

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Netflix"
          focusTopic="streaming content strategy"
          competitors={['Disney+', 'Amazon Prime', 'HBO Max']}
          generateRecommendations={false}
        />
      );

      await waitFor(() => {
        expect(mockApiClient.getCompetitiveAnalysisWithoutRecommendations).toHaveBeenCalledWith({
          brand_name: 'Netflix',
          focus_topic: 'streaming content strategy',
          competitors: ['Disney+', 'Amazon Prime', 'HBO Max'],
          generate_recommendations: false,
        });
      });

      // Verify analysis components are present
      expect(screen.getByTestId('competitive-analysis-content')).toBeInTheDocument();
      expect(screen.getByTestId('market-position-summary')).toBeInTheDocument();
      expect(screen.getByTestId('competitor-comparison')).toBeInTheDocument();

      // Verify recommendations section is not present
      expect(screen.queryByTestId('recommendations-section')).not.toBeInTheDocument();
    });

    it('should show faster processing time without recommendations', async () => {
      const fastAnalysisData = {
        ...mockCompetitiveAnalysisData,
        recommendations: [],
        processing_time: 8.2, // Faster than with recommendations
      };

      mockApiClient.getCompetitiveAnalysisWithoutRecommendations.mockResolvedValue({
        data: fastAnalysisData,
        success: true,
      });

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Netflix"
          focusTopic="streaming content strategy"
          competitors={['Disney+', 'Amazon Prime']}
          generateRecommendations={false}
          showProcessingTime={true}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/processing time: 8.2s/i)).toBeInTheDocument();
      });
    });
  });

  describe('Chart Integration and Visualization', () => {
    it('should integrate multiple chart types with competitive data', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: mockCompetitiveAnalysisData,
        success: true,
      });

      render(
        <CompetitiveAnalysisCharts
          data={mockCompetitiveAnalysisData}
          chartTypes={['radar', 'bar', 'marketShare', 'sentiment']}
          interactive={true}
        />
      );

      // Verify all chart types are rendered
      expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('market-share-chart')).toBeInTheDocument();
      expect(screen.getByTestId('sentiment-chart')).toBeInTheDocument();
    });

    it('should handle chart interactions and drill-down', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: mockCompetitiveAnalysisData,
        success: true,
      });

      const onChartInteraction = jest.fn();

      render(
        <CompetitiveAnalysisCharts
          data={mockCompetitiveAnalysisData}
          chartTypes={['radar', 'bar']}
          interactive={true}
          onChartInteraction={onChartInteraction}
        />
      );

      // Simulate chart interaction
      const radarChart = screen.getByTestId('radar-chart');
      fireEvent.click(radarChart);

      expect(onChartInteraction).toHaveBeenCalledWith({
        chartType: 'radar',
        dataPoint: expect.any(Object),
      });
    });

    it('should distinguish main brand from competitors visually', async () => {
      render(
        <CompetitiveAnalysisCharts
          data={mockCompetitiveAnalysisData}
          chartTypes={['bar']}
          interactive={true}
        />
      );

      // Verify main brand has distinct styling
      const mainBrandElement = screen.getByTestId('main-brand-tesla');
      expect(mainBrandElement).toHaveClass('main-brand-highlight');

      // Verify competitors have different styling
      const competitorElement = screen.getByTestId('competitor-ford');
      expect(competitorElement).toHaveClass('competitor-standard');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle network errors gracefully', async () => {
      mockApiClient.getCompetitiveAnalysis.mockRejectedValue(
        new Error('Network error: Unable to connect to server')
      );

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
        expect(screen.getByText(/retry/i)).toBeInTheDocument();
      });

      // Test retry functionality
      const retryButton = screen.getByText(/retry/i);
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: mockCompetitiveAnalysisData,
        success: true,
      });

      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(screen.getByText('Tesla')).toBeInTheDocument();
      });
    });

    it('should validate focus topic on frontend', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="ai" // Too short
          competitors={['Ford', 'GM']}
        />
      );

      // Should show validation error
      expect(screen.getByText(/focus topic must be at least 3 characters/i)).toBeInTheDocument();

      // Should not make API call
      expect(mockApiClient.getCompetitiveAnalysis).not.toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should handle empty competitor data', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: {
          ...mockCompetitiveAnalysisData,
          competitors: [],
        },
        success: true,
      });

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/no competitor data available/i)).toBeInTheDocument();
      });

      // Verify no mock data is shown
      expect(screen.queryByText(/mock|fake|test|placeholder|dummy/i)).not.toBeInTheDocument();
    });
  });

  describe('Performance and Caching', () => {
    it('should implement caching for repeated requests', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: { ...mockCompetitiveAnalysisData, cache_hit: true },
        success: true,
      });

      const { rerender } = render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      await waitFor(() => {
        expect(mockApiClient.getCompetitiveAnalysis).toHaveBeenCalledTimes(1);
      });

      // Re-render with same props (should use cache)
      rerender(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      // Should not make additional API call due to caching
      expect(mockApiClient.getCompetitiveAnalysis).toHaveBeenCalledTimes(1);

      // Verify cache hit indicator
      expect(screen.getByTestId('cache-hit-indicator')).toBeInTheDocument();
    });

    it('should show loading states during data fetching', async () => {
      // Mock delayed response
      mockApiClient.getCompetitiveAnalysis.mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({
          data: mockCompetitiveAnalysisData,
          success: true,
        }), 500))
      );

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      // Verify loading skeleton
      expect(screen.getByTestId('competitive-analysis-skeleton')).toBeInTheDocument();

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByText('Tesla')).toBeInTheDocument();
        expect(screen.queryByTestId('competitive-analysis-skeleton')).not.toBeInTheDocument();
      }, { timeout: 1000 });
    });
  });

  describe('Data Consistency and Validation', () => {
    it('should validate data consistency across components', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: mockCompetitiveAnalysisData,
        success: true,
      });

      render(
        <CompetitiveDashboard
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford', 'GM']}
        />
      );

      await waitFor(() => {
        // Verify brand name consistency
        const brandElements = screen.getAllByText('Tesla');
        expect(brandElements.length).toBeGreaterThan(0);

        // Verify focus topic consistency
        const topicElements = screen.getAllByText('electric vehicle innovation');
        expect(topicElements.length).toBeGreaterThan(0);

        // Verify competitor consistency
        expect(screen.getByText('Ford')).toBeInTheDocument();
        expect(screen.getByText('GM')).toBeInTheDocument();
      });
    });

    it('should validate score ranges and data types', async () => {
      const invalidData = {
        ...mockCompetitiveAnalysisData,
        competitors: [
          {
            ...mockCompetitiveAnalysisData.competitors[0],
            overall_score: 150, // Invalid: > 100
            sentiment_score: 2.0, // Invalid: > 1
            market_share_percentage: -5, // Invalid: < 0
          },
        ],
      };

      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        data: invalidData,
        success: true,
      });

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      render(
        <EnhancedCompetitiveAnalysis
          brandName="Tesla"
          focusTopic="electric vehicle innovation"
          competitors={['Ford']}
        />
      );

      await waitFor(() => {
        // Should show data validation warnings
        expect(consoleSpy).toHaveBeenCalledWith(
          expect.stringContaining('Invalid data detected')
        );
      });

      consoleSpy.mockRestore();
    });
  });
});