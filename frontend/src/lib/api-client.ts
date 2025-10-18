// AWS API Gateway client for BrandSight backend
export interface BrandAnalysisRequest {
  brandName: string
  focusTopic: string
  userId?: string
}

export interface QuestionGenerationRequest {
  brandName: string
  focusTopic: string
  persona: string
  userId?: string
}

export interface QuestionGenerationResponse {
  generation_id: string
  brand_name: string
  focus_topic: string
  persona: string
  user_id: string
  questions: string[]
  question_count: number
  generation_status: 'success' | 'fallback' | 'error'
  validation: {
    all_relevant: boolean
    average_relevance: number
    recommendations: string[]
  }
  generated_at: string
  cost_metrics: any
  fallback_reason?: string
}

// Enhanced Analysis Interfaces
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
  enhanced_features: {
    batch_optimization: boolean
    parallel_processing: boolean
    cost_optimization: boolean
    caching_enabled: boolean
  }
  results: {
    questions: {
      generated_questions: string[]
      question_count: number
      cache_hit: boolean
      processing_time: number
    }
    analysis: {
      overall_score: number
      sentiment_score: number
      key_insights: string[]
      recommendations: string[]
      topic_relevance: number
      cache_hit: boolean
      processing_time: number
    }
    competitive: {
      market_position: string
      competitive_advantages: string[]
      competitor_comparison: Record<string, string>
      cache_hit: boolean
      processing_time: number
    }
  }
  optimization_metrics: {
    total_api_calls: number
    batch_efficiency: number
    cost_savings: string
  }
  performance: {
    total_requests: number
    successful_requests: number
    cache_hits: number
    total_processing_time: number
    cost_savings: string
  }
}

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
  results: Record<string, {
    success: boolean
    market_position: string
    competitive_score: number
    cache_hit: boolean
  }>
  optimization_metrics: {
    parallel_processing: boolean
    batch_efficiency: number
  }
  performance: {
    total_brands: number
    successful_analyses: number
    cache_hits: number
    parallel_processing: boolean
    cost_optimization: string
  }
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
  results: Record<string, {
    brand_name: string
    focus_topic: string
    success: boolean
    questions: string[]
    cache_hit: boolean
    processing_time: number
    error?: string
  }>
  optimization_metrics: {
    batch_optimization: boolean
    parallel_processing: boolean
  }
  performance: {
    successful_requests: number
    cache_hits: number
    parallel_processing: boolean
    batch_optimization: boolean
  }
}

// Enhanced Competitive Analysis Interfaces
export interface CompetitorAnalysisData {
  competitor_name: string
  overall_score: number
  sentiment_score: number
  mention_count: number
  market_share_percentage: number
  topic_relevance_score: number
  competitive_strengths: string[]
  competitive_weaknesses: string[]
  key_differentiators: string[]
}

export interface CompetitivePositioningResult {
  market_position: 'leader' | 'challenger' | 'follower'
  market_share_estimate: number
  competitive_advantages: string[]
  competitive_gaps: string[]
  positioning_summary: string
  topic_relevance_score: number
}

export interface CompetitiveRecommendation {
  recommendation_id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  category: 'positioning' | 'content' | 'strategy' | 'tactical'
  expected_impact: string
  implementation_effort: 'low' | 'medium' | 'high'
  timeline: string
  success_metrics: string[]
  related_competitors: string[]
}

export interface EnhancedCompetitiveAnalysisRequest {
  brand_name: string
  focus_topic: string
  competitors: string[]
}

export interface EnhancedCompetitiveAnalysisResponse {
  analysis_id: string
  brand_name: string
  focus_topic: string
  competitors: CompetitorAnalysisData[]
  market_position: CompetitivePositioningResult
  competitive_advantages: string[]
  competitive_gaps: string[]
  insights: string[]
  recommendations: CompetitiveRecommendation[]
  analysis_timestamp: string
  cost_metrics: {
    processing_time_seconds: number
    api_calls: number
    estimated_cost_usd: number
    tokens_used: number
  }
}

export interface BatchCompetitorAnalysisRequest {
  brand_name: string
  competitors: string[]
  focus_topic: string
  user_id: string
}

export interface BatchCompetitorAnalysisResponse {
  batch_id: string
  brand_name: string
  focus_topic: string
  competitor_analyses: CompetitorAnalysisData[]
  batch_insights: string[]
  processing_time: number
  cost_metrics: {
    api_calls: number
    processing_time: number
    competitors_analyzed: number
  }
}

// Competitive Trend Analysis Interfaces
export interface TrendDataPoint {
  timestamp: string
  value: number
  brand_name: string
  metric_name: string
  confidence: number
  metadata: Record<string, any>
}

export interface SeasonalPattern {
  pattern_type: string
  strength: number
  peak_periods: string[]
  low_periods: string[]
  description: string
}

export interface TrendAnomaly {
  timestamp: string
  expected_value: number
  actual_value: number
  deviation_score: number
  anomaly_type: 'spike' | 'drop' | 'outlier'
  description: string
}

export interface TrendPrediction {
  timestamp: string
  predicted_value: number
  confidence_interval_lower: number
  confidence_interval_upper: number
  confidence_level: number
  prediction_method: string
}

export interface CompetitiveTrendData {
  metric_name: string
  brand_name: string
  time_series_data: TrendDataPoint[]
  trend_direction: 'increasing' | 'decreasing' | 'stable' | 'volatile'
  trend_strength: number
  seasonal_patterns: SeasonalPattern[]
  anomalies: TrendAnomaly[]
  predictions: TrendPrediction[]
  analysis_period_start: string
  analysis_period_end: string
  data_quality_score: number
}

export interface TrendAnalysisRequest {
  brand_name: string
  competitors: string[]
  metrics: string[]
  time_range: {
    start_date: string
    end_date: string
  }
  focus_topic?: string
}

export interface TrendAnalysisResponse {
  analysis_id: string
  brand_name: string
  competitors: string[]
  focus_topic: string
  metrics: string[]
  trend_data: {
    metric_name: string
    brand_name: string
    trend_direction: string
    trend_strength: number
    data_points: number
    anomalies_count: number
    predictions_count: number
    data_quality_score: number
    analysis_period_start: string
    analysis_period_end: string
  }[]
  comparative_insights: string[]
  market_trend_summary: string
  processing_time: number
  analysis_timestamp: string
}

export interface EnhancedCompetitiveChartData {
  mainBrand: {
    name: string
    overallScore: number
    sentimentScore: number
    mentionCount: number
    marketShare: number
    topicRelevance: number
    competitiveAdvantages: string[]
    competitiveGaps: string[]
    isMainBrand: true
  }
  competitors: Array<{
    name: string
    overallScore: number
    sentimentScore: number
    mentionCount: number
    marketShare: number
    topicRelevance: number
    competitiveStrengths: string[]
    competitiveWeaknesses: string[]
    keyDifferentiators: string[]
    isMainBrand: false
  }>
  marketPosition: {
    position: 'leader' | 'challenger' | 'follower'
    marketShare: number
    positioningSummary: string
    topicAuthority: number
  }
  focusTopic: string
  insights: string[]
  recommendations: Array<{
    title: string
    description: string
    priority: 'high' | 'medium' | 'low'
    category: string
    expectedImpact: string
    implementationEffort: 'low' | 'medium' | 'high'
    timeline: string
  }>
  analysisMetadata: {
    analysisId: string
    timestamp: string
    costMetrics: Record<string, any>
    dataSources: string[]
  }
}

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

