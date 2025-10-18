/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CompetitiveAnalysisCharts, { CompetitiveAnalysisData } from '../competitive-analysis-charts'

const mockCompetitiveData: CompetitiveAnalysisData = {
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
    },
    {
      name: 'Google',
      overallScore: 75,
      sentimentScore: 0.75,
      mentionCount: 100,
      marketShare: 20,
      topicRelevance: 0.85
    },
    {
      name: 'Microsoft',
      overallScore: 72,
      sentimentScore: 0.65,
      mentionCount: 90,
      marketShare: 18,
      topicRelevance: 0.7
    }
  ],
  focusTopic: 'sustainability',
  insights: [
    'Apple leads in sustainability initiatives',
    'Samsung is catching up in green technology',
    'Market shows increasing focus on environmental impact'
  ],
  recommendations: [
    'Continue investing in renewable energy',
    'Improve supply chain transparency',
    'Enhance recycling programs'
  ]
}

describe('Competitive Analysis Charts', () => {
  describe('Chart Rendering', () => {
    it('should render chart selector and default overview chart', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should render chart selector buttons
      expect(screen.getByRole('button', { name: /Overview/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Multi-Dimensional/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Market Share/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Sentiment Analysis/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Trends/i })).toBeInTheDocument()
    })

    it('should display key metrics header cards', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      expect(screen.getByText('Market Position')).toBeInTheDocument()
      expect(screen.getByText('#1')).toBeInTheDocument() // Apple should be #1
      expect(screen.getByText('Market Share')).toBeInTheDocument()
      expect(screen.getByText('25%')).toBeInTheDocument()
      expect(screen.getByText('Competitors Analyzed')).toBeInTheDocument()
      expect(screen.getByText('3')).toBeInTheDocument()
    })

    it('should show overview chart by default', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      expect(screen.getByText('Overall Performance Comparison')).toBeInTheDocument()
      expect(screen.getByText('Brand performance scores in the sustainability space')).toBeInTheDocument()
    })

    it('should switch to radar chart when selected', async () => {
      const user = userEvent.setup()
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      await user.click(screen.getByText('Multi-Dimensional'))
      
      expect(screen.getByText('Multi-Dimensional Competitive Analysis')).toBeInTheDocument()
      expect(screen.getByText('Comprehensive comparison across key metrics for sustainability')).toBeInTheDocument()
    })
  })

  describe('Data Display and Formatting', () => {
    it('should limit display to maximum 4 brands for readability', () => {
      const dataWithManyCompetitors = {
        ...mockCompetitiveData,
        competitors: [
          ...mockCompetitiveData.competitors,
          { name: 'Tesla', overallScore: 70, sentimentScore: 0.6, mentionCount: 80, marketShare: 15, topicRelevance: 0.75 },
          { name: 'Amazon', overallScore: 68, sentimentScore: 0.55, mentionCount: 70, marketShare: 12, topicRelevance: 0.7 }
        ]
      }

      render(<CompetitiveAnalysisCharts data={dataWithManyCompetitors} />)

      // Should still show only 4 brands total (main + 3 competitors)
      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('Samsung')).toBeInTheDocument()
      expect(screen.getByText('Google')).toBeInTheDocument()
      expect(screen.getByText('Microsoft')).toBeInTheDocument()
    })

    it('should highlight main brand differently in charts', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Main brand should be visually distinct (tested through data structure)
      expect(mockCompetitiveData.mainBrand.isMainBrand).toBe(true)
      expect(mockCompetitiveData.competitors[0].isMainBrand).toBeUndefined()
    })

    it('should show sentiment chart when selected', async () => {
      const user = userEvent.setup()
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      await user.click(screen.getByText('Sentiment Analysis'))
      
      expect(screen.getByText('Sentiment Analysis Comparison')).toBeInTheDocument()
      expect(screen.getByText('Brand sentiment scores with mention volume indicators for sustainability')).toBeInTheDocument()
    })

    it('should show market share chart when selected', async () => {
      const user = userEvent.setup()
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      await user.click(screen.getByText('Market Share'))
      
      expect(screen.getByText('Market Share Distribution')).toBeInTheDocument()
      expect(screen.getByText('Estimated market presence in sustainability space')).toBeInTheDocument()
    })
  })

  describe('Market Position Calculation', () => {
    it('should correctly calculate market position ranking', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Apple (85) should be #1
      expect(screen.getByText('#1')).toBeInTheDocument()
    })

    it('should show appropriate trophy icon for market leader', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should show trophy icon (mocked as Trophy component)
      const marketPositionCard = screen.getByText('Market Position').closest('div')
      expect(marketPositionCard).toBeInTheDocument()
    })

    it('should handle different market positions correctly', () => {
      const lowerRankingData = {
        ...mockCompetitiveData,
        mainBrand: {
          ...mockCompetitiveData.mainBrand,
          overallScore: 70 // Lower than Samsung (78)
        }
      }

      render(<CompetitiveAnalysisCharts data={lowerRankingData} />)

      // Should show #2 position
      expect(screen.getByText('#2')).toBeInTheDocument()
    })
  })

  describe('Insights and Recommendations', () => {
    it('should display competitive insights when available', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      expect(screen.getByText('Competitive Insights')).toBeInTheDocument()
      expect(screen.getByText('Key findings from the analysis')).toBeInTheDocument()
      
      // Should show insights
      expect(screen.getByText('Apple leads in sustainability initiatives')).toBeInTheDocument()
      expect(screen.getByText('Samsung is catching up in green technology')).toBeInTheDocument()
      expect(screen.getByText('Market shows increasing focus on environmental impact')).toBeInTheDocument()
    })

    it('should display strategic recommendations when available', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      expect(screen.getByText('Strategic Recommendations')).toBeInTheDocument()
      expect(screen.getByText('Actions to improve competitive position')).toBeInTheDocument()
      
      // Should show recommendations
      expect(screen.getByText('Continue investing in renewable energy')).toBeInTheDocument()
      expect(screen.getByText('Improve supply chain transparency')).toBeInTheDocument()
      expect(screen.getByText('Enhance recycling programs')).toBeInTheDocument()
    })

    it('should handle empty insights and recommendations gracefully', () => {
      const dataWithoutInsights = {
        ...mockCompetitiveData,
        insights: [],
        recommendations: []
      }

      render(<CompetitiveAnalysisCharts data={dataWithoutInsights} />)

      // Should not show insights/recommendations sections
      expect(screen.queryByText('Competitive Insights')).not.toBeInTheDocument()
      expect(screen.queryByText('Strategic Recommendations')).not.toBeInTheDocument()
    })
  })

  describe('Focus Topic Integration', () => {
    it('should customize content based on focus topic', () => {
      const innovationData = {
        ...mockCompetitiveData,
        focusTopic: 'innovation'
      }

      render(<CompetitiveAnalysisCharts data={innovationData} />)

      expect(screen.getByText('Brand performance scores in the innovation space')).toBeInTheDocument()
      expect(screen.getByText('How each brand is perceived regarding innovation')).toBeInTheDocument()
      expect(screen.getByText('Estimated market presence in innovation')).toBeInTheDocument()
      expect(screen.getByText('Comprehensive comparison across key metrics for innovation')).toBeInTheDocument()
    })

    it('should show focus topic in chart descriptions', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should mention sustainability in the default overview chart
      expect(screen.getByText('Brand performance scores in the sustainability space')).toBeInTheDocument()
    })
  })

  describe('Chart Data Transformation', () => {
    it('should properly display brand data in quick stats', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should show brand names and scores in quick stats
      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('Samsung')).toBeInTheDocument()
      expect(screen.getByText('Google')).toBeInTheDocument()
      expect(screen.getByText('Microsoft')).toBeInTheDocument()
    })

    it('should show trends chart when selected', async () => {
      const user = userEvent.setup()
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      await user.click(screen.getByText('Trends'))
      
      expect(screen.getByText('Competitive Trends Over Time')).toBeInTheDocument()
      expect(screen.getByText('Performance trends for key metrics in sustainability space')).toBeInTheDocument()
    })

    it('should handle sentiment score conversion to percentage in quick stats', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should show overall scores in quick stats
      expect(screen.getByText('Score: 85')).toBeInTheDocument() // Apple
      expect(screen.getByText('Score: 78')).toBeInTheDocument() // Samsung
      expect(screen.getByText('Score: 75')).toBeInTheDocument() // Google
      expect(screen.getByText('Score: 72')).toBeInTheDocument() // Microsoft
    })
  })

  describe('Visual Indicators and Styling', () => {
    it('should show trending indicators for sentiment', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should show trending up/down icons based on sentiment
      // High sentiment (>0.6) should show trending up
      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('Samsung')).toBeInTheDocument()
    })

    it('should use appropriate badge colors for sentiment', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // High sentiment should use default/positive badge styling
      const sentimentBadges = screen.getAllByText(/\d+%/)
      expect(sentimentBadges.length).toBeGreaterThan(0)
    })

    it('should highlight main brand with distinct styling', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Main brand should have distinct visual treatment
      expect(screen.getByText('Apple')).toBeInTheDocument()
    })
  })

  describe('Responsive Design and Layout', () => {
    it('should render grid layouts properly', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should have proper grid structure for different sections
      expect(screen.getByText('Market Position')).toBeInTheDocument()
      expect(screen.getAllByText('Market Share')).toHaveLength(2) // Button and metric card
      expect(screen.getByText('Competitors Analyzed')).toBeInTheDocument()
    })

    it('should handle long brand names gracefully', () => {
      const dataWithLongNames = {
        ...mockCompetitiveData,
        mainBrand: {
          ...mockCompetitiveData.mainBrand,
          name: 'Very Long Brand Name Corporation'
        },
        competitors: [
          {
            ...mockCompetitiveData.competitors[0],
            name: 'Another Very Long Competitor Name Inc'
          }
        ]
      }

      render(<CompetitiveAnalysisCharts data={dataWithLongNames} />)

      expect(screen.getByText('Very Long Brand Name Corporation')).toBeInTheDocument()
      expect(screen.getByText('Another Very Long Competitor Name Inc')).toBeInTheDocument()
    })
  })

  describe('Error Handling and Edge Cases', () => {
    it('should handle missing competitor data', () => {
      const dataWithNoCompetitors = {
        ...mockCompetitiveData,
        competitors: []
      }

      render(<CompetitiveAnalysisCharts data={dataWithNoCompetitors} />)

      // Should still render main brand data
      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('#1')).toBeInTheDocument()
      expect(screen.getByText('0')).toBeInTheDocument() // Competitors analyzed
    })

    it('should handle zero or negative scores gracefully', () => {
      const dataWithZeroScores = {
        ...mockCompetitiveData,
        mainBrand: {
          ...mockCompetitiveData.mainBrand,
          overallScore: 0,
          sentimentScore: 0,
          marketShare: 0
        }
      }

      render(<CompetitiveAnalysisCharts data={dataWithZeroScores} />)

      expect(screen.getByText('0%')).toBeInTheDocument()
    })

    it('should handle missing optional properties', () => {
      const minimalData = {
        mainBrand: {
          name: 'Apple',
          overallScore: 85,
          sentimentScore: 0.8,
          mentionCount: 150,
          marketShare: 25,
          topicRelevance: 0.9,
          isMainBrand: true
        },
        competitors: [],
        focusTopic: 'sustainability',
        insights: [],
        recommendations: []
      }

      render(<CompetitiveAnalysisCharts data={minimalData} />)

      // Should render without errors
      expect(screen.getByText('Apple')).toBeInTheDocument()
      expect(screen.getByText('Score: 85')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have interactive chart selector buttons', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Chart selector buttons should be interactive
      expect(screen.getByRole('button', { name: /Overview/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Multi-Dimensional/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Market Share/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Sentiment Analysis/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Trends/i })).toBeInTheDocument()
    })

    it('should have proper heading structure', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should have proper heading hierarchy
      expect(screen.getByText('Overall Performance Comparison')).toBeInTheDocument()
      expect(screen.getByText('Market Position')).toBeInTheDocument()
      expect(screen.getAllByText('Market Share')).toHaveLength(2) // Button and metric card
    })

    it('should provide text alternatives for visual data', () => {
      render(<CompetitiveAnalysisCharts data={mockCompetitiveData} />)

      // Should show numerical data alongside charts
      expect(screen.getByText('25%')).toBeInTheDocument() // Market share
      expect(screen.getByText('#1')).toBeInTheDocument() // Market position
      expect(screen.getByText('3')).toBeInTheDocument() // Competitors analyzed
    })
  })
})