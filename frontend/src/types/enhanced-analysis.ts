/**
 * TypeScript interfaces for Enhanced Brand Analysis API
 * 
 * This file contains all the type definitions for the enhanced brand analysis
 * features including focus topic validation, 3-question generation, and
 * dashboard-style reporting with competitive analysis.
 */

// Core request/response interfaces
export interface EnhancedAnalysisRequest {
  brand_name: string
  focus_topic: string
  user_id: string
}

export interface EnhancedAnalysisResponse {
  analysis_id: string
  brand_name: string
  focus_topic: string
  user_id: string
  status: 'completed' | 'failed' | 'pending'
  enhanced_features: EnhancedFeatures
  results: AnalysisResults
  optimization_metrics: OptimizationMetrics
  performance: PerformanceMetrics
}

// Enhanced features indicators
export interface EnhancedFeatures {
  batch_optimization: boolean
  parallel_processing: boolean
  cost_optimization: boolean
  caching_enabled: boolean
}

// Analysis results structure
export interface AnalysisResults {
  questions: QuestionResults
  analysis: BrandAnalysisResults
  competitive: CompetitiveResults
}

export interface QuestionResults {
  generated_questions: string[]
  question_count: number
  cache_hit: boolean
  processing_time: number
}

export interface BrandAnalysisResults {
  overall_score: number
  sentiment_score: number
  key_insights: string[]
  recommendations: string[]
  topic_relevance: number
  cache_hit: boolean
  processing_time: number
}

export interface CompetitiveResults {
  market_position: 'Leader' | 'Strong Competitor' | 'Challenger' | 'Follower' | 'Emerging Player'
  competitive_advantages: string[]
  competitor_comparison: Record<string, string>
  cache_hit: boolean
  processing_time: number
}

// Batch operation interfaces
export interface BatchCompetitiveRequest {
  brands: string[]
  focus_topic: string
  competitors: string[]
  user_id: string
}

export interface BatchCompetitiveResponse {
  batch_id: string
  focus_topic: string
  competitors: string[]
  brands_analyzed: number
  status: 'completed' | 'failed' | 'pending'
  results: Record<string, BatchCompetitiveResult>
  optimization_metrics: BatchOptimizationMetrics
  performance: BatchPerformanceMetrics
}

export interface BatchCompetitiveResult {
  success: boolean
  market_position: string
  competitive_score: number
  cache_hit: boolean
  error?: string
}

export interface BatchQuestionsRequest {
  requests: Array<{
    brand_name: string
    focus_topic: string
  }>
  user_id: string
}

export interface BatchQuestionsResponse {
  batch_id: string
  total_requests: number
  status: 'completed' | 'failed' | 'pending'
  results: Record<string, BatchQuestionResult>
  optimization_metrics: BatchOptimizationMetrics
  performance: BatchPerformanceMetrics
}

export interface BatchQuestionResult {
  brand_name: string
  focus_topic: string
  success: boolean
  questions: string[]
  cache_hit: boolean
  processing_time: number
  error?: string
}

// Optimization and performance metrics
export interface OptimizationMetrics {
  total_api_calls: number
  batch_efficiency: number
  cost_savings: string
}

export interface PerformanceMetrics {
  total_requests: number
  successful_requests: number
  cache_hits: number
  total_processing_time: number
  cost_savings: string
}

export interface BatchOptimizationMetrics {
  parallel_processing: boolean
  batch_efficiency: number
  batch_optimization?: boolean
}

export interface BatchPerformanceMetrics {
  total_brands?: number
  successful_analyses?: number
  successful_requests?: number
  cache_hits: number
  parallel_processing: boolean
  cost_optimization?: string
  batch_optimization?: boolean
}

// Comprehensive optimization metrics response
export interface OptimizationMetricsResponse {
  batch_service_metrics: {
    total_batches_processed: number
    average_batch_size: number
    cost_savings_percentage: number
  }
  bedrock_client_metrics: {
    cost_tracker: {
      api_calls: number
      total_input_tokens: number
      total_output_tokens: number
      estimated_cost_usd: number
    }
    cache_metrics: {
      hits: number
      misses: number
      hit_rate: number
    }
  }
  optimization_features: {
    batch_processing: {
      enabled: boolean
      max_batch_size: number
      max_parallel_batches: number
    }
    caching: {
      enabled: boolean
      backend_type: string
      cache_metrics: {
        cache_size: number
        memory_usage: string
      }
    }
    cost_optimization: {
      model_used: string
      prompt_optimization: boolean
      token_reduction: boolean
      parallel_processing: boolean
    }
  }
  recommendations: string[]
}