// Backend response structure (matches actual API)
export interface BackendBrandAnalysisResponse {
  brand_name: string
  user_id: string
  topic: string
  analysis?: {
    overall_score: number
    sentiment_analysis: {
      overall_sentiment_score: number
      sentiment_breakdown: {
        positive: number
        neutral: number
        negative: number
      } | undefined
      positive_aspects: string[]
      negative_aspects: string[]
      topics_discussed: string[]
      recommendations: string[]
      error?: string
    }
    mention_count: number
    trending_keywords: string[]
    competitors: string[]
    tone_indicators?: Array<{
      name: string
      color: string
    }>
    crawlability_score?: number
    competitive_data: any
    recommendations: string[]
  }
  timestamp?: number
  environment?: {
    DYNAMODB_TABLE_NAME: string
    S3_BUCKET_NAME: string
  }
  // Enhanced format structure
  results?: {
    analysis: {
      overall_score: number
      sentiment_score: number
      key_insights: string[]
      recommendations: string[]
      topic_relevance: number
      cache_hit: boolean
      processing_time: number
    }
    questions?: {
      generated_questions: string[]
      question_count: number
      cache_hit: boolean
      processing_time: number
    }
    competitive?: {
      market_position: string
      competitive_advantages: any
      competitor_comparison: any
      cache_hit: boolean
      processing_time: number
    }
  }
  analysis_id?: string
  status?: string
  enhanced_features?: {
    batch_optimization: boolean
    parallel_processing: boolean
    cost_optimization: boolean
    caching_enabled: boolean
  }
}

// Frontend interface (transformed from backend) - Updated with new fields
export interface BrandAnalysisResponse {
  analysisId?: string
  brandName: string
  overallScore: number
  sentimentScore: number
  sentimentBreakdown?: {
    positive: number
    neutral: number
    negative: number
  }
  tone?: string  // Add the tone field
  toneIndicators?: Array<{
    name: string
    color: string
  }>
  topBrands?: Array<{
    name: string
    mentions: number
  }>
  crawlabilityScore?: number
  visibilityScore: number
  accuracyScore?: number
  websiteUrl?: string
  aiReadabilityScore?: number
  crawlabilityIssues?: string[]
  platforms: PlatformResult[]
  trends: TrendData
  createdAt: string
  status: 'pending' | 'completed' | 'failed'
  mentionCount: number
  keywords: string[]
  competitors: string[]
  recommendations: string[]
  hasError?: boolean
  errorMessage?: string
}

export interface PlatformResult {
  platform: string
  mentions: number
  sentiment: 'positive' | 'negative' | 'neutral'
  confidence?: number  // Made optional
  lastResponse: string
}

export interface TrendData {
  daily: number[]
  weekly: number[]
  monthly: number[]
}

export interface WebsiteAnalysisRequest {
  url: string
  userId?: string
}

export interface WebsiteAnalysisResponse {
  scanId: string
  url: string
  aiReadabilityScore: number
  seoScore: number
  contentQuality: number
  recommendations: string[]
  technicalFactors: {
    hasStructuredData: boolean
    metaTagsOptimized: boolean
    contentDepth: number
    headingStructure: number
    robotsAccessible: boolean
  }
  lastScanned: string
  status: 'pending' | 'completed' | 'failed'
}

// Report Storage Interfaces
export interface ReportStorageRequest {
  brand_name: string
  topic: string
  persona: string
  user_id: string
  overall_score: number
  sentiment_score: number
  visibility_score: number
  crawlability_score: number
  sentiment_breakdown: {
    positive: number
    negative: number
    neutral: number
  }
  tone_indicators: Array<{
    name: string
    color: string
  }>
  keywords: {
    primary: string[]
    secondary: string[]
  }
  website_url: string
  processing_time_ms: number
  questions: string[]
  analysis_id?: string
  brand_mentions?: Record<string, number>
}

export interface ReportStorageResponse {
  success: boolean
  report_id: string
  message: string
  error?: string
}

export interface UserReportsRequest {
  user_id: string
  limit?: number
}

export interface UserReportsResponse {
  success: boolean
  reports: Array<{
    report_id: string
    brand_name: string
    topic: string
    persona: string
    overall_score: number
    sentiment_score: number
    visibility_score: number
    crawlability_score: number
    sentiment_breakdown: {
      positive: number
      negative: number
      neutral: number
    }
    tone_indicators: string[]
    top_keywords: string[]
    website_url: string
    created_at: string
    date: string
    processing_time_ms: number
    questions_count: number
  }>
  count: number
  error?: string
}

// Analytics Dashboard Interfaces
export interface DashboardAnalyticsResponse {
  success: boolean
  brand_name: string
  display_name?: string
  requested_brand?: string
  user_role?: string
  is_example_data?: boolean
  time_series: Array<{
    date: string
    overall_score: number
    sentiment_score: number
    visibility_score: number
    crawlability_score: number
  }>
  topic_frequency: Array<{
    topic: string
    count: number
    percentage: number
  }>
  quick_stats: {
    total_reports: number
    average_score: number
    top_keywords: Array<{
      keyword: string
      count: number
    }>
    dominant_tone: string
    tone_indicators?: string[]
    score_trend: 'improving' | 'declining' | 'stable'
  }
  period_days: number
}

export interface CompetitiveMatrixResponse {
  success: boolean
  competitive_matrix: {
    matrix_data: Array<{
      brand_name: string
      overall_score: number
      sentiment_score: number
      visibility_score: number
      crawlability_score: number
      report_count: number
      topics_analyzed: number
      recent_keywords: string[]
      is_main_brand: boolean
    }>
    total_brands: number
    period_days: number
    main_brand: string
    main_brand_data: {
      brand_name: string
      overall_score: number
      sentiment_score: number
      visibility_score: number
      crawlability_score: number
      report_count: number
      topics_analyzed: number
      recent_keywords: string[]
      is_main_brand: boolean
    } | null
  }
}

export interface UserBrandsResponse {
  success: boolean
  brands: string[]
}

export interface AvailableTopicsResponse {
  success: boolean
  topics: string[]
}

export interface UserListItem {
  id: string
  email: string
  firstName?: string
  lastName?: string
  role?: string
  assignedBrand?: string | null
}

export interface TimeSeriesResponse {
  success: boolean
  brand_name: string
  time_series: Array<{
    date: string
    overall_score: number
    sentiment_score: number
    visibility_score: number
    crawlability_score: number
  }>
}

export interface CompetitiveAnalysisResponse {
  success: boolean
  competitive_analysis: {
    brand_name: string
    main_brand_data: {
      overall_score: number
      sentiment_score: number
      visibility_score: number
      crawlability_score: number
      total_reports: number
      analysis_period_days: number
    } | null
    competitors: Array<{
      name: string
      mention_count: number
      threat_score: number
      estimated_performance: number
      market_share_estimate: number
      is_main_brand: boolean
    }>
    total_competitors: number
    analysis_period_days: number
    topic_filter?: string
    persona_filter?: string
  }
  user_role: string
  is_example_data: boolean
}

class BrandSightAPIClient {
  private baseURL: string
  private apiKey: string
  private authToken?: string

  constructor() {
    // PRODUCTION: Strict environment variable validation - no fallbacks
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    this.apiKey = process.env.NEXT_PUBLIC_API_KEY || ''
    
    if (!apiUrl) {
      throw new Error('NEXT_PUBLIC_API_URL environment variable is required. Please set it in your Vercel environment variables.')
    }
    
    this.baseURL = apiUrl
    
    // Validate URL format
    try {
      new URL(this.baseURL)
    } catch {
      throw new Error(`Invalid API URL format: ${this.baseURL}. Please check your NEXT_PUBLIC_API_URL environment variable.`)
    }
    
    if (!this.apiKey) {
      // API key not set - requests may fail with authentication errors
    }

    // API Client initialized
  }

