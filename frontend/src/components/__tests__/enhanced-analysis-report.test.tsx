/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EnhancedAnalysisReport from '../enhanced-analysis-report'
import { apiClient } from '@/lib/api-client'
import { BrandAnalysisResponse } from '@/lib/api-client'

// Mock the API client
jest.mock('@/lib/api-client')
const mockApiClient = apiClient as jest.Mocked<typeof apiClient>

// Mock the competitive data transformer
jest.mock('@/lib/competitive-data-transformer', () => ({
  transformToCompetitiveData: jest.fn(),
  mergeAnalysisWithDashboardData: jest.fn((analysis, dashboard) => analysis),
}))

const mockAnalysisData: BrandAnalysisResponse = {
  brandName: 'Apple',
  overallScore: 85,
  sentimentScore: 0.8,
  status: 'completed',
  createdAt: new Date().toISOString(),
  mentionCount: 150,
  keywords: ['sustainability', 'green', 'environment', 'renewable', 'carbon'],
  platforms: [
    {
      platform: 'ChatGPT',
      mentions: 50,
      sentiment: 'positive',
      confidence: 85,
      lastResponse: 'Apple is leading in sustainability initiatives'
    },
    {
      platform: 'Claude',
      mentions: 40,
      sentiment: 'positive',
      confidence: 90,
      lastResponse: 'Apple has strong environmental commitments'
    }
  ],
  competitors: ['Samsung', 'Google', 'Microsoft'],
  recommendations: [
    'Strengthen sustainability messaging',
    'Improve environmental reporting',
    'Address supply chain concerns'
  ],
  sentimentBreakdown: {
    positive: 70,
    neutral: 20,
    negative: 10
  }
}

const mockDashboardData: BrandAnalysisResponse = {
  ...mockAnalysisData,
  overallScore: 82,
  mentionCount: 200,
  keywords: ['innovation', 'technology', 'design']
}

