import { useState, useEffect, useCallback } from 'react'
import { apiClient } from '@/lib/api-client'
import type {
  EnhancedCompetitiveAnalysisRequest,
  EnhancedCompetitiveAnalysisResponse,
  EnhancedCompetitiveChartData,
  TrendAnalysisRequest,
  TrendAnalysisResponse,
  BatchCompetitorAnalysisRequest,
  BatchCompetitorAnalysisResponse
} from '@/lib/api-client'

export interface CompetitiveAnalysisState {
  data: EnhancedCompetitiveAnalysisResponse | null
  chartData: EnhancedCompetitiveChartData | null
  trendData: TrendAnalysisResponse | null
  loading: boolean
  error: string | null
  progress: number
}

export interface CompetitiveAnalysisActions {
  analyzeCompetitors: (request: EnhancedCompetitiveAnalysisRequest) => Promise<void>
  getChartData: (brandName: string, focusTopic: string, competitors: string[], userId?: string) => Promise<void>
  analyzeTrends: (request: TrendAnalysisRequest) => Promise<void>
  batchAnalyze: (request: BatchCompetitorAnalysisRequest) => Promise<BatchCompetitorAnalysisResponse>
  reset: () => void
  retry: () => Promise<void>
}

export interface UseCompetitiveAnalysisReturn extends CompetitiveAnalysisState, CompetitiveAnalysisActions {}