  setAuthToken(token: string) {
    this.authToken = token
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {},
    retryConfig: { maxRetries?: number; retryDelay?: number } = {},
    skipAuth: boolean = false
  ): Promise<T> {
    const { maxRetries = 3, retryDelay = 1000 } = retryConfig
    const url = `${this.baseURL}${endpoint}`
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Add API key for AWS API Gateway
    if (this.apiKey) {
      headers['x-api-key'] = this.apiKey
    }

    // Add any additional headers
    if (options.headers) {
      Object.assign(headers, options.headers)
    }

    // Only add JWT token if not skipping auth
    if (this.authToken && !skipAuth) {
      headers['Authorization'] = `Bearer ${this.authToken}`
    }

    // Headers configured for request

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

        const response = await fetch(url, {
          ...options,
          headers,
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          const error = this.createEnhancedError(response.status, errorData, endpoint)
          
          // Don't retry client errors (4xx) except for specific cases
          if (response.status >= 400 && response.status < 500 && 
              response.status !== 429 && response.status !== 408) {
            throw error
          }
          
          lastError = error
          
          // If this is the last attempt, throw the error
          if (attempt === maxRetries) {
            throw error
          }
          
          // Wait before retrying with exponential backoff
          await this.delay(retryDelay * Math.pow(2, attempt - 1))
          continue
        }

        return response.json()
      } catch (error) {
        lastError = error as Error
        
        // Don't retry on abort (timeout) or network errors on last attempt
        if (attempt === maxRetries) {
          throw this.enhanceError(error as Error, endpoint, attempt)
        }
        
        // Check if error is retryable
        if (!this.isRetryableError(error as Error)) {
          throw this.enhanceError(error as Error, endpoint, attempt)
        }
        
        // Wait before retrying
        await this.delay(retryDelay * Math.pow(2, attempt - 1))
      }
    }