// Focus topic validation
export interface FocusTopicValidation {
  isValid: boolean
  error?: string
  suggestions: string[]
}

export interface FocusTopicValidationRules {
  minLength: number
  maxLength: number
  allowedCharacters: RegExp
  required: boolean
}

// Error handling interfaces
export interface EnhancedAPIError extends Error {
  errorType: 'validation' | 'authentication' | 'ai_service' | 'rate_limit' | 'server' | 'network' | 'timeout' | 'generic'
  status?: number
  endpoint?: string
  errorCode?: string
  details?: any
  suggestions?: string[]
  attempt?: number
}

export interface ValidationError extends EnhancedAPIError {
  field?: string
  validationRules?: any
}

// Competitive analysis chart data
export interface CompetitiveAnalysisData {
  mainBrand: CompetitorData
  competitors: CompetitorData[]
  focusTopic: string
  insights: string[]
  recommendations: string[]
}

export interface CompetitorData {
  name: string
  overallScore: number
  sentimentScore: number
  mentionCount: number
  marketShare: number
  topicRelevance: number
  isMainBrand?: boolean
}

// Dashboard integration interfaces
export interface DashboardIntegrationData {
  analysisData: EnhancedAnalysisResponse
  dashboardData?: any
  mergedData?: any
  consistencyIndicators: {
    dataSource: 'analysis' | 'dashboard' | 'merged'
    lastUpdated: string
    confidence: number
  }
}

// Loading and error states
export interface LoadingState {
  isLoading: boolean
  progress?: number
  stage?: string
  estimatedTime?: string
}

export interface ErrorState {
  hasError: boolean
  error?: EnhancedAPIError
  canRetry: boolean
  retryCount: number
  maxRetries: number
}

// Form validation interfaces
export interface FormValidationState {
  brandName: {
    value: string
    isValid: boolean
    error?: string
    suggestions: string[]
  }
  focusTopic: {
    value: string
    isValid: boolean
    error?: string
    suggestions: string[]
  }
}

// Constants for validation
export const FOCUS_TOPIC_VALIDATION: FocusTopicValidationRules = {
  minLength: 3,
  maxLength: 100,
  allowedCharacters: /^[a-zA-Z0-9\s\-_]+$/,
  required: true
}

export const BRAND_NAME_VALIDATION = {
  minLength: 2,
  maxLength: 50,
  required: true
}

// API endpoint constants
export const ENHANCED_API_ENDPOINTS = {
  ENHANCED_ANALYSIS: '/enhanced-analysis',
  BATCH_COMPETITIVE: '/batch-competitive',
  BATCH_QUESTIONS: '/batch-questions',
  OPTIMIZATION_METRICS: '/optimization-metrics'
} as const

// Error codes from the enhanced API
export const ENHANCED_ERROR_CODES = {
  MISSING_BRAND_NAME: 'MISSING_BRAND_NAME',
  INVALID_FOCUS_TOPIC: 'INVALID_FOCUS_TOPIC',
  INVALID_JSON: 'INVALID_JSON',
  AI_SERVICE_UNAVAILABLE: 'AI_SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
  PROCESSING_ERROR: 'PROCESSING_ERROR',
  NO_VALID_REQUESTS: 'NO_VALID_REQUESTS',
  INVALID_BRANDS: 'INVALID_BRANDS',
  INVALID_COMPETITORS: 'INVALID_COMPETITORS',
  INVALID_REQUESTS: 'INVALID_REQUESTS'
} as const

// Utility types
export type ErrorCode = typeof ENHANCED_ERROR_CODES[keyof typeof ENHANCED_ERROR_CODES]
export type APIEndpoint = typeof ENHANCED_API_ENDPOINTS[keyof typeof ENHANCED_API_ENDPOINTS]
export type AnalysisStatus = 'completed' | 'failed' | 'pending'
export type MarketPosition = 'Leader' | 'Strong Competitor' | 'Challenger' | 'Follower' | 'Emerging Player'