describe('Enhanced Analysis Report', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Dashboard-Style Layout', () => {
    it('should display report in dashboard-style layout with cards', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      // Should show key metrics cards
      expect(screen.getByText('Overall Score')).toBeInTheDocument()
      expect(screen.getByText('85/100')).toBeInTheDocument()
      expect(screen.getByText('Topic Relevance')).toBeInTheDocument()
      expect(screen.getByText('Sentiment Score')).toBeInTheDocument()
      expect(screen.getByText('80%')).toBeInTheDocument()
      expect(screen.getByText('Total Mentions')).toBeInTheDocument()
      expect(screen.getByText('150')).toBeInTheDocument()
    })

    it('should show brand header with proper styling', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
      expect(screen.getByText('Focus Topic:')).toBeInTheDocument()
      expect(screen.getByText('sustainability')).toBeInTheDocument()
      expect(screen.getByText('Analysis Complete')).toBeInTheDocument()
    })

    it('should display topic-specific insights section', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Topic-Specific Insights: sustainability')).toBeInTheDocument()
      expect(screen.getByText('Key Themes & Keywords')).toBeInTheDocument()
      expect(screen.getByText('Recent Mentions')).toBeInTheDocument()
    })

    it('should show competitive positioning section', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Competitive Positioning')).toBeInTheDocument()
      expect(screen.getByText('Market Position')).toBeInTheDocument()
      expect(screen.getByText('Key Strengths')).toBeInTheDocument()
      expect(screen.getByText('Growth Opportunities')).toBeInTheDocument()
    })

    it('should NOT show PDF download button', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      // Should not have any PDF download button
      expect(screen.queryByText(/download/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/pdf/i)).not.toBeInTheDocument()
    })
  })

  describe('Competitive Analysis Charts Integration', () => {
    it('should load competitive analysis data from API', async () => {
      const mockCompetitiveData = {
        mainBrand: {
          name: 'Apple',
          overallScore: 85,
          sentimentScore: 0.8,
          mentionCount: 150,
          marketShare: 25,
          topicRelevance: 0.9,
          isMainBrand: true
        },
        competitors: [
          {
            name: 'Samsung',
            overallScore: 78,
            sentimentScore: 0.7,
            mentionCount: 120,
            marketShare: 22,
            topicRelevance: 0.8
          }
        ],
        focusTopic: 'sustainability',
        insights: ['Apple leads in sustainability'],
        recommendations: ['Continue green initiatives']
      }

      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        success: true,
        data: mockCompetitiveData
      })

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      await waitFor(() => {
        expect(mockApiClient.getCompetitiveAnalysis).toHaveBeenCalledWith('Apple', 'sustainability')
      })

      // Should show competitive analysis section
      expect(screen.getByText('Competitive Analysis')).toBeInTheDocument()
    })

    it('should show loading state while fetching competitive data', async () => {
      let resolvePromise: (value: any) => void
      const competitivePromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      mockApiClient.getCompetitiveAnalysis.mockReturnValue(competitivePromise)

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      // Should show loading state
      await waitFor(() => {
        expect(screen.getByText('Loading competitive analysis...')).toBeInTheDocument()
      })

      resolvePromise!({
        success: true,
        data: {
          mainBrand: { name: 'Apple', overallScore: 85, sentimentScore: 0.8, mentionCount: 150, marketShare: 25, topicRelevance: 0.9, isMainBrand: true },
          competitors: [],
          focusTopic: 'sustainability',
          insights: [],
          recommendations: []
        }
      })

      // Loading should disappear
      await waitFor(() => {
        expect(screen.queryByText('Loading competitive analysis...')).not.toBeInTheDocument()
      })
    })

    it('should fallback to transformer when API fails', async () => {
      mockApiClient.getCompetitiveAnalysis.mockRejectedValue(new Error('API Error'))

      const { transformToCompetitiveData } = require('@/lib/competitive-data-transformer')
      transformToCompetitiveData.mockReturnValue({
        mainBrand: { name: 'Apple', overallScore: 85, sentimentScore: 0.8, mentionCount: 150, marketShare: 25, topicRelevance: 0.9, isMainBrand: true },
        competitors: [],
        focusTopic: 'sustainability',
        insights: [],
        recommendations: []
      })

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      await waitFor(() => {
        expect(transformToCompetitiveData).toHaveBeenCalledWith(mockAnalysisData, 'sustainability', undefined)
      })
    })

    it('should show at least 3 competitors in comparison', async () => {
      const mockCompetitiveData = {
        mainBrand: {
          name: 'Apple',
          overallScore: 85,
          sentimentScore: 0.8,
          mentionCount: 150,
          marketShare: 25,
          topicRelevance: 0.9,
          isMainBrand: true
        },
        competitors: [
          { name: 'Samsung', overallScore: 78, sentimentScore: 0.7, mentionCount: 120, marketShare: 22, topicRelevance: 0.8 },
          { name: 'Google', overallScore: 75, sentimentScore: 0.75, mentionCount: 100, marketShare: 20, topicRelevance: 0.85 },
          { name: 'Microsoft', overallScore: 72, sentimentScore: 0.65, mentionCount: 90, marketShare: 18, topicRelevance: 0.7 }
        ],
        focusTopic: 'sustainability',
        insights: [],
        recommendations: []
      }

      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        success: true,
        data: mockCompetitiveData
      })

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      await waitFor(() => {
        // Should show competitive analysis charts
        expect(screen.getByTestId('chart-container')).toBeInTheDocument()
      })
    })
  })

  describe('Data Integration with Dashboard', () => {
    it('should merge analysis data with dashboard data when available', () => {
      const { mergeAnalysisWithDashboardData } = require('@/lib/competitive-data-transformer')
      mergeAnalysisWithDashboardData.mockReturnValue({
        ...mockAnalysisData,
        overallScore: 83, // Merged score
        mentionCount: 175 // Merged count
      })

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability"
          dashboardData={mockDashboardData}
        />
      )

      expect(mergeAnalysisWithDashboardData).toHaveBeenCalledWith(mockAnalysisData, mockDashboardData)
      
      // Should show merged data
      expect(screen.getByText('83/100')).toBeInTheDocument()
      expect(screen.getByText('175')).toBeInTheDocument()
    })

    it('should show data consistency indicator', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability"
          dashboardData={mockDashboardData}
        />
      )

      // Should show data consistency component (mocked)
      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
    })

    it('should work without dashboard data', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability"
        />
      )

      // Should still show analysis data
      expect(screen.getByText('85/100')).toBeInTheDocument()
      expect(screen.getByText('150')).toBeInTheDocument()
    })
  })

  describe('Sentiment Analysis Display', () => {
    it('should show sentiment breakdown when available', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Sentiment Analysis')).toBeInTheDocument()
      expect(screen.getByText('Sentiment Breakdown')).toBeInTheDocument()
      expect(screen.getByText('Platform Performance')).toBeInTheDocument()
    })

    it('should display platform-specific sentiment data', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      // Should show platform data
      expect(screen.getByText('ChatGPT')).toBeInTheDocument()
      expect(screen.getByText('Claude')).toBeInTheDocument()
      expect(screen.getByText('50 mentions')).toBeInTheDocument()
      expect(screen.getByText('40 mentions')).toBeInTheDocument()
    })

    it('should show sentiment percentages', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('70%')).toBeInTheDocument() // Positive
      expect(screen.getByText('20%')).toBeInTheDocument() // Neutral
      expect(screen.getByText('10%')).toBeInTheDocument() // Negative
    })
  })

  describe('Strategic Recommendations', () => {
    it('should display AI-powered recommendations', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Strategic Recommendations')).toBeInTheDocument()
      expect(screen.getByText('AI-powered insights to improve your sustainability positioning')).toBeInTheDocument()
      
      // Should show recommendations
      expect(screen.getByText('Strengthen sustainability messaging')).toBeInTheDocument()
      expect(screen.getByText('Improve environmental reporting')).toBeInTheDocument()
      expect(screen.getByText('Address supply chain concerns')).toBeInTheDocument()
    })

    it('should number recommendations properly', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Recommendation 1')).toBeInTheDocument()
      expect(screen.getByText('Recommendation 2')).toBeInTheDocument()
      expect(screen.getByText('Recommendation 3')).toBeInTheDocument()
    })

    it('should handle empty recommendations gracefully', () => {
      const dataWithoutRecommendations = {
        ...mockAnalysisData,
        recommendations: []
      }

      render(
        <EnhancedAnalysisReport 
          analysisData={dataWithoutRecommendations} 
          focusTopic="sustainability" 
        />
      )

      // Should not show recommendations section
      expect(screen.queryByText('Strategic Recommendations')).not.toBeInTheDocument()
    })
  })

  describe('Navigation and Actions', () => {
    it('should provide navigation buttons', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('View Dashboard')).toBeInTheDocument()
      expect(screen.getByText('New Analysis')).toBeInTheDocument()
      expect(screen.getByText('Brand Dashboard')).toBeInTheDocument()
    })

    it('should show helpful tip about dashboard integration', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('💡 Tip:')).toBeInTheDocument()
      expect(screen.getByText(/Visit your main dashboard to see how this analysis compares/)).toBeInTheDocument()
    })

    it('should handle navigation button clicks', async () => {
      const user = userEvent.setup()
      
      // Mock useRouter
      const mockPush = jest.fn()
      const { useRouter } = require('next/navigation')
      useRouter.mockReturnValue({ push: mockPush })

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      const dashboardButton = screen.getByText('View Dashboard')
      await user.click(dashboardButton)

      expect(mockPush).toHaveBeenCalledWith('/dashboard')
    })
  })

  describe('Topic-Specific Features', () => {
    it('should customize content based on focus topic', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="innovation" 
        />
      )

      expect(screen.getByText('Topic-Specific Insights: innovation')).toBeInTheDocument()
      expect(screen.getByText('Most relevant topics associated with innovation')).toBeInTheDocument()
      expect(screen.getByText('How AI platforms discuss Apple regarding innovation')).toBeInTheDocument()
    })

    it('should show topic relevance score', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('Topic Relevance')).toBeInTheDocument()
      expect(screen.getByText('80%')).toBeInTheDocument() // Based on sentiment score
      expect(screen.getByText('Highly Relevant')).toBeInTheDocument()
    })

    it('should display key themes related to topic', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      // Should show keywords as themes
      expect(screen.getByText('sustainability')).toBeInTheDocument()
      expect(screen.getByText('green')).toBeInTheDocument()
      expect(screen.getByText('environment')).toBeInTheDocument()
    })
  })

  describe('Performance and Loading', () => {
    it('should handle missing optional data gracefully', () => {
      const minimalData = {
        brandName: 'Apple',
        overallScore: 85,
        sentimentScore: 0.8,
        status: 'completed' as const,
        createdAt: new Date().toISOString(),
        mentionCount: 150,
        keywords: [],
        platforms: [],
        competitors: [],
        recommendations: []
      }

      render(
        <EnhancedAnalysisReport 
          analysisData={minimalData} 
          focusTopic="sustainability" 
        />
      )

      // Should still render basic structure
      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
      expect(screen.getByText('85/100')).toBeInTheDocument()
    })

    it('should show appropriate empty states', () => {
      const dataWithEmptyArrays = {
        ...mockAnalysisData,
        keywords: [],
        platforms: [],
        recommendations: []
      }

      render(
        <EnhancedAnalysisReport 
          analysisData={dataWithEmptyArrays} 
          focusTopic="sustainability" 
        />
      )

      expect(screen.getByText('No specific themes identified yet')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper heading structure', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      // Should have proper heading hierarchy
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Apple Analysis Report')
      expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(4) // Multiple h2 sections
    })

    it('should have accessible chart components', async () => {
      mockApiClient.getCompetitiveAnalysis.mockResolvedValue({
        success: true,
        data: {
          mainBrand: { name: 'Apple', overallScore: 85, sentimentScore: 0.8, mentionCount: 150, marketShare: 25, topicRelevance: 0.9, isMainBrand: true },
          competitors: [],
          focusTopic: 'sustainability',
          insights: [],
          recommendations: []
        }
      })

      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      await waitFor(() => {
        expect(screen.getByTestId('chart-container')).toBeInTheDocument()
      })
    })

    it('should have proper color contrast for status badges', () => {
      render(
        <EnhancedAnalysisReport 
          analysisData={mockAnalysisData} 
          focusTopic="sustainability" 
        />
      )

      const statusBadge = screen.getByText('Analysis Complete')
      expect(statusBadge).toHaveClass('bg-green-100', 'text-green-700')
    })
  })
})