    throw lastError || new Error('Request failed after all retries')
  }

  private createEnhancedError(status: number, errorData: any, endpoint: string): Error {
    // Handle both flat structure (errorData.error_code) and nested structure (errorData.error?.code)
    const errorCode = errorData.error_code || errorData.error?.code
    const rawMessage = errorData.message || errorData.error?.message || `HTTP ${status}`

    // Sanitize client-visible error message
    let errorMessage = 'Something went wrong. Please try again.'
    if (status === 401 || status === 403) {
      errorMessage = 'You are not authorized to perform this action.'
    } else if (status === 429) {
      errorMessage = 'Too many requests. Please wait and try again.'
    } else if (status >= 500) {
      errorMessage = 'Server error. Please try again later.'
    }

    const error = new Error(errorMessage)

    // Attach diagnostics internally (not shown to end users)
    ;(error as any).errorType = this.getErrorType(status, { error_code: errorCode, ...errorData })
    ;(error as any).status = status
    ;(error as any).endpoint = endpoint
    ;(error as any).errorCode = errorCode
    ;(error as any).details = errorData.details || rawMessage
    ;(error as any).originalMessage = rawMessage
    ;(error as any).suggestions = this.getErrorSuggestions(status, { error_code: errorCode, ...errorData })
    
    return error
  }

  private enhanceError(error: Error, endpoint: string, attempt: number): Error {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('Request timed out. Please try again.')
      ;(timeoutError as any).errorType = 'timeout'
      ;(timeoutError as any).endpoint = endpoint
      ;(timeoutError as any).attempt = attempt
      return timeoutError
    }
    
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      const networkError = new Error('Network connection failed. Please check your internet connection.')
      ;(networkError as any).errorType = 'network'
      ;(networkError as any).endpoint = endpoint
      ;(networkError as any).attempt = attempt
      return networkError
    }
    
    ;(error as any).errorType = 'generic'
    ;(error as any).endpoint = endpoint
    ;(error as any).attempt = attempt
    return error
  }

  private getErrorType(status: number, errorData: any): string {
    if (status === 401) return 'authentication'
    if (status === 403) return 'authorization'
    if (status === 429) return 'rate_limit'
    if (status === 408 || status === 504) return 'timeout'
    if (status >= 500) return 'server'
    
    // Enhanced API error codes
    const errorCode = errorData.error_code
    if (errorCode === 'AI_SERVICE_ERROR' || errorCode === 'AI_SERVICE_UNAVAILABLE') return 'ai_service'
    if (errorCode === 'MISSING_BRAND_NAME' || errorCode === 'INVALID_FOCUS_TOPIC') return 'validation'
    if (errorCode === 'INVALID_JSON' || errorCode === 'VALIDATION_ERROR') return 'validation'
    if (errorCode === 'PROCESSING_ERROR') return 'server'
    if (errorCode === 'AUTHENTICATION_FAILED') return 'authentication'
    if (errorCode === 'RATE_LIMIT_EXCEEDED') return 'rate_limit'
    if (errorCode === 'NO_VALID_REQUESTS') return 'validation'
    if (errorCode === 'INVALID_BRANDS' || errorCode === 'INVALID_COMPETITORS') return 'validation'
    if (errorCode === 'INVALID_REQUESTS') return 'validation'
    if (errorCode === 'INCOMPLETE_ANALYSIS') return 'incomplete_analysis'
    
    if (status >= 400) return 'validation'
    return 'generic'
  }

  private getErrorSuggestions(status: number, errorData: any): string[] {
    const suggestions: string[] = []
    const errorCode = errorData.error_code
    
    if (status === 401 || errorCode === 'AUTHENTICATION_FAILED') {
      suggestions.push('Please sign in to your account')
      suggestions.push('Check if your session has expired')
    } else if (status === 429 || errorCode === 'RATE_LIMIT_EXCEEDED') {
      suggestions.push('Wait a few minutes before trying again')
      suggestions.push('Consider upgrading your plan for higher limits')
    } else if (status >= 500 || errorCode === 'PROCESSING_ERROR') {
      suggestions.push('Try again in a few minutes')
      suggestions.push('Check our status page for updates')
    } else if (errorCode === 'MISSING_BRAND_NAME') {
      suggestions.push('Enter a valid brand name (2-50 characters)')
      suggestions.push('Examples: Apple, Google, Microsoft')
    } else if (errorCode === 'INVALID_FOCUS_TOPIC') {
      suggestions.push('Enter a focus topic with at least 3 characters')
      suggestions.push('Use only letters, numbers, spaces, hyphens, and underscores')
      suggestions.push('Examples: sustainability, innovation, customer service')
    } else if (errorCode === 'AI_SERVICE_UNAVAILABLE') {
      suggestions.push('Claude AI service is temporarily unavailable')
      suggestions.push('Try again in a few minutes')
      suggestions.push('Fallback questions will be used if available')
    } else if (errorCode === 'INVALID_BRANDS' || errorCode === 'INVALID_COMPETITORS') {
      suggestions.push('Provide at least one valid brand or competitor')
      suggestions.push('Ensure all brand names are non-empty strings')
    } else if (errorCode === 'NO_VALID_REQUESTS') {
      suggestions.push('At least one request must have valid brand name and focus topic')
      suggestions.push('Check that all focus topics are at least 3 characters')
    } else if (errorCode === 'INCOMPLETE_ANALYSIS') {
      suggestions.push('Analysis data is incomplete - some required information is missing')
      suggestions.push('Click the "Analyze Brand" button in step 2 to retry the analysis')
      suggestions.push('Ensure all AI services are working properly')
    } else if (errorData.error_code === 'VALIDATION_ERROR') {
      suggestions.push('Check all required fields are filled correctly')
      suggestions.push('Ensure focus topic is at least 3 characters')
    }
    
    return suggestions
  }

  private isRetryableError(error: Error): boolean {
    const retryableTypes = ['network', 'timeout', 'server', 'ai_service', 'rate_limit']
    return retryableTypes.includes((error as any).errorType) || 
           error.name === 'AbortError' ||
           error.message.includes('Failed to fetch')
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // Brand Analysis
  async analyzeBrand(request: BrandAnalysisRequest): Promise<BrandAnalysisResponse> {
    // Validate focus topic
    if (!request.focusTopic || request.focusTopic.trim().length < 3) {
      throw new Error('Focus topic is required and must be at least 3 characters long')
    }
    
    // Use the enhanced API endpoint that returns fresh data without caching
    const backendResponse = await this.makeRequest<BackendBrandAnalysisResponse>('/brand-analyzer', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: request.brandName,
        focus_topic: request.focusTopic.trim(),
        competitors: ['Samsung', 'Google'], // Add default competitors
        user_id: request.userId || 'frontend_user'
      })
    })
    
    // Transform backend response to frontend format
    return this.transformBrandAnalysisResponse(backendResponse)
  }

  async getBrandAnalysis(brandName?: string, focusTopic?: string): Promise<BrandAnalysisResponse> {
    // Validate required parameters
    if (!brandName) {
      throw new Error('Brand name is required')
    }
    
    if (!focusTopic || focusTopic.trim().length < 3) {
      throw new Error('Focus topic is required and must be at least 3 characters long')
    }
    
    const params = new URLSearchParams()
    params.append('brand_name', brandName)
    params.append('topic', focusTopic.trim())
    
    const queryString = params.toString()
    const backendResponse = await this.makeRequest<BackendBrandAnalysisResponse>(`/brand-analyzer?${queryString}`)
    
    // Transform backend response to frontend format
    return this.transformBrandAnalysisResponse(backendResponse)
  }

  private transformBrandAnalysisResponse(backend: BackendBrandAnalysisResponse): BrandAnalysisResponse {
    // ULTRA-STRICT: Validate backend response structure - ZERO TOLERANCE FOR PARTIAL DATA
    
    if (!backend || !backend.brand_name) {
      throw new Error('INCOMPLETE_ANALYSIS: Invalid backend response structure')
    }
    
    // Handle enhanced response format (new structure) - ONLY ACCEPT COMPLETE DATA
    if (backend.results) {
      const results = backend.results as any
      const analysisData = results.analysis || {}
      const competitiveData = results.competitive || {}
      const questionsData = results.questions || {}
      
      // Extract data from backend response structure
      
      // Extract ALL required fields - NO DEFAULTS, NO FALLBACKS
      const sentimentScore = analysisData.sentiment_score
      const visibilityScore = analysisData.visibility_score
      const crawlabilityScore = analysisData.crawlability_score
      const overallScore = analysisData.overall_score
      const keywords = analysisData.keywords
      const tone = analysisData.tone
      const toneIndicators = analysisData.tone_indicators
      const marketShareEstimate = competitiveData.market_share_estimate
      
      // Transform market share estimate to topBrands array
      let topBrands: Array<{ name: string; mentions: number }> = []
      if (marketShareEstimate && typeof marketShareEstimate === 'object') {
        topBrands = Object.entries(marketShareEstimate)
          .map(([name, mentions]) => ({ name, mentions: typeof mentions === 'number' ? mentions : 0 }))
          .sort((a, b) => b.mentions - a.mentions)
          .slice(0, 5)
      }
      const websiteUrl = analysisData.website_url
      const competitorComparison = competitiveData.competitor_comparison
      const keyInsights = analysisData.key_insights
      const recommendations = analysisData.recommendations
      
      // Validate extracted values
      
      // ABSOLUTE VALIDATION: ALL fields must exist and be meaningful
      const requiredChecks = [
        { field: 'overall_score', value: overallScore, check: (v: unknown) => v !== undefined && v !== null && (typeof v === 'number') && v > 0 },
        { field: 'sentiment_score', value: sentimentScore, check: (v: unknown) => v !== undefined && v !== null && (typeof v === 'number') },
        { field: 'visibility_score', value: visibilityScore, check: (v: unknown) => v !== undefined && v !== null && (typeof v === 'number') },
        { field: 'crawlability_score', value: crawlabilityScore, check: (v: unknown) => v !== undefined && v !== null && (typeof v === 'number') && v > 0 },
        { field: 'keywords', value: keywords, check: (v: unknown) => v && ((Array.isArray(v) && v.length > 0) || (typeof v === 'object' && Object.keys(v as object).length > 0)) },
        { field: 'tone', value: tone, check: (v: unknown) => v && typeof v === 'string' && v.trim().length > 0 },
        { field: 'tone_indicators', value: toneIndicators, check: (v: unknown) => Array.isArray(v) && v.length > 0 },
        { field: 'top_brands', value: topBrands, check: (v: unknown) => Array.isArray(v) && v.length > 0 },
        { field: 'website_url', value: websiteUrl, check: (v: unknown) => v && typeof v === 'string' && v.includes('http') },
        { field: 'competitor_comparison', value: competitorComparison, check: (v: unknown) => v && typeof v === 'object' && Object.keys(v as object).length > 0 },
        { field: 'key_insights', value: keyInsights, check: (v: unknown) => Array.isArray(v) && v.length > 0 },
        { field: 'recommendations', value: recommendations, check: (v: unknown) => Array.isArray(v) && v.length > 0 },
        { field: 'ai_readability', value: analysisData.website_analysis?.ai_readability, check: (v: unknown) => v !== undefined && v !== null && (typeof v === 'number') && v >= 0 }
      ]
      
      const failedChecks = requiredChecks.filter(({ field, value, check }) => !check(value))
      
      if (failedChecks.length > 0) {
        const missingFields = failedChecks.map(f => f.field).join(', ')
        const error = new Error(`INCOMPLETE_ANALYSIS: Analysis incomplete. Missing or invalid required fields: ${missingFields}. Retry analysis to get complete data.`)
        ;(error as any).errorType = 'incomplete_analysis'
        ;(error as any).errorCode = 'INCOMPLETE_ANALYSIS'
        ;(error as any).suggestions = [
          'Analysis data is incomplete - required fields are missing or invalid',
          'Click "Analyze Brand" to retry and get complete analysis',
          'Ensure all AI services are working and returning complete data',
          `Missing fields: ${missingFields}`
        ]
        throw error
      }
      
      // All required fields validated - proceeding with complete report
      
      // Convert scores to percentage format for display (all should already be proper values)
      const sentimentScore100 = sentimentScore > 1 ? Math.round(sentimentScore) : Math.round(sentimentScore * 100)
      const visibilityScore100 = visibilityScore > 1 ? Math.round(visibilityScore) : Math.round(visibilityScore * 100)
      const crawlabilityScore100 = crawlabilityScore > 1 ? Math.round(crawlabilityScore) : Math.round(crawlabilityScore * 100)
      
      // Use sentiment breakdown directly from backend if available, otherwise fallback to tone indicator calculation
      let sentimentBreakdown = { positive: 0, neutral: 0, negative: 0 }
      
      // FIRST: Try to use the sentiment_breakdown from backend (this is the correct approach)
      if (analysisData.sentiment_breakdown && 
          typeof analysisData.sentiment_breakdown === 'object' &&
          'positive' in analysisData.sentiment_breakdown && 
          'negative' in analysisData.sentiment_breakdown && 
          'neutral' in analysisData.sentiment_breakdown) {
        
        sentimentBreakdown = {
          positive: analysisData.sentiment_breakdown.positive,
          negative: analysisData.sentiment_breakdown.negative,
          neutral: analysisData.sentiment_breakdown.neutral
        }
      } else if (toneIndicators && Array.isArray(toneIndicators) && toneIndicators.length > 0) {
        // FALLBACK: Use tone indicators to create sentiment breakdown (legacy method)
        toneIndicators.forEach(indicator => {
          if (indicator.name.toLowerCase().includes('positive')) {
            sentimentBreakdown.positive += 35
          } else if (indicator.name.toLowerCase().includes('negative')) {
            sentimentBreakdown.negative += 35
          } else {
            sentimentBreakdown.neutral += 30
          }
        })
        
        // Normalize to 100%
        const total = sentimentBreakdown.positive + sentimentBreakdown.neutral + sentimentBreakdown.negative
        if (total > 0) {
          sentimentBreakdown.positive = Math.round((sentimentBreakdown.positive / total) * 100)
          sentimentBreakdown.neutral = Math.round((sentimentBreakdown.neutral / total) * 100)
          sentimentBreakdown.negative = 100 - sentimentBreakdown.positive - sentimentBreakdown.neutral
        }
      } else {
        // No data available - this should cause validation failure
        const error = new Error('INCOMPLETE_ANALYSIS: Sentiment breakdown data is missing - no backend data or tone indicators provided')
        ;(error as any).errorType = 'incomplete_analysis'
        throw error
      }
      
      return {
        analysisId: backend.analysis_id,
        brandName: backend.brand_name,
        overallScore: overallScore,
        sentimentScore: sentimentScore100,
        sentimentBreakdown: sentimentBreakdown,
        tone: tone,  // Add the tone field that was missing
        toneIndicators: toneIndicators,
        topBrands: topBrands,
        crawlabilityScore: crawlabilityScore100,
        visibilityScore: visibilityScore100,
        websiteUrl: websiteUrl,
        aiReadabilityScore: analysisData.website_analysis?.ai_readability,
        crawlabilityIssues: analysisData.website_analysis?.issues || [],
        accuracyScore: analysisData.topic_relevance ? Math.round(analysisData.topic_relevance * 100) : 0,
        platforms: [
          {
            platform: 'Claude',
            mentions: analysisData.mention_count || 0,
            sentiment: sentimentScore >= 0 ? 'positive' : 'negative',
            lastResponse: keyInsights?.[0] || recommendations[0] || 'Analysis completed'
          }
        ],
        trends: {
          daily: [],
          weekly: [],
          monthly: []
        },
        createdAt: new Date().toISOString(),
        status: backend.status === 'completed' ? 'completed' : 'failed',
        mentionCount: analysisData.mention_count || 0,
        keywords: Array.isArray(keywords) ? keywords : (keywords?.primary || Object.values(keywords || {})).flat(),
        competitors: Object.keys(competitorComparison),
        recommendations: recommendations,
        hasError: backend.status !== 'completed',
        errorMessage: backend.status !== 'completed' ? 'Analysis failed' : undefined
      }
    }
    
    // STRICT: Only accept the new enhanced format - no legacy support
    throw new Error('Backend response format not supported. Expected enhanced results format with complete data.')
  }

  async getUserBrandAnalyses(userId: string): Promise<BrandAnalysisResponse[]> {
    return this.makeRequest<BrandAnalysisResponse[]>(`/user-management?user_id=${userId}`)
  }

  // Get user's brand list for dropdown
  async getUserBrands(userId?: string): Promise<{ brands: string[] }> {
    // Use the operation parameter approach that works with existing API Gateway setup
    const params = new URLSearchParams()
    params.append('operation', 'brand-list')
    if (userId) {
      params.append('user_id', userId)
    }
    
    const response = await this.makeRequest<{ brands: string[], user_id: string, total_brands: number }>(`/user-management?${params.toString()}`)
    
          // getUserBrands: API call successful
    
    // PRODUCTION: No fallback data, return actual API response or throw error
    if (!response || !Array.isArray(response.brands)) {
      throw new Error('Invalid response format from user brands API')
    }
    
    return {
      brands: response.brands
    }
  }

  // Website Analysis
  async analyzeWebsite(request: WebsiteAnalysisRequest): Promise<WebsiteAnalysisResponse> {
    return this.makeRequest<WebsiteAnalysisResponse>('/website-analyzer', {
      method: 'POST',
      body: JSON.stringify(request),
    })
  }

  async getWebsiteAnalysis(url: string): Promise<WebsiteAnalysisResponse> {
    return this.makeRequest<WebsiteAnalysisResponse>(`/website-analyzer?url=${encodeURIComponent(url)}`)
  }

  // Brand Mentions
  async getBrandMentions(brandName: string, platform?: string): Promise<any> {
    const params = new URLSearchParams({ brand_name: brandName })
    if (platform) params.append('platform', platform)
    
    return this.makeRequest<any>(`/mentions-tracker?${params.toString()}`)
  }

  // Monthly Reports
  async getMonthlyReport(brandName: string, year: number, month: number): Promise<any> {
    return this.makeRequest<any>(`/mentions-tracker?brand_name=${brandName}&year=${year}&month=${month}`)
  }

  // PDF Reports
  async generatePDFReport(brandName: string, year: number, month: number): Promise<{ message: string; reportId?: string; pdf_content?: string; filename?: string }> {
    const requestBody = { brand_name: brandName, year, month };
    
    const response = await this.makeRequest<{ 
      message: string; 
      reportId?: string; 
      report_id?: string;
      pdf_content?: string; 
      filename?: string;
      content_type?: string;
    }>('/pdf-reports', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
    
    return response
  }

  // Dashboard PDF Report - Generate PDF from dashboard data
  async generateDashboardPDFReport(brandName: string, days: number = 30, userId?: string): Promise<{ 
    message: string; 
    report_id?: string; 
    pdf_content?: string; 
    filename?: string;
    content_type?: string;
    brand_name?: string;
    status?: string;
  }> {
    const requestBody = { 
      brand_name: brandName, 
      days,
      user_id: userId || 'default_user'
    };
    
    const response = await this.makeRequest<{ 
      message: string; 
      report_id?: string;
      pdf_content?: string; 
      filename?: string;
      content_type?: string;
      brand_name?: string;
      status?: string;
      report_type?: string;
      period?: string;
      generated_at?: string;
      execution_time?: number;
    }>('/dashboard-pdf', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    })
    
    return response
  }

  // Competitive Analysis
  async getCompetitiveAnalysis(brandName: string, focusTopic: string, userId?: string): Promise<{ success: boolean; data: any }> {
    const params = new URLSearchParams()
    params.append('brand_name', brandName)
    params.append('focus_topic', focusTopic)
    if (userId) params.append('user_id', userId)
    
    // PRODUCTION: No fallback, let errors propagate
    const response = await this.makeRequest<{ success: boolean; data: any }>(`/competitive/chart-data?${params.toString()}`)
    
    if (!response) {
      throw new Error('No response received from competitive analysis API')
    }
    
    return response
  }

  // Dashboard data integration - get dashboard data for a brand
  async getDashboardData(brandName: string, month: string, userId?: string): Promise<BrandAnalysisResponse> {
    const params = new URLSearchParams()
    params.append('brand_name', brandName)
    params.append('month', month)
    if (userId) params.append('user_id', userId)
    
    try {
      const backendResponse = await this.makeRequest<BackendBrandAnalysisResponse>(`/dashboard?${params.toString()}`)
      return this.transformBrandAnalysisResponse(backendResponse)
    } catch (error) {
      throw error
    }
  }

  // Question Generation
  async generateQuestions(request: QuestionGenerationRequest): Promise<QuestionGenerationResponse> {
    // Validate focus topic
    if (!request.focusTopic || request.focusTopic.trim().length < 3) {
      throw new Error('Focus topic is required and must be at least 3 characters long')
    }
    
    if (!request.brandName || request.brandName.trim().length === 0) {
      throw new Error('Brand name is required')
    }
    
    if (!request.persona || !['researcher', 'evaluator', 'storyteller'].includes(request.persona.toLowerCase())) {
      throw new Error('Valid persona is required (researcher, evaluator, or storyteller)')
    }
    
    // For this endpoint, we only need the API key, not the JWT token
    return this.makeRequest<QuestionGenerationResponse>('/generate-questions', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: request.brandName.trim(),
        focus_topic: request.focusTopic.trim(),
        persona: request.persona.toLowerCase(),
        user_id: request.userId
      }),
      headers: {
        // Explicitly exclude Authorization header for this endpoint
        'Content-Type': 'application/json'
      }
    }, {}, true) // Skip JWT authentication for this endpoint
  }

  // Enhanced Analysis Endpoints
  async enhancedAnalysis(request: EnhancedAnalysisRequest): Promise<EnhancedAnalysisResponse> {
    // Validate required parameters
    if (!request.brand_name || request.brand_name.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.focus_topic || request.focus_topic.trim().length < 3) {
      const error = new Error('Focus topic is required and must be at least 3 characters long')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.user_id) {
      const error = new Error('User ID is required')
      ;(error as any).errorType = 'authentication'
      throw error
    }
    
    return this.makeRequest<EnhancedAnalysisResponse>('/enhanced-analysis', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: request.brand_name.trim(),
        focus_topic: request.focus_topic.trim(),
        user_id: request.user_id
      }),
    }, {
      maxRetries: 3,
      retryDelay: 2000 // Longer delay for AI operations
    })
  }

  async batchCompetitiveAnalysis(request: BatchCompetitiveRequest): Promise<BatchCompetitiveResponse> {
    // Validate required parameters
    if (!request.brands || !Array.isArray(request.brands) || request.brands.length === 0) {
      const error = new Error('Brands array is required and must be non-empty')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.focus_topic || request.focus_topic.trim().length < 3) {
      const error = new Error('Focus topic is required and must be at least 3 characters long')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.competitors || !Array.isArray(request.competitors) || request.competitors.length === 0) {
      const error = new Error('Competitors array is required and must be non-empty')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    // Limit brands to prevent excessive API usage
    const limitedBrands = request.brands.slice(0, 10)
    
    return this.makeRequest<BatchCompetitiveResponse>('/batch-competitive', {
      method: 'POST',
      body: JSON.stringify({
        brands: limitedBrands,
        focus_topic: request.focus_topic.trim(),
        competitors: request.competitors.slice(0, 10), // Also limit competitors
        user_id: request.user_id
      }),
    }, {
      maxRetries: 2,
      retryDelay: 3000 // Longer delay for batch operations
    })
  }

  async batchQuestionGeneration(request: BatchQuestionsRequest): Promise<BatchQuestionsResponse> {
    // Validate required parameters
    if (!request.requests || !Array.isArray(request.requests) || request.requests.length === 0) {
      const error = new Error('Requests array is required and must be non-empty')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    // Validate each request
    for (const req of request.requests) {
      if (!req.brand_name || req.brand_name.trim().length === 0) {
        const error = new Error('All requests must have a valid brand name')
        ;(error as any).errorType = 'validation'
        throw error
      }
      
      if (!req.focus_topic || req.focus_topic.trim().length < 3) {
        const error = new Error('All requests must have a valid focus topic (minimum 3 characters)')
        ;(error as any).errorType = 'validation'
        throw error
      }
    }
    
    // Limit requests to prevent excessive API usage
    const limitedRequests = request.requests.slice(0, 20)
    
    return this.makeRequest<BatchQuestionsResponse>('/batch-questions', {
      method: 'POST',
      body: JSON.stringify({
        requests: limitedRequests.map(req => ({
          brand_name: req.brand_name.trim(),
          focus_topic: req.focus_topic.trim()
        })),
        user_id: request.user_id
      }),
    }, {
      maxRetries: 2,
      retryDelay: 2000
    })
  }

  async getOptimizationMetrics(): Promise<OptimizationMetricsResponse> {
    return this.makeRequest<OptimizationMetricsResponse>('/optimization-metrics', {
      method: 'GET',
    })
  }

  async resetOptimizationMetrics(resetType: 'all' | 'cost' | 'cache' = 'all'): Promise<{ message: string; reset_at: number }> {
    return this.makeRequest<{ message: string; reset_at: number }>('/optimization-metrics', {
      method: 'POST',
      body: JSON.stringify({
        reset_type: resetType
      }),
    })
  }

  // Helper function to download PDF from base64 content
  downloadPDFFromBase64(base64Content: string, filename: string): void {
    try {
      // Convert base64 to blob
      const byteCharacters = atob(base64Content);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // Error downloading PDF
      throw new Error('Failed to download PDF');
    }
  }

  // Enhanced Competitive Analysis Methods
  async enhancedCompetitiveAnalysis(request: EnhancedCompetitiveAnalysisRequest): Promise<EnhancedCompetitiveAnalysisResponse> {
    // Validate required parameters
    if (!request.brand_name || request.brand_name.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.focus_topic || request.focus_topic.trim().length < 3) {
      const error = new Error('Focus topic is required and must be at least 3 characters long')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.competitors || !Array.isArray(request.competitors) || request.competitors.length === 0) {
      const error = new Error('At least one competitor is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    // Limit competitors to prevent excessive API usage
    const limitedCompetitors = request.competitors.slice(0, 10)
    
    return this.makeRequest<EnhancedCompetitiveAnalysisResponse>('/competitive/enhanced-analysis', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: request.brand_name.trim(),
        focus_topic: request.focus_topic.trim(),
        competitors: limitedCompetitors.map(comp => comp.trim()).filter(comp => comp.length > 0)
      }),
    }, {
      maxRetries: 3,
      retryDelay: 2000 // Longer delay for AI operations
    })
  }

  async batchCompetitorAnalysis(request: BatchCompetitorAnalysisRequest): Promise<BatchCompetitorAnalysisResponse> {
    // Validate required parameters
    if (!request.brand_name || request.brand_name.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.focus_topic || request.focus_topic.trim().length < 3) {
      const error = new Error('Focus topic is required and must be at least 3 characters long')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.competitors || !Array.isArray(request.competitors) || request.competitors.length === 0) {
      const error = new Error('Competitors array is required and must be non-empty')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.user_id) {
      const error = new Error('User ID is required')
      ;(error as any).errorType = 'authentication'
      throw error
    }
    
    // Limit competitors to prevent excessive API usage
    const limitedCompetitors = request.competitors.slice(0, 10)
    
    return this.makeRequest<BatchCompetitorAnalysisResponse>('/competitive/batch-analysis', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: request.brand_name.trim(),
        focus_topic: request.focus_topic.trim(),
        competitors: limitedCompetitors.map(comp => comp.trim()).filter(comp => comp.length > 0),
        user_id: request.user_id
      }),
    }, {
      maxRetries: 2,
      retryDelay: 3000 // Longer delay for batch operations
    })
  }

  async getEnhancedCompetitiveChartData(
    brandName: string, 
    focusTopic: string, 
    competitors: string[], 
    userId?: string
  ): Promise<EnhancedCompetitiveChartData> {
    // Validate required parameters
    if (!brandName || brandName.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!focusTopic || focusTopic.trim().length < 3) {
      const error = new Error('Focus topic is required and must be at least 3 characters long')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!competitors || !Array.isArray(competitors) || competitors.length === 0) {
      const error = new Error('At least one competitor is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    // Check for forbidden words in focus topic
    const forbiddenWords = ['test', 'mock', 'fake', 'dummy', 'placeholder']
    const topicLower = focusTopic.toLowerCase()
    for (const forbiddenWord of forbiddenWords) {
      if (topicLower.includes(forbiddenWord)) {
        const error = new Error(`Focus topic contains invalid content: '${forbiddenWord}'`)
        ;(error as any).errorType = 'validation'
        throw error
      }
    }
    
    // Limit competitors to prevent excessive API usage
    const limitedCompetitors = competitors.slice(0, 10)
    
    const params = new URLSearchParams()
    params.append('brand_name', brandName.trim())
    params.append('focus_topic', focusTopic.trim())
    params.append('competitors', limitedCompetitors.map(comp => comp.trim()).filter(comp => comp.length > 0).join(','))
    if (userId) params.append('user_id', userId)
    
    // PRODUCTION: No fallback, let errors propagate
    const response = await this.makeRequest<{ success: boolean; data: EnhancedCompetitiveChartData }>(`/competitive/enhanced-chart-data?${params.toString()}`, {}, {
      maxRetries: 3,
      retryDelay: 2000
    })
    
    if (!response || !response.success || !response.data) {
      throw new Error('No enhanced competitive chart data received from API')
    }
    
    return response.data
  }

  // Competitive Trend Analysis Methods
  async analyzeCompetitiveTrends(request: TrendAnalysisRequest): Promise<TrendAnalysisResponse> {
    // Validate required parameters
    if (!request.brand_name || request.brand_name.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.competitors || !Array.isArray(request.competitors) || request.competitors.length === 0) {
      const error = new Error('At least one competitor is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.metrics || !Array.isArray(request.metrics) || request.metrics.length === 0) {
      const error = new Error('At least one metric is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!request.time_range || !request.time_range.start_date || !request.time_range.end_date) {
      const error = new Error('Valid time range is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    // Validate time range
    const startDate = new Date(request.time_range.start_date)
    const endDate = new Date(request.time_range.end_date)
    
    if (startDate >= endDate) {
      const error = new Error('Start date must be before end date')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (endDate > new Date()) {
      const error = new Error('End date cannot be in the future')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    // Limit analysis to 2 years maximum
    const maxRange = 2 * 365 * 24 * 60 * 60 * 1000 // 2 years in milliseconds
    if (endDate.getTime() - startDate.getTime() > maxRange) {
      const error = new Error('Analysis period cannot exceed 2 years')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    return this.makeRequest<TrendAnalysisResponse>('/competitive-trends/analyze', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: request.brand_name.trim(),
        competitors: request.competitors.slice(0, 10).map(comp => comp.trim()).filter(comp => comp.length > 0),
        metrics: request.metrics,
        time_range: {
          start_date: request.time_range.start_date,
          end_date: request.time_range.end_date
        },
        focus_topic: request.focus_topic?.trim()
      }),
    }, {
      maxRetries: 2,
      retryDelay: 3000 // Longer delay for trend analysis
    })
  }

  async getSupportedTrendMetrics(): Promise<{ supported_metrics: string[]; descriptions: Record<string, string> }> {
    return this.makeRequest<{ supported_metrics: string[]; descriptions: Record<string, string> }>('/competitive-trends/metrics')
  }

  async getTrendVisualizationData(
    brandName: string,
    focusTopic: string,
    competitors: string[],
    timeRange: { start_date: string; end_date: string },
    userId?: string
  ): Promise<any> {
    // Validate required parameters
    if (!brandName || brandName.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!focusTopic || focusTopic.trim().length < 3) {
      const error = new Error('Focus topic is required and must be at least 3 characters long')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!competitors || !Array.isArray(competitors) || competitors.length === 0) {
      const error = new Error('At least one competitor is required')
      ;(error as any).errorType = 'validation'
      throw error
    }

    const params = new URLSearchParams()
    params.append('brand_name', brandName.trim())
    params.append('focus_topic', focusTopic.trim())
    params.append('competitors', competitors.slice(0, 10).map(comp => comp.trim()).join(','))
    params.append('start_date', timeRange.start_date)
    params.append('end_date', timeRange.end_date)
    if (userId) params.append('user_id', userId)
    
    return this.makeRequest<any>(`/competitive-trends/visualization?${params.toString()}`, {}, {
      maxRetries: 2,
      retryDelay: 3000
    })
  }

  async getTrendPredictions(
    brandName: string,
    competitors: string[],
    metrics: string[],
    predictionHorizon: number = 6,
    userId?: string
  ): Promise<any> {
    // Validate required parameters
    if (!brandName || brandName.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!competitors || !Array.isArray(competitors) || competitors.length === 0) {
      const error = new Error('At least one competitor is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!metrics || !Array.isArray(metrics) || metrics.length === 0) {
      const error = new Error('At least one metric is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (predictionHorizon < 1 || predictionHorizon > 12) {
      const error = new Error('Prediction horizon must be between 1 and 12 months')
      ;(error as any).errorType = 'validation'
      throw error
    }

    return this.makeRequest<any>('/competitive-trends/predictions', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: brandName.trim(),
        competitors: competitors.slice(0, 10).map(comp => comp.trim()).filter(comp => comp.length > 0),
        metrics: metrics,
        prediction_horizon: predictionHorizon,
        user_id: userId
      }),
    }, {
      maxRetries: 2,
      retryDelay: 3000
    })
  }

  async getHistoricalComparisonData(
    brandName: string,
    competitors: string[],
    metrics: string[],
    comparisonPeriods: Array<{ start_date: string; end_date: string; label: string }>,
    userId?: string
  ): Promise<any> {
    // Validate required parameters
    if (!brandName || brandName.trim().length === 0) {
      const error = new Error('Brand name is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!competitors || !Array.isArray(competitors) || competitors.length === 0) {
      const error = new Error('At least one competitor is required')
      ;(error as any).errorType = 'validation'
      throw error
    }
    
    if (!comparisonPeriods || !Array.isArray(comparisonPeriods) || comparisonPeriods.length === 0) {
      const error = new Error('At least one comparison period is required')
      ;(error as any).errorType = 'validation'
      throw error
    }

    return this.makeRequest<any>('/competitive-trends/historical-comparison', {
      method: 'POST',
      body: JSON.stringify({
        brand_name: brandName.trim(),
        competitors: competitors.slice(0, 10).map(comp => comp.trim()).filter(comp => comp.length > 0),
        metrics: metrics || ['sentiment_score', 'market_share_percentage', 'overall_score'],
        comparison_periods: comparisonPeriods,
        user_id: userId
      }),
    }, {
      maxRetries: 2,
      retryDelay: 2000
    })
  }

  // Report Storage Methods
  async saveReport(reportData: ReportStorageRequest): Promise<ReportStorageResponse> {
    return this.makeRequest<ReportStorageResponse>('/report-storage', {
      method: 'POST',
      body: JSON.stringify(reportData)
    }, {
      maxRetries: 2,
      retryDelay: 2000
    })
  }

  async getUserReports(userId: string, limit: number = 20): Promise<UserReportsResponse> {
    return this.makeRequest<UserReportsResponse>(`/report-storage?user_id=${userId}&limit=${limit}`, {
      method: 'GET'
    }, {
      maxRetries: 2,
      retryDelay: 2000
    })
  }

  // Health Check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.makeRequest<{ status: string; timestamp: string }>('/brand-analyzer')
  }

  // Analytics Dashboard Methods
  
  // Get comprehensive dashboard data for a brand (REGULAR USERS - uses simple service)
  async getDashboardAnalytics(brandName: string, userId: string, days: number = 30, topicFilter?: string, personaFilter?: string): Promise<DashboardAnalyticsResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'dashboard')
    params.append('brand_name', brandName)
    params.append('user_id', userId)
    params.append('days', days.toString())
    
    if (topicFilter && topicFilter !== 'all') {
      params.append('topic', topicFilter)
    }
    
    if (personaFilter && personaFilter !== 'all') {
      params.append('persona', personaFilter)
    }
    
    return this.makeRequest<DashboardAnalyticsResponse>(`/client-analytics?${params.toString()}`)
  }

  // Get comprehensive dashboard data for ADMIN users (uses full auth service)
  async getAdminDashboardAnalytics(brandName: string, userId: string, days: number = 30, topicFilter?: string, personaFilter?: string): Promise<DashboardAnalyticsResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'dashboard')
    params.append('brand_name', brandName)
    params.append('user_id', userId)
    params.append('days', days.toString())
    
    if (topicFilter && topicFilter !== 'all') {
      params.append('topic', topicFilter)
    }
    
    if (personaFilter && personaFilter !== 'all') {
      params.append('persona', personaFilter)
    }
    
    return this.makeRequest<DashboardAnalyticsResponse>(`/admin-analytics?${params.toString()}`)
  }
  
  // Get competitive matrix data (REGULAR USERS - uses simple service)
  async getCompetitiveMatrix(brandName: string, userId: string, topicFilter?: string, personaFilter?: string, days: number = 30): Promise<CompetitiveMatrixResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'competitive-matrix')
    params.append('brand_name', brandName)
    params.append('user_id', userId)
    params.append('days', days.toString())
    
    if (topicFilter && topicFilter !== 'all') {
      params.append('topic', topicFilter)
    }
    
    if (personaFilter && personaFilter !== 'all') {
      params.append('persona', personaFilter)
    }
    
    return this.makeRequest<CompetitiveMatrixResponse>(`/client-analytics?${params.toString()}`)
  }

  // Get competitive matrix data for ADMIN users (uses full auth service)
  async getAdminCompetitiveMatrix(brandName: string, userId: string, topicFilter?: string, personaFilter?: string, days: number = 30): Promise<CompetitiveMatrixResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'competitive_matrix')
    params.append('brand_name', brandName)
    params.append('user_id', userId)
    params.append('days', days.toString())
    
    if (topicFilter && topicFilter !== 'all') {
      params.append('topic', topicFilter)
    }
    
    if (personaFilter && personaFilter !== 'all') {
      params.append('persona', personaFilter)
    }
    
    return this.makeRequest<CompetitiveMatrixResponse>(`/admin-analytics?${params.toString()}`)
  }
  
  // Get user's analyzed brands (REGULAR USERS - uses simple service)
  async getUserAnalyzedBrands(userId: string): Promise<UserBrandsResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'brands')
    params.append('user_id', userId)
    
    return this.makeRequest<UserBrandsResponse>(`/client-analytics?${params.toString()}`)
  }

  // Get all brands for ADMIN users (uses full auth service)
  async getAdminAnalyzedBrands(userId: string): Promise<UserBrandsResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'brands')
    params.append('user_id', userId)
    
    return this.makeRequest<UserBrandsResponse>(`/admin-analytics?${params.toString()}`)
  }
  
  // Get available topics for filtering (REGULAR USERS - uses simple service)
  async getAvailableTopics(userId: string, brandName?: string): Promise<AvailableTopicsResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'dashboard')  // Use dashboard operation to get topics
    params.append('user_id', userId)
    
    if (brandName) {
      params.append('brand_name', brandName)
    }
    
    return this.makeRequest<AvailableTopicsResponse>(`/client-analytics?${params.toString()}`)
  }
  
  // Get available topics for ADMIN users (uses full auth service)
  async getAdminAvailableTopics(userId: string, brandName?: string): Promise<AvailableTopicsResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'topics')
    params.append('user_id', userId)
    
    if (brandName) {
      params.append('brand_name', brandName)
    }
    
    return this.makeRequest<AvailableTopicsResponse>(`/admin-analytics?${params.toString()}`)
  }
  
  // Get time series data for a brand
  async getBrandTimeSeries(brandName: string, userId: string, days: number = 30): Promise<TimeSeriesResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'dashboard')  // Use dashboard operation to get time series
    params.append('brand_name', brandName)
    params.append('user_id', userId)
    params.append('days', days.toString())
    
    return this.makeRequest<TimeSeriesResponse>(`/client-analytics?${params.toString()}`)
  }

  // Get brand-centric competitive analysis
  async getBrandCompetitiveAnalysis(brandName: string, userId: string, topicFilter?: string, personaFilter?: string, days: number = 30): Promise<CompetitiveAnalysisResponse> {
    const params = new URLSearchParams()
    params.append('operation', 'competitive-matrix')  // Use correct operation name
    params.append('brand_name', brandName)
    params.append('user_id', userId)
    params.append('days', days.toString())
    
    if (topicFilter && topicFilter !== 'all') {
      params.append('topic', topicFilter)
    }
    
    if (personaFilter && personaFilter !== 'all') {
      params.append('persona', personaFilter)
    }
    
    return this.makeRequest<CompetitiveAnalysisResponse>(`/client-analytics?${params.toString()}`)
  }

  // Admin: Brand Assignments
  async listAssignments(params?: { status?: 'active' | 'revoked'; limit?: number; lastKey?: any }): Promise<{ success: boolean; assignments: any[]; lastKey?: any }> {
    const search = new URLSearchParams()
    if (params?.status) search.append('status', params.status)
    if (params?.limit) search.append('limit', String(params.limit))
    if (params?.lastKey) search.append('lastKey', JSON.stringify(params.lastKey))
    const qs = search.toString()
    return this.makeRequest<{ success: boolean; assignments: any[]; lastKey?: any }>(`/admin/assignments${qs ? `?${qs}` : ''}`)
  }

  async getUserAssignments(userId: string, status: 'active' | 'revoked' = 'active'): Promise<{ success: boolean; user_id: string; brands: string[]; assigned_brand?: string; has_assignment: boolean }> {
    const qs = new URLSearchParams({ status })
    return this.makeRequest<{ success: boolean; user_id: string; brands: string[]; assigned_brand?: string; has_assignment: boolean }>(`/admin/assignments/${encodeURIComponent(userId)}?${qs.toString()}`)
  }

  async getBrandUsers(brandName: string, params?: { status?: 'active' | 'revoked'; limit?: number; lastKey?: any }): Promise<{ success: boolean; brand_name: string; users: any[]; lastKey?: any }> {
    const search = new URLSearchParams()
    if (params?.status) search.append('status', params.status)
    if (params?.limit) search.append('limit', String(params.limit))
    if (params?.lastKey) search.append('lastKey', JSON.stringify(params.lastKey))
    const qs = search.toString()
    return this.makeRequest<{ success: boolean; brand_name: string; users: any[]; lastKey?: any }>(`/admin/brands/${encodeURIComponent(brandName)}/users${qs ? `?${qs}` : ''}`)
  }

  async assignBrand(payload: { user_id: string; brand_name: string }): Promise<{ success: boolean; message: string }> {
    if (!payload.user_id || !payload.brand_name) {
      throw new Error('user_id and brand_name are required')
    }
    return this.makeRequest<{ success: boolean; message: string }>(`/admin/assignments`, {
      method: 'POST',
      body: JSON.stringify({ user_id: payload.user_id, brand_name: payload.brand_name.trim().toLowerCase() })
    })
  }

  async revokeBrand(userId: string, brandName?: string): Promise<{ success: boolean; message: string }> {
    const endpoint = brandName
      ? `/admin/assignments/${encodeURIComponent(userId)}/${encodeURIComponent(brandName)}`
      : `/admin/assignments/${encodeURIComponent(userId)}`
    return this.makeRequest<{ success: boolean; message: string }>(endpoint, { method: 'DELETE' })
  }

  async setUserBrands(userId: string, brands: string[]): Promise<{ success: boolean; added?: string[]; revoked?: string[] }> {
    if (!Array.isArray(brands)) {
      throw new Error('brands must be an array')
    }
    return this.makeRequest<{ success: boolean; added?: string[]; revoked?: string[] }>(`/admin/assignments/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: JSON.stringify({ brands: brands.map(b => String(b).trim().toLowerCase()).filter(b => b.length > 0) })
    })
  }

  // Admin: Users (for autocomplete/search)
  async searchUsers(query: string, limit: number = 10): Promise<{ users: UserListItem[] }> {
    const params = new URLSearchParams()
    params.append('query', query)
    params.append('limit', String(Math.min(Math.max(limit, 1), 50)))
    const res = await this.makeRequest<{ users: UserListItem[] }>(`/admin/users?${params.toString()}`)
    return { users: Array.isArray((res as any).users) ? (res as any).users : [] }
  }

  async listUsers(limit: number = 50, offset: number = 0): Promise<{ users: UserListItem[]; total?: number; has_more?: boolean }> {
    const params = new URLSearchParams()
    params.append('limit', String(Math.min(Math.max(limit, 1), 100)))
    params.append('offset', String(Math.max(offset, 0)))
    return this.makeRequest<{ users: UserListItem[]; total?: number; has_more?: boolean }>(`/admin/users?${params.toString()}`)
  }

  // Get user permissions
  async getUserPermissions(): Promise<{ permissions: any }> {
    return this.makeRequest<{ permissions: any }>('/permissions')
  }
}

// Export singleton instance
export const apiClient = new BrandSightAPIClient()

// Export class for testing
export { BrandSightAPIClient }