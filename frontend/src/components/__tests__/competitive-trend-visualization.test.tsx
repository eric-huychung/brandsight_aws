import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import CompetitiveTrendVisualization from '../competitive-trend-visualization'
import type { CompetitiveTrendVisualizationData } from '../competitive-trend-visualization'

// Mock the chart components since they use Recharts
jest.mock('../ui/competitive-trend-chart', () => {
  return function MockCompetitiveTrendChart({ trendData }: any) {
    return <div data-testid="competitive-trend-chart">Trend Chart: {trendData.length} trends</div>
  }
})

jest.mock('../ui/competitive-trend-indicators', () => {
  return function MockCompetitiveTrendIndicators({ indicators }: any) {
    return <div data-testid="competitive-trend-indicators">Indicators: {indicators.length} indicators</div>
  }
})

jest.mock('../ui/competitive-historical-comparison', () => {
  return function MockCompetitiveHistoricalComparison({ historicalData }: any) {
    return <div data-testid="competitive-historical-comparison">Historical: {historicalData.length} points</div>
  }
})

jest.mock('../ui/competitive-trend-predictions', () => {
  return function MockCompetitiveTrendPredictions({ predictions }: any) {
    return <div data-testid="competitive-trend-predictions">Predictions: {predictions.length} predictions</div>
  }
})

const mockTrendData: CompetitiveTrendVisualizationData = {
  brand_name: "TestBrand",
  focus_topic: "AI Technology",
  competitors: ["Competitor A", "Competitor B"],
  analysis_period: {
    start_date: "2024-01-01",
    end_date: "2024-06-01"
  },
  trend_data: [
    {
      metric_name: "sentiment_score",
      brand_name: "TestBrand",
      data: [
        {
          date: "2024-01-01",
          timestamp: "2024-01-01T00:00:00Z",
          value: 75
        }
      ],
      trend_direction: "increasing",
      trend_strength: 0.8,
      isMainBrand: true
    }
  ],
  trend_indicators: [
    {
      brand_name: "TestBrand",
      metric_name: "sentiment_score",
      current_value: 75,
      previous_value: 70,
      percent_change: 7.1,
      trend_direction: "increasing",
      trend_strength: 0.8,
      period: "Last 30 days",
      isMainBrand: true,
      confidence: 0.9
    }
  ],
  historical_data: [
    {
      period: "Q1 2024",
      timestamp: "2024-03-31T00:00:00Z",
      brand_name: "TestBrand",
      metric_name: "sentiment_score",
      value: 75,
      period_type: "quarterly",
      isMainBrand: true
    }
  ],
  comparison_periods: [
    {
      label: "Q1 2024",
      start_date: "2024-01-01",
      end_date: "2024-03-31",
      period_type: "quarterly"
    }
  ],
  predictions: [
    {
      timestamp: "2024-07-01T00:00:00Z",
      date: "2024-07-01",
      brand_name: "TestBrand",
      metric_name: "sentiment_score",
      predicted_value: 80,
      confidence_lower: 75,
      confidence_upper: 85,
      confidence_level: 0.85,
      prediction_method: "linear_regression",
      isMainBrand: true
    }
  ],
  prediction_historical: [
    {
      timestamp: "2024-06-01T00:00:00Z",
      date: "2024-06-01",
      brand_name: "TestBrand",
      metric_name: "sentiment_score",
      value: 75,
      isMainBrand: true
    }
  ],
  risk_factors: [
    {
      factor: "Market Volatility",
      impact: "high",
      probability: 0.6,
      description: "Potential market volatility could impact sentiment scores",
      affected_brands: ["TestBrand", "Competitor A"]
    }
  ],
  opportunities: [
    {
      opportunity: "AI Innovation Leadership",
      potential: "high",
      timeframe: "6 months",
      description: "Opportunity to lead in AI innovation space",
      recommended_actions: ["Increase R&D investment", "Launch marketing campaign"]
    }
  ],
  insights: [
    "TestBrand shows strong upward trend in sentiment",
    "Competitive positioning is improving"
  ],
  market_summary: "Overall market shows positive sentiment trends with TestBrand leading the pack."
}

describe('CompetitiveTrendVisualization', () => {
  it('renders without crashing', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('Competitive Trend Analysis')).toBeInTheDocument()
  })

  it('displays correct brand name and focus topic', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('TestBrand')).toBeInTheDocument()
    expect(screen.getByText('AI Technology')).toBeInTheDocument()
  })

  it('shows summary statistics', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('1')).toBeInTheDocument() // Metrics tracked
    expect(screen.getByText('3')).toBeInTheDocument() // Brands analyzed (TestBrand + 2 competitors)
  })

  it('renders all tab options', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Indicators')).toBeInTheDocument()
    expect(screen.getByText('Historical')).toBeInTheDocument()
    expect(screen.getByText('Predictions')).toBeInTheDocument()
  })

  it('switches between tabs correctly', async () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    
    // Click on Indicators tab
    fireEvent.click(screen.getByText('Indicators'))
    await waitFor(() => {
      expect(screen.getByTestId('competitive-trend-indicators')).toBeInTheDocument()
    })

    // Click on Historical tab
    fireEvent.click(screen.getByText('Historical'))
    await waitFor(() => {
      expect(screen.getByTestId('competitive-historical-comparison')).toBeInTheDocument()
    })

    // Click on Predictions tab
    fireEvent.click(screen.getByText('Predictions'))
    await waitFor(() => {
      expect(screen.getByTestId('competitive-trend-predictions')).toBeInTheDocument()
    })
  })

  it('displays market summary when provided', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('Market Trend Summary')).toBeInTheDocument()
    expect(screen.getByText(mockTrendData.market_summary)).toBeInTheDocument()
  })

  it('displays key insights when provided', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('Key Insights')).toBeInTheDocument()
    expect(screen.getByText('TestBrand shows strong upward trend in sentiment')).toBeInTheDocument()
  })

  it('shows high-impact risk alert when present', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('High-Impact Risk Alert')).toBeInTheDocument()
    expect(screen.getByText('Market Volatility')).toBeInTheDocument()
  })

  it('shows high-potential opportunities when present', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    expect(screen.getByText('High-Potential Opportunities')).toBeInTheDocument()
    expect(screen.getByText('AI Innovation Leadership')).toBeInTheDocument()
  })

  it('handles refresh functionality', async () => {
    const mockRefresh = jest.fn().mockResolvedValue(undefined)
    render(<CompetitiveTrendVisualization data={mockTrendData} onRefresh={mockRefresh} />)
    
    const refreshButton = screen.getByText('Refresh')
    fireEvent.click(refreshButton)
    
    expect(mockRefresh).toHaveBeenCalled()
  })

  it('handles export functionality', () => {
    const mockExport = jest.fn()
    render(<CompetitiveTrendVisualization data={mockTrendData} onExport={mockExport} />)
    
    const pdfButton = screen.getByText('PDF')
    fireEvent.click(pdfButton)
    
    expect(mockExport).toHaveBeenCalledWith('pdf')
  })

  it('renders empty state when no data is available', () => {
    const emptyData = {
      ...mockTrendData,
      trend_data: [],
      predictions: []
    }
    
    render(<CompetitiveTrendVisualization data={emptyData} />)
    expect(screen.getByText('No trend data available')).toBeInTheDocument()
  })

  it('calculates trend direction statistics correctly', () => {
    const dataWithMultipleTrends = {
      ...mockTrendData,
      trend_data: [
        ...mockTrendData.trend_data,
        {
          metric_name: "market_share",
          brand_name: "TestBrand",
          data: [],
          trend_direction: "decreasing" as const,
          trend_strength: 0.6,
          isMainBrand: true
        }
      ]
    }
    
    render(<CompetitiveTrendVisualization data={dataWithMultipleTrends} />)
    
    // Should show 1 increasing trend in the summary
    const increasingTrends = screen.getAllByText('1')
    expect(increasingTrends.length).toBeGreaterThan(0)
  })

  it('displays correct analysis timespan', () => {
    render(<CompetitiveTrendVisualization data={mockTrendData} />)
    
    // Calculate expected days between start and end date
    const startDate = new Date('2024-01-01')
    const endDate = new Date('2024-06-01')
    const expectedDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    
    expect(screen.getByText(expectedDays.toString())).toBeInTheDocument()
  })

  it('shows loading state during refresh', async () => {
    const mockRefresh = jest.fn().mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    render(<CompetitiveTrendVisualization data={mockTrendData} onRefresh={mockRefresh} />)
    
    const refreshButton = screen.getByText('Refresh')
    fireEvent.click(refreshButton)
    
    expect(screen.getByText('Loading...')).toBeInTheDocument()
    
    await waitFor(() => {
      expect(screen.getByText('Refresh')).toBeInTheDocument()
    })
  })
})