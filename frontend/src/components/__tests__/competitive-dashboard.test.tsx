import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import CompetitiveDashboard from '../competitive-dashboard'
import { useCompetitiveAnalysis } from '@/hooks/use-competitive-analysis'

// Mock the hook
jest.mock('@/hooks/use-competitive-analysis')
const mockUseCompetitiveAnalysis = useCompetitiveAnalysis as jest.MockedFunction<typeof useCompetitiveAnalysis>

// Mock the charts component
jest.mock('../competitive-analysis-charts', () => {
  return function MockCompetitiveAnalysisCharts({ data }: any) {
    return (
      <div data-testid="competitive-charts">
        <div>Charts for {data.focusTopic}</div>
        <div>Main brand: {data.mainBrand.name}</div>
        <div>Competitors: {data.competitors.length}</div>
      </div>
    )
  }
})

// Mock UI components
jest.mock('@/components/ui/competitive-error-state', () => {
  return function MockCompetitiveErrorState({ error, onRetry, onReset }: any) {
    return (
      <div data-testid="error-state">
        <div>Error: {error}</div>
        <button onClick={onRetry}>Retry</button>
        <button onClick={onReset}>Reset</button>
      </div>
    )
  }
})

jest.mock('@/components/ui/competitive-loading-skeleton', () => {
  return function MockCompetitiveLoadingSkeleton({ variant }: any) {
    return <div data-testid="loading-skeleton">Loading {variant}...</div>
  }
})

const mockAnalysisData = {
  analysis_id: 'test-123',
  brand_name: 'TestBrand',
  focus_topic: 'sustainability',
  competitors: [
    {
      competitor_name: 'Competitor A',
      overall_score: 85,
      sentiment_score: 0.7,
      mention_count: 1500,
      market_share_percentage: 25.5,
      topic_relevance_score: 0.8,
      competitive_strengths: ['Strong brand recognition', 'Innovation'],
      competitive_weaknesses: ['Higher pricing'],
      key_differentiators: ['Premium positioning']
    },
    {
      competitor_name: 'Competitor B',
      overall_score: 72,
      sentiment_score: 0.6,
      mention_count: 1200,
      market_share_percentage: 18.3,
      topic_relevance_score: 0.7,
      competitive_strengths: ['Cost efficiency'],
      competitive_weaknesses: ['Limited innovation'],
      key_differentiators: ['Value pricing']
    }
  ],
  market_position: {
    market_position: 'leader',
    market_share_estimate: 32.1,
    competitive_advantages: ['Market leadership', 'Strong brand'],
    competitive_gaps: ['Limited emerging market presence'],
    positioning_summary: 'Strong market leader with premium positioning',
    topic_relevance_score: 0.85
  },
  competitive_advantages: ['Market leadership', 'Strong brand recognition'],
  competitive_gaps: ['Limited emerging market presence', 'Higher pricing'],
  insights: ['Strong competitive position', 'Opportunity in emerging markets'],
  recommendations: [
    {
      recommendation_id: 'rec-1',
      title: 'Expand emerging markets',
      description: 'Focus on expanding presence in emerging markets',
      priority: 'high' as const,
      category: 'strategy',
      expected_impact: 'Significant market share growth',
      implementation_effort: 'medium' as const,
      timeline: '6-12 months',
      success_metrics: ['Market share increase', 'Revenue growth'],
      related_competitors: ['Competitor A']
    }
  ],
  analysis_timestamp: '2024-01-15T10:00:00Z',
  cost_metrics: {
    processing_time_seconds: 45,
    api_calls: 3,
    estimated_cost_usd: 0.15,
    tokens_used: 2500
  }
}

const mockChartData = {
  mainBrand: {
    name: 'TestBrand',
    overallScore: 88,
    sentimentScore: 0.75,
    mentionCount: 2000,
    marketShare: 32.1,
    topicRelevance: 0.85,
    competitiveAdvantages: ['Market leadership'],
    competitiveGaps: ['Limited emerging markets'],
    isMainBrand: true as const
  },
  competitors: [
    {
      name: 'Competitor A',
      overallScore: 85,
      sentimentScore: 0.7,
      mentionCount: 1500,
      marketShare: 25.5,
      topicRelevance: 0.8,
      competitiveStrengths: ['Strong brand'],
      competitiveWeaknesses: ['Higher pricing'],
      keyDifferentiators: ['Premium positioning'],
      isMainBrand: false as const
    }
  ],
  marketPosition: {
    position: 'leader' as const,
    marketShare: 32.1,
    positioningSummary: 'Strong market leader',
    topicAuthority: 85
  },
  focusTopic: 'sustainability',
  insights: ['Strong competitive position'],
  recommendations: [
    {
      title: 'Expand emerging markets',
      description: 'Focus on expansion',
      priority: 'high' as const,
      category: 'strategy',
      expectedImpact: 'Significant growth',
      implementationEffort: 'medium' as const,
      timeline: '6-12 months'
    }
  ],
  analysisMetadata: {
    analysisId: 'test-123',
    timestamp: '2024-01-15T10:00:00Z',
    costMetrics: {},
    dataSources: ['api']
  }
}

describe('CompetitiveDashboard', () => {
  const defaultProps = {
    brandName: 'TestBrand',
    focusTopic: 'sustainability',
    competitors: ['Competitor A', 'Competitor B'],
    userId: 'user-123'
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders loading state correctly', () => {
    mockUseCompetitiveAnalysis.mockReturnValue({
      data: null,
      chartData: null,
      trendData: null,
      loading: true,
      error: null,
      progress: 45,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    expect(screen.getByText('Competitive Dashboard')).toBeInTheDocument()
    expect(screen.getByText('45% complete')).toBeInTheDocument()
    expect(screen.getByTestId('loading-skeleton')).toBeInTheDocument()
  })

  it('renders error state correctly', () => {
    const mockRetry = jest.fn()
    const mockReset = jest.fn()

    mockUseCompetitiveAnalysis.mockReturnValue({
      data: null,
      chartData: null,
      trendData: null,
      loading: false,
      error: 'API connection failed',
      progress: 0,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: mockReset,
      retry: mockRetry
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    expect(screen.getByTestId('error-state')).toBeInTheDocument()
    expect(screen.getByText('Error: API connection failed')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Retry'))
    expect(mockRetry).toHaveBeenCalled()

    fireEvent.click(screen.getByText('Reset'))
    expect(mockReset).toHaveBeenCalled()
  })

  it('renders dashboard with data correctly', () => {
    mockUseCompetitiveAnalysis.mockReturnValue({
      data: mockAnalysisData,
      chartData: mockChartData,
      trendData: null,
      loading: false,
      error: null,
      progress: 0,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    // Check header
    expect(screen.getByText('Competitive Dashboard')).toBeInTheDocument()
    expect(screen.getByText('TestBrand vs 2 competitors in sustainability')).toBeInTheDocument()

    // Check view selector
    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Charts & Analytics')).toBeInTheDocument()
    expect(screen.getByText('Key Insights')).toBeInTheDocument()
    expect(screen.getByText('Recommendations')).toBeInTheDocument()

    // Check key metrics (using getAllByText to handle duplicates)
    expect(screen.getAllByText('Market Position')).toHaveLength(2) // One in metrics, one in section
    expect(screen.getAllByText('Market Share')).toHaveLength(2) // One in metrics, one in section
    expect(screen.getAllByText('Topic Authority')).toHaveLength(2) // One in metrics, one in section

    // Check market position data
    expect(screen.getByText('Leader')).toBeInTheDocument()
    expect(screen.getAllByText('32.1%')).toHaveLength(2) // One in metrics, one in section
    expect(screen.getAllByText('85%')).toHaveLength(2) // One in metrics, one in section
  })

  it('switches between different views', () => {
    mockUseCompetitiveAnalysis.mockReturnValue({
      data: mockAnalysisData,
      chartData: mockChartData,
      trendData: null,
      loading: false,
      error: null,
      progress: 0,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    // Switch to charts view
    fireEvent.click(screen.getByText('Charts & Analytics'))
    expect(screen.getByTestId('competitive-charts')).toBeInTheDocument()
    expect(screen.getByText('Charts for sustainability')).toBeInTheDocument()

    // Switch to insights view
    fireEvent.click(screen.getByRole('button', { name: /key insights/i }))
    expect(screen.getAllByText('Key Insights')).toHaveLength(2) // Button and section title
    expect(screen.getByText('Strong competitive position')).toBeInTheDocument()

    // Switch to recommendations view
    fireEvent.click(screen.getByText('Recommendations'))
    expect(screen.getByText('Strategic Recommendations')).toBeInTheDocument()
    expect(screen.getByText('Expand emerging markets')).toBeInTheDocument()
  })

  it('handles refresh functionality', async () => {
    const mockAnalyzeCompetitors = jest.fn()
    const mockGetChartData = jest.fn()

    mockUseCompetitiveAnalysis.mockReturnValue({
      data: mockAnalysisData,
      chartData: mockChartData,
      trendData: null,
      loading: false,
      error: null,
      progress: 0,
      analyzeCompetitors: mockAnalyzeCompetitors,
      getChartData: mockGetChartData,
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    fireEvent.click(screen.getByText('Refresh'))

    await waitFor(() => {
      expect(mockAnalyzeCompetitors).toHaveBeenCalledWith({
        brand_name: 'TestBrand',
        focus_topic: 'sustainability',
        competitors: ['Competitor A', 'Competitor B']
      })
      expect(mockGetChartData).toHaveBeenCalledWith(
        'TestBrand',
        'sustainability',
        ['Competitor A', 'Competitor B'],
        'user-123'
      )
    })
  })

  it('handles expand/collapse functionality', () => {
    mockUseCompetitiveAnalysis.mockReturnValue({
      data: mockAnalysisData,
      chartData: mockChartData,
      trendData: null,
      loading: false,
      error: null,
      progress: 0,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    const expandButton = screen.getByText('Expand')
    fireEvent.click(expandButton)

    expect(screen.getByText('Collapse')).toBeInTheDocument()
  })

  it('calls onDataUpdate when data changes', () => {
    const mockOnDataUpdate = jest.fn()

    mockUseCompetitiveAnalysis.mockReturnValue({
      data: mockAnalysisData,
      chartData: mockChartData,
      trendData: null,
      loading: false,
      error: null,
      progress: 0,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} onDataUpdate={mockOnDataUpdate} />)

    expect(mockOnDataUpdate).toHaveBeenCalledWith(mockAnalysisData)
  })

  it('renders empty state when no data', () => {
    mockUseCompetitiveAnalysis.mockReturnValue({
      data: null,
      chartData: null,
      trendData: null,
      loading: false,
      error: null,
      progress: 0,
      analyzeCompetitors: jest.fn(),
      getChartData: jest.fn(),
      analyzeTrends: jest.fn(),
      batchAnalyze: jest.fn(),
      reset: jest.fn(),
      retry: jest.fn()
    })

    render(<CompetitiveDashboard {...defaultProps} />)

    expect(screen.getByText('No Analysis Data')).toBeInTheDocument()
    expect(screen.getByText('Start by analyzing your competitive landscape')).toBeInTheDocument()
    expect(screen.getByText('Start Analysis')).toBeInTheDocument()
  })
})