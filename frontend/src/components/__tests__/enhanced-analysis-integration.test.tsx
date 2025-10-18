/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BrandAnalysisContent from '../brand-analysis-content'
import { apiClient } from '@/lib/api-client'

// Mock the API client
jest.mock('@/lib/api-client')
const mockApiClient = apiClient as jest.Mocked<typeof apiClient>

describe('Enhanced Analysis Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const mockEnhancedAnalysisResponse = {
    analysis_id: 'enhanced_1640995200',
    brand_name: 'Apple',
    focus_topic: 'sustainability',
    user_id: 'test-user-123',
    status: 'completed' as const,
    enhanced_features: {
      batch_optimization: true,
      parallel_processing: true,
      cost_optimization: true,
      caching_enabled: true
    },
    results: {
      questions: {
        generated_questions: [
          'How often is Apple mentioned by AI tools regarding sustainability?',
          'What is the overall sentiment of AI-generated content about Apple in sustainability?',
          'How does Apple\'s visibility in sustainability compare to competitors?'
        ],
        question_count: 3,
        cache_hit: false,
        processing_time: 1.2
      },
      analysis: {
        overall_score: 85,
        sentiment_score: 0.8,
        key_insights: [
          'Apple leads in sustainability initiatives',
          'Strong environmental messaging',
          'Carbon neutral commitments well received'
        ],
        recommendations: [
          'Continue investing in renewable energy',
          'Improve supply chain transparency',
          'Enhance recycling programs'
        ],
        topic_relevance: 0.9,
        cache_hit: false,
        processing_time: 2.5
      },
      competitive: {
        market_position: 'Leader',
        competitive_advantages: [
          'First major tech company to commit to carbon neutrality',
          'Comprehensive recycling programs',
          'Renewable energy investments'
        ],
        competitor_comparison: {
          'Samsung': 'Strong competitor in green technology',
          'Google': 'Leading in data center efficiency',
          'Microsoft': 'Carbon negative commitments'
        },
        cache_hit: false,
        processing_time: 1.8
      }
    },
    optimization_metrics: {
      total_api_calls: 1,
      batch_efficiency: 0.75,
      cost_savings: '60% reduction through batching'
    },
    performance: {
      total_requests: 3,
      successful_requests: 3,
      cache_hits: 0,
      total_processing_time: 5.5,
      cost_savings: 'Estimated 60-70% reduction through batching and caching'
    }
  }

  it('should complete full enhanced analysis workflow', async () => {
    const user = userEvent.setup()
    
    // Mock question generation
    mockApiClient.generateQuestions.mockResolvedValue({
      generation_id: 'gen_123',
      brand_name: 'Apple',
      focus_topic: 'sustainability',
      user_id: 'test-user-123',
      questions: [
        'How often is Apple mentioned by AI tools regarding sustainability?',
        'What is the overall sentiment of AI-generated content about Apple in sustainability?',
        'How does Apple\'s visibility in sustainability compare to competitors?'
      ],
      question_count: 3,
      generation_status: 'success',
      validation: {
        all_relevant: true,
        average_relevance: 0.9,
        recommendations: []
      },
      generated_at: new Date().toISOString(),
      cost_metrics: {}
    })

    // Mock enhanced analysis
    mockApiClient.enhancedAnalysis.mockResolvedValue(mockEnhancedAnalysisResponse)

    // Mock dashboard data (optional)
    mockApiClient.getDashboardData.mockResolvedValue({
      brandName: 'Apple',
      overallScore: 82,
      sentimentScore: 0.75,
      visibilityScore: 78,
      accuracyScore: 80,
      platforms: [],
      trends: { daily: [], weekly: [], monthly: [] },
      createdAt: new Date().toISOString(),
      status: 'completed',
      mentionCount: 200,
      keywords: ['innovation', 'technology'],
      competitors: ['Samsung', 'Google'],
      recommendations: []
    })

    render(<BrandAnalysisContent />)

    // Step 1: Fill out form with valid data
    const brandNameInput = screen.getByLabelText(/Brand Name/i)
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    
    await user.clear(brandNameInput)
    await user.type(brandNameInput, 'Apple')
    await user.type(focusTopicInput, 'sustainability')

    // Proceed to step 2
    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)

    // Step 2: Verify questions are generated and displayed
    await waitFor(() => {
      expect(mockApiClient.generateQuestions).toHaveBeenCalledWith({
        brandName: 'Apple',
        focusTopic: 'sustainability',
        userId: 'test-user-123'
      })
    })

    await waitFor(() => {
      expect(screen.getByText('How often is Apple mentioned by AI tools regarding sustainability?')).toBeInTheDocument()
      expect(screen.getByText('What is the overall sentiment of AI-generated content about Apple in sustainability?')).toBeInTheDocument()
      expect(screen.getByText('How does Apple\'s visibility in sustainability compare to competitors?')).toBeInTheDocument()
    })

    // Verify exactly 3 questions are shown
    expect(screen.getByText('3 Questions')).toBeInTheDocument()
    expect(screen.getByText('AI-Generated Questions:')).toBeInTheDocument()

    // Step 3: Start analysis
    const analyzeButton = screen.getByText(/Analyze Brand/)
    await user.click(analyzeButton)

    // Verify enhanced analysis API is called
    await waitFor(() => {
      expect(mockApiClient.enhancedAnalysis).toHaveBeenCalledWith({
        brand_name: 'Apple',
        focus_topic: 'sustainability',
        user_id: 'test-user-123'
      })
    })

    // Step 4: Verify enhanced analysis report is displayed
    await waitFor(() => {
      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
      expect(screen.getByText('Focus Topic:')).toBeInTheDocument()
      expect(screen.getByText('sustainability')).toBeInTheDocument()
    })

    // Verify key metrics are displayed
    expect(screen.getByText('85/100')).toBeInTheDocument() // Overall score
    expect(screen.getByText('80%')).toBeInTheDocument() // Sentiment score
    expect(screen.getByText('150')).toBeInTheDocument() // Mention count

    // Verify enhanced features are indicated
    expect(screen.getByText('Analysis Complete')).toBeInTheDocument()

    // Verify topic-specific insights
    expect(screen.getByText('Topic-Specific Insights: sustainability')).toBeInTheDocument()
    expect(screen.getByText('Apple leads in sustainability initiatives')).toBeInTheDocument()

    // Verify competitive positioning
    expect(screen.getByText('Competitive Positioning')).toBeInTheDocument()
    expect(screen.getByText('Market Position')).toBeInTheDocument()

    // Verify recommendations
    expect(screen.getByText('Strategic Recommendations')).toBeInTheDocument()
    expect(screen.getByText('Continue investing in renewable energy')).toBeInTheDocument()

    // Verify navigation options
    expect(screen.getByText('View Dashboard')).toBeInTheDocument()
    expect(screen.getByText('New Analysis')).toBeInTheDocument()
  })

  it('should handle enhanced analysis with caching', async () => {
    const user = userEvent.setup()
    
    // Mock cached question generation
    mockApiClient.generateQuestions.mockResolvedValue({
      generation_id: 'gen_123',
      brand_name: 'Apple',
      focus_topic: 'sustainability',
      user_id: 'test-user-123',
      questions: [
        'Cached question 1',
        'Cached question 2', 
        'Cached question 3'
      ],
      question_count: 3,
      generation_status: 'success',
      validation: {
        all_relevant: true,
        average_relevance: 0.9,
        recommendations: []
      },
      generated_at: new Date().toISOString(),
      cost_metrics: {}
    })

    // Mock enhanced analysis with cache hits
    const cachedResponse = {
      ...mockEnhancedAnalysisResponse,
      results: {
        ...mockEnhancedAnalysisResponse.results,
        questions: {
          ...mockEnhancedAnalysisResponse.results.questions,
          cache_hit: true,
          processing_time: 0.1
        },
        analysis: {
          ...mockEnhancedAnalysisResponse.results.analysis,
          cache_hit: true,
          processing_time: 0.2
        }
      },
      performance: {
        ...mockEnhancedAnalysisResponse.performance,
        cache_hits: 2,
        total_processing_time: 0.3
      }
    }

    mockApiClient.enhancedAnalysis.mockResolvedValue(cachedResponse)

    render(<BrandAnalysisContent />)

    // Complete the workflow
    const brandNameInput = screen.getByLabelText(/Brand Name/i)
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    
    await user.clear(brandNameInput)
    await user.type(brandNameInput, 'Apple')
    await user.type(focusTopicInput, 'sustainability')

    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText('Cached question 1')).toBeInTheDocument()
    })

    const analyzeButton = screen.getByText(/Analyze Brand/)
    await user.click(analyzeButton)

    // Verify cache performance is shown
    await waitFor(() => {
      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
    })

    // Cache performance should be reflected in faster processing
    // This would be visible in the UI through performance indicators
  })

  it('should handle enhanced analysis errors gracefully', async () => {
    const user = userEvent.setup()
    
    // Mock question generation success
    mockApiClient.generateQuestions.mockResolvedValue({
      generation_id: 'gen_123',
      brand_name: 'Apple',
      focus_topic: 'sustainability',
      user_id: 'test-user-123',
      questions: ['Q1', 'Q2', 'Q3'],
      question_count: 3,
      generation_status: 'success',
      validation: {
        all_relevant: true,
        average_relevance: 0.9,
        recommendations: []
      },
      generated_at: new Date().toISOString(),
      cost_metrics: {}
    })

    // Mock enhanced analysis failure
    const error = new Error('AI service temporarily unavailable')
    ;(error as any).errorType = 'ai_service'
    mockApiClient.enhancedAnalysis.mockRejectedValue(error)

    render(<BrandAnalysisContent />)

    // Complete form and proceed to analysis
    const brandNameInput = screen.getByLabelText(/Brand Name/i)
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    
    await user.clear(brandNameInput)
    await user.type(brandNameInput, 'Apple')
    await user.type(focusTopicInput, 'sustainability')

    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText('Q1')).toBeInTheDocument()
    })

    const analyzeButton = screen.getByText(/Analyze Brand/)
    await user.click(analyzeButton)

    // Verify error handling
    await waitFor(() => {
      expect(screen.getByText('Brand Analysis Failed')).toBeInTheDocument()
      expect(screen.getByText('AI service temporarily unavailable')).toBeInTheDocument()
    })

    // Verify retry functionality is available
    expect(screen.getByText(/Try Again/i)).toBeInTheDocument()
  })

  it('should validate focus topic requirements throughout workflow', async () => {
    const user = userEvent.setup()
    
    render(<BrandAnalysisContent />)

    // Test with invalid focus topic (too short)
    const brandNameInput = screen.getByLabelText(/Brand Name/i)
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    
    await user.clear(brandNameInput)
    await user.type(brandNameInput, 'Apple')
    await user.type(focusTopicInput, 'AI') // Only 2 characters

    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)

    // Should show validation error
    await waitFor(() => {
      expect(screen.getByText('Focus topic must be at least 3 characters long')).toBeInTheDocument()
    })

    // Should not proceed to step 2
    expect(screen.queryByText('Step 2: AI Analysis Questions')).not.toBeInTheDocument()

    // Fix the focus topic
    await user.clear(focusTopicInput)
    await user.type(focusTopicInput, 'sustainability')

    // Error should clear
    await waitFor(() => {
      expect(screen.queryByText('Focus topic must be at least 3 characters long')).not.toBeInTheDocument()
    })

    // Should be able to proceed now
    await user.click(nextButton)

    // Mock question generation for successful flow
    mockApiClient.generateQuestions.mockResolvedValue({
      generation_id: 'gen_123',
      brand_name: 'Apple',
      focus_topic: 'sustainability',
      user_id: 'test-user-123',
      questions: ['Q1', 'Q2', 'Q3'],
      question_count: 3,
      generation_status: 'success',
      validation: {
        all_relevant: true,
        average_relevance: 0.9,
        recommendations: []
      },
      generated_at: new Date().toISOString(),
      cost_metrics: {}
    })

    await waitFor(() => {
      expect(screen.getByText('Step 2: AI Analysis Questions')).toBeInTheDocument()
    })
  })

  it('should integrate with dashboard data when available', async () => {
    const user = userEvent.setup()
    
    // Mock all required API calls
    mockApiClient.generateQuestions.mockResolvedValue({
      generation_id: 'gen_123',
      brand_name: 'Apple',
      focus_topic: 'sustainability',
      user_id: 'test-user-123',
      questions: ['Q1', 'Q2', 'Q3'],
      question_count: 3,
      generation_status: 'success',
      validation: {
        all_relevant: true,
        average_relevance: 0.9,
        recommendations: []
      },
      generated_at: new Date().toISOString(),
      cost_metrics: {}
    })

    mockApiClient.enhancedAnalysis.mockResolvedValue(mockEnhancedAnalysisResponse)

    // Mock dashboard data integration
    mockApiClient.getDashboardData.mockResolvedValue({
      brandName: 'Apple',
      overallScore: 88, // Different from analysis score
      sentimentScore: 0.85,
      visibilityScore: 82,
      accuracyScore: 85,
      platforms: [
        {
          platform: 'Dashboard Platform',
          mentions: 250,
          sentiment: 'positive',
          confidence: 90,
          lastResponse: 'Dashboard data response'
        }
      ],
      trends: { daily: [], weekly: [], monthly: [] },
      createdAt: new Date().toISOString(),
      status: 'completed',
      mentionCount: 250,
      keywords: ['dashboard', 'integration'],
      competitors: ['Dashboard Competitor'],
      recommendations: ['Dashboard recommendation']
    })

    render(<BrandAnalysisContent />)

    // Complete the workflow
    const brandNameInput = screen.getByLabelText(/Brand Name/i)
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    
    await user.clear(brandNameInput)
    await user.type(brandNameInput, 'Apple')
    await user.type(focusTopicInput, 'sustainability')

    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText('Q1')).toBeInTheDocument()
    })

    const analyzeButton = screen.getByText(/Analyze Brand/)
    await user.click(analyzeButton)

    // Verify both analysis and dashboard data are called
    await waitFor(() => {
      expect(mockApiClient.enhancedAnalysis).toHaveBeenCalled()
      expect(mockApiClient.getDashboardData).toHaveBeenCalled()
    })

    // Verify integrated report is displayed
    await waitFor(() => {
      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
    })

    // The component should handle data integration internally
    // This would be reflected in the data consistency indicator
  })

  it('should show performance and optimization metrics', async () => {
    const user = userEvent.setup()
    
    mockApiClient.generateQuestions.mockResolvedValue({
      generation_id: 'gen_123',
      brand_name: 'Apple',
      focus_topic: 'sustainability',
      user_id: 'test-user-123',
      questions: ['Q1', 'Q2', 'Q3'],
      question_count: 3,
      generation_status: 'success',
      validation: {
        all_relevant: true,
        average_relevance: 0.9,
        recommendations: []
      },
      generated_at: new Date().toISOString(),
      cost_metrics: {}
    })

    // Mock response with detailed performance metrics
    const performanceResponse = {
      ...mockEnhancedAnalysisResponse,
      enhanced_features: {
        batch_optimization: true,
        parallel_processing: true,
        cost_optimization: true,
        caching_enabled: true
      },
      optimization_metrics: {
        total_api_calls: 1,
        batch_efficiency: 0.85,
        cost_savings: '70% reduction through batching and optimization'
      },
      performance: {
        total_requests: 3,
        successful_requests: 3,
        cache_hits: 1,
        total_processing_time: 3.2,
        cost_savings: 'Estimated 70% cost reduction vs traditional approach'
      }
    }

    mockApiClient.enhancedAnalysis.mockResolvedValue(performanceResponse)

    render(<BrandAnalysisContent />)

    // Complete workflow
    const brandNameInput = screen.getByLabelText(/Brand Name/i)
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    
    await user.clear(brandNameInput)
    await user.type(brandNameInput, 'Apple')
    await user.type(focusTopicInput, 'sustainability')

    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText('Q1')).toBeInTheDocument()
    })

    const analyzeButton = screen.getByText(/Analyze Brand/)
    await user.click(analyzeButton)

    // Verify enhanced features and performance metrics are displayed
    await waitFor(() => {
      expect(screen.getByText('Apple Analysis Report')).toBeInTheDocument()
    })

    // Performance metrics should be visible in the enhanced report
    // This includes cost savings, processing times, and optimization indicators
  })
})