export function useCompetitiveAnalysis(): UseCompetitiveAnalysisReturn {
  const [state, setState] = useState<CompetitiveAnalysisState>({
    data: null,
    chartData: null,
    trendData: null,
    loading: false,
    error: null,
    progress: 0
  })

  const [lastRequest, setLastRequest] = useState<{
    type: 'analyze' | 'chart' | 'trends'
    params: any
  } | null>(null)

  const updateState = useCallback((updates: Partial<CompetitiveAnalysisState>) => {
    setState(prev => ({ ...prev, ...updates }))
  }, [])

  const handleError = useCallback((error: any, operation: string) => {
    let errorMessage = 'An unexpected error occurred'
    let errorType = 'generic'
    
    // Handle enhanced error responses from backend
    if (error?.error_type) {
      errorType = error.error_type
      errorMessage = error.user_message || error.message || errorMessage
    } else if (error?.errorType) {
      errorType = error.errorType
      errorMessage = error.message || errorMessage
    } else if (error?.message) {
      errorMessage = error.message
      
      // Classify error based on message content
      const msg = errorMessage.toLowerCase()
      if (msg.includes('validation') || msg.includes('invalid')) {
        errorType = 'validation'
      } else if (msg.includes('rate limit') || msg.includes('throttling')) {
        errorType = 'rate_limit'
      } else if (msg.includes('timeout') || msg.includes('timed out')) {
        errorType = 'timeout'
      } else if (msg.includes('network') || msg.includes('connection')) {
        errorType = 'network'
      } else if (msg.includes('claude') || msg.includes('ai service')) {
        errorType = 'ai_service'
      } else if (msg.includes('service unavailable') || msg.includes('unavailable')) {
        errorType = 'service_unavailable'
      }
    }
    
    // Provide user-friendly messages based on error type
    switch (errorType) {
      case 'validation_error':
      case 'validation':
        errorMessage = error.user_message || 'Please check your input and try again. Some required information may be missing or invalid.'
        break
      case 'claude_api_error':
      case 'ai_service':
        errorMessage = error.user_message || 'Our AI analysis service is temporarily unavailable. Please try again in a few minutes.'
        break
      case 'rate_limit_error':
      case 'rate_limit':
        errorMessage = error.user_message || 'You\'ve reached the rate limit for competitive analysis. Please wait a few minutes before trying again.'
        break
      case 'timeout_error':
      case 'timeout':
        errorMessage = error.user_message || 'The analysis is taking longer than expected. Please try again with fewer competitors or a more specific focus topic.'
        break
      case 'network_error':
      case 'network':
        errorMessage = error.user_message || 'Unable to connect to our analysis service. Please check your internet connection and try again.'
        break
      case 'service_unavailable_error':
      case 'service_unavailable':
        errorMessage = error.user_message || 'Our competitive analysis service is temporarily unavailable. Please try again in a few minutes.'
        break
      case 'authentication_error':
        errorMessage = error.user_message || 'Authentication failed. Please sign in again and try your request.'
        break
      case 'configuration_error':
        errorMessage = error.user_message || 'There\'s a configuration issue with our service. Our team has been notified.'
        break
      case 'quota_exceeded_error':
        errorMessage = error.user_message || 'You\'ve exceeded your analysis quota for this period. Please upgrade your plan or try again later.'
        break
      default:
        errorMessage = error.user_message || error.message || 'An unexpected error occurred during competitive analysis.'
    }
    
    // Store additional error context for debugging
    const errorContext = {
      type: errorType,
      originalError: error,
      operation,
      timestamp: new Date().toISOString(),
      suggestions: error.suggestions || [],
      errorCode: error.error_code || error.errorCode,
      requestId: error.request_id
    }
    
    updateState({
      loading: false,
      error: errorMessage,
      progress: 0
    })
  }, [updateState])

  const analyzeCompetitors = useCallback(async (request: EnhancedCompetitiveAnalysisRequest) => {
    try {
      updateState({
        loading: true,
        error: null,
        progress: 10,
        data: null
      })

      setLastRequest({ type: 'analyze', params: request })

      // Validate request
      if (!request.brand_name?.trim()) {
        throw new Error('Brand name is required')
      }

      if (!request.focus_topic?.trim() || request.focus_topic.trim().length < 3) {
        throw new Error('Focus topic is required and must be at least 3 characters long')
      }

      if (!request.competitors?.length) {
        throw new Error('At least one competitor is required')
      }

      updateState({ progress: 30 })

      // Call API
      const result = await apiClient.enhancedCompetitiveAnalysis(request)

      updateState({
        data: result,
        loading: false,
        error: null,
        progress: 100
      })

      // Reset progress after a short delay
      setTimeout(() => {
        updateState({ progress: 0 })
      }, 1000)

    } catch (error) {
      handleError(error, 'analysis')
    }
  }, [updateState, handleError])

  const getChartData = useCallback(async (
    brandName: string, 
    focusTopic: string, 
    competitors: string[], 
    userId?: string
  ) => {
    try {
      updateState({
        loading: true,
        error: null,
        progress: 10,
        chartData: null
      })

      setLastRequest({ 
        type: 'chart', 
        params: { brandName, focusTopic, competitors, userId } 
      })

      // Validate parameters
      if (!brandName?.trim()) {
        throw new Error('Brand name is required')
      }

      if (!focusTopic?.trim() || focusTopic.trim().length < 3) {
        throw new Error('Focus topic is required and must be at least 3 characters long')
      }

      if (!competitors?.length) {
        throw new Error('At least one competitor is required')
      }

      updateState({ progress: 30 })

      // Call API
      const result = await apiClient.getEnhancedCompetitiveChartData(
        brandName, 
        focusTopic, 
        competitors, 
        userId
      )

      updateState({
        chartData: result,
        loading: false,
        error: null,
        progress: 100
      })

      // Reset progress after a short delay
      setTimeout(() => {
        updateState({ progress: 0 })
      }, 1000)

    } catch (error) {
      handleError(error, 'chart data')
    }
  }, [updateState, handleError])

  const analyzeTrends = useCallback(async (request: TrendAnalysisRequest) => {
    try {
      updateState({
        loading: true,
        error: null,
        progress: 10,
        trendData: null
      })

      setLastRequest({ type: 'trends', params: request })

      // Validate request
      if (!request.brand_name?.trim()) {
        throw new Error('Brand name is required')
      }

      if (!request.competitors?.length) {
        throw new Error('At least one competitor is required')
      }

      if (!request.metrics?.length) {
        throw new Error('At least one metric is required')
      }

      if (!request.time_range?.start_date || !request.time_range?.end_date) {
        throw new Error('Valid time range is required')
      }

      updateState({ progress: 30 })

      // Call API
      const result = await apiClient.analyzeCompetitiveTrends(request)

      updateState({
        trendData: result,
        loading: false,
        error: null,
        progress: 100
      })

      // Reset progress after a short delay
      setTimeout(() => {
        updateState({ progress: 0 })
      }, 1000)

    } catch (error) {
      handleError(error, 'trend analysis')
    }
  }, [updateState, handleError])

  const batchAnalyze = useCallback(async (request: BatchCompetitorAnalysisRequest): Promise<BatchCompetitorAnalysisResponse> => {
    try {
      updateState({
        loading: true,
        error: null,
        progress: 10
      })

      // Validate request
      if (!request.brand_name?.trim()) {
        throw new Error('Brand name is required')
      }

      if (!request.focus_topic?.trim() || request.focus_topic.trim().length < 3) {
        throw new Error('Focus topic is required and must be at least 3 characters long')
      }

      if (!request.competitors?.length) {
        throw new Error('At least one competitor is required')
      }

      if (!request.user_id?.trim()) {
        throw new Error('User ID is required')
      }

      updateState({ progress: 30 })

      // Call API
      const result = await apiClient.batchCompetitorAnalysis(request)

      updateState({
        loading: false,
        error: null,
        progress: 100
      })

      // Reset progress after a short delay
      setTimeout(() => {
        updateState({ progress: 0 })
      }, 1000)

      return result

    } catch (error) {
      handleError(error, 'batch analysis')
      throw error
    }
  }, [updateState, handleError])

  const reset = useCallback(() => {
    setState({
      data: null,
      chartData: null,
      trendData: null,
      loading: false,
      error: null,
      progress: 0
    })
    setLastRequest(null)
  }, [])

  const retry = useCallback(async () => {
    if (!lastRequest) {
      throw new Error('No previous request to retry')
    }

    switch (lastRequest.type) {
      case 'analyze':
        await analyzeCompetitors(lastRequest.params)
        break
      case 'chart':
        const { brandName, focusTopic, competitors, userId } = lastRequest.params
        await getChartData(brandName, focusTopic, competitors, userId)
        break
      case 'trends':
        await analyzeTrends(lastRequest.params)
        break
      default:
        throw new Error('Unknown request type to retry')
    }
  }, [lastRequest, analyzeCompetitors, getChartData, analyzeTrends])

  return {
    // State
    data: state.data,
    chartData: state.chartData,
    trendData: state.trendData,
    loading: state.loading,
    error: state.error,
    progress: state.progress,
    
    // Actions
    analyzeCompetitors,
    getChartData,
    analyzeTrends,
    batchAnalyze,
    reset,
    retry
  }
}

// Hook for supported trend metrics
export function useTrendMetrics() {
  const [metrics, setMetrics] = useState<{
    supported_metrics: string[]
    descriptions: Record<string, string>
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const result = await apiClient.getSupportedTrendMetrics()
      setMetrics(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trend metrics')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMetrics()
  }, [fetchMetrics])

  return {
    metrics,
    loading,
    error,
    refetch: fetchMetrics
  }
}