"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Brain, 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Target, 
  Trophy,
  Activity,
  PieChart as PieChartIcon,
  Zap,
  RefreshCw,
  Filter,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Download,
  Share2,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react'
import { cn } from "@/lib/utils"
import { useCompetitiveAnalysis } from '@/hooks/use-competitive-analysis'
import CompetitiveAnalysisCharts from '@/components/competitive-analysis-charts'
import CompetitiveErrorState from '@/components/ui/competitive-error-state'
import CompetitiveLoadingSkeleton from '@/components/ui/competitive-loading-skeleton'
import type { 
  EnhancedCompetitiveAnalysisResponse,
  CompetitorAnalysisData,
  CompetitiveRecommendation,
  EnhancedCompetitiveChartData
} from '@/lib/api-client'

interface CompetitiveDashboardProps {
  brandName: string
  focusTopic: string
  competitors: string[]
  userId?: string
  className?: string
  autoRefresh?: boolean
  refreshInterval?: number
  onDataUpdate?: (data: EnhancedCompetitiveAnalysisResponse) => void
}

interface DashboardFilters {
  showMainBrand: boolean
  selectedCompetitors: string[]
  metricFilter: 'all' | 'high' | 'medium' | 'low'
  sortBy: 'score' | 'sentiment' | 'marketShare' | 'mentions'
  timeRange: '1h' | '6h' | '24h' | '7d' | '30d'
}

interface MetricCard {
  title: string
  value: string | number
  change?: number
  changeType?: 'increase' | 'decrease' | 'stable'
  icon: React.ComponentType<{ className?: string }>
  color: string
  description?: string
}

export function CompetitiveDashboard({
  brandName,
  focusTopic,
  competitors,
  userId,
  className,
  autoRefresh = false,
  refreshInterval = 300000, // 5 minutes
  onDataUpdate
}: CompetitiveDashboardProps) {
  const {
    data,
    chartData,
    loading,
    error,
    progress,
    analyzeCompetitors,
    getChartData,
    reset,
    retry
  } = useCompetitiveAnalysis()

  // Dashboard state
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeView, setActiveView] = useState<'overview' | 'charts' | 'insights' | 'recommendations'>('overview')
  const [filters, setFilters] = useState<DashboardFilters>({
    showMainBrand: true,
    selectedCompetitors: competitors,
    metricFilter: 'all',
    sortBy: 'score',
    timeRange: '24h'
  })
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())
  const [refreshTimer, setRefreshTimer] = useState<NodeJS.Timeout | null>(null)

  // Initialize analysis on mount
  useEffect(() => {
    if (brandName && focusTopic && competitors.length > 0) {
      handleInitialAnalysis()
    }
  }, [brandName, focusTopic, competitors])

  // Auto-refresh setup
  useEffect(() => {
    if (autoRefresh && data) {
      const timer = setInterval(() => {
        handleRefresh()
      }, refreshInterval)
      
      setRefreshTimer(timer)
      
      return () => {
        if (timer) clearInterval(timer)
      }
    }
    
    return () => {
      if (refreshTimer) clearInterval(refreshTimer)
    }
  }, [autoRefresh, refreshInterval, data])

  // Handle data updates
  useEffect(() => {
    if (data && onDataUpdate) {
      onDataUpdate(data)
    }
  }, [data, onDataUpdate])

  const handleInitialAnalysis = useCallback(async () => {
    try {
      await analyzeCompetitors({
        brand_name: brandName,
        focus_topic: focusTopic,
        competitors: competitors
      })
      
      await getChartData(brandName, focusTopic, competitors, userId)
      setLastRefresh(new Date())
    } catch (error) {
      // Initial analysis failed
    }
  }, [brandName, focusTopic, competitors, userId, analyzeCompetitors, getChartData])

  const handleRefresh = useCallback(async () => {
    if (!loading) {
      await handleInitialAnalysis()
    }
  }, [handleInitialAnalysis, loading])

  // Calculate key metrics
  const keyMetrics = useMemo((): MetricCard[] => {
    if (!data) return []

    const mainBrandRank = data.competitors
      .concat([{
        competitor_name: data.brand_name,
        overall_score: data.market_position.market_share_estimate * 10, // Convert to score-like metric
        sentiment_score: 0.8, // Placeholder
        mention_count: 1000, // Placeholder
        market_share_percentage: data.market_position.market_share_estimate,
        topic_relevance_score: data.market_position.topic_relevance_score,
        competitive_strengths: data.competitive_advantages,
        competitive_weaknesses: data.competitive_gaps,
        key_differentiators: []
      }])
      .sort((a, b) => b.overall_score - a.overall_score)
      .findIndex(comp => comp.competitor_name === data.brand_name) + 1

    const totalMentions = data.competitors.reduce((sum, comp) => sum + comp.mention_count, 0)
    const avgSentiment = data.competitors.reduce((sum, comp) => sum + comp.sentiment_score, 0) / data.competitors.length

    return [
      {
        title: 'Market Position',
        value: `#${mainBrandRank}`,
        changeType: mainBrandRank <= 3 ? 'increase' : 'decrease',
        icon: Trophy,
        color: mainBrandRank === 1 ? 'text-yellow-500' : mainBrandRank <= 3 ? 'text-gray-400' : 'text-gray-300',
        description: `Ranked ${mainBrandRank} out of ${data.competitors.length + 1} brands`
      },
      {
        title: 'Market Share',
        value: `${data.market_position.market_share_estimate.toFixed(1)}%`,
        change: 2.3, // Mock change data
        changeType: 'increase',
        icon: Target,
        color: 'text-blue-500',
        description: 'Estimated market presence'
      },
      {
        title: 'Topic Authority',
        value: `${(data.market_position.topic_relevance_score * 100).toFixed(0)}%`,
        change: 5.1, // Mock change data
        changeType: 'increase',
        icon: Brain,
        color: 'text-purple-500',
        description: `Authority in ${focusTopic}`
      },
      {
        title: 'Competitive Score',
        value: Math.round(data.market_position.market_share_estimate * 10),
        change: -1.2, // Mock change data
        changeType: 'decrease',
        icon: BarChart3,
        color: 'text-green-500',
        description: 'Overall competitive performance'
      },
      {
        title: 'Total Mentions',
        value: totalMentions.toLocaleString(),
        change: 12.5, // Mock change data
        changeType: 'increase',
        icon: Activity,
        color: 'text-orange-500',
        description: 'Across all competitors'
      },
      {
        title: 'Avg Sentiment',
        value: `${(avgSentiment * 100).toFixed(0)}%`,
        change: 3.7, // Mock change data
        changeType: 'increase',
        icon: TrendingUp,
        color: 'text-indigo-500',
        description: 'Market sentiment average'
      }
    ]
  }, [data, focusTopic])

  // Filter competitors based on current filters
  const filteredCompetitors = useMemo(() => {
    if (!data) return []

    let filtered = [...data.competitors]

    // Apply metric filter
    if (filters.metricFilter !== 'all') {
      filtered = filtered.filter(comp => {
        const score = comp.overall_score
        switch (filters.metricFilter) {
          case 'high': return score >= 70
          case 'medium': return score >= 40 && score < 70
          case 'low': return score < 40
          default: return true
        }
      })
    }

    // Apply competitor selection filter
    filtered = filtered.filter(comp => 
      filters.selectedCompetitors.includes(comp.competitor_name)
    )

    // Sort competitors
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'sentiment': return b.sentiment_score - a.sentiment_score
        case 'marketShare': return b.market_share_percentage - a.market_share_percentage
        case 'mentions': return b.mention_count - a.mention_count
        case 'score':
        default: return b.overall_score - a.overall_score
      }
    })

    return filtered
  }, [data, filters])

  // Render metric card with trend indicator
  const renderMetricCard = (metric: MetricCard, index: number) => (
    <Card key={index} className="relative overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              {metric.title}
            </p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">
                {metric.value}
              </p>
              {metric.change !== undefined && (
                <div className={cn(
                  "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                  metric.changeType === 'increase' && "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
                  metric.changeType === 'decrease' && "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
                  metric.changeType === 'stable' && "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400"
                )}>
                  {metric.changeType === 'increase' && <ArrowUp className="h-3 w-3" />}
                  {metric.changeType === 'decrease' && <ArrowDown className="h-3 w-3" />}
                  {metric.changeType === 'stable' && <Minus className="h-3 w-3" />}
                  {Math.abs(metric.change).toFixed(1)}%
                </div>
              )}
            </div>
            {metric.description && (
              <p className="text-xs text-muted-foreground">
                {metric.description}
              </p>
            )}
          </div>
          <metric.icon className={cn("h-8 w-8", metric.color)} />
        </div>
      </CardContent>
    </Card>
  )

  // Render competitor summary card
  const renderCompetitorCard = (competitor: CompetitorAnalysisData, index: number) => (
    <Card key={competitor.competitor_name} className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{competitor.competitor_name}</CardTitle>
          <Badge variant={
            competitor.overall_score >= 80 ? 'default' : 
            competitor.overall_score >= 60 ? 'secondary' : 'outline'
          }>
            {competitor.overall_score}/100
          </Badge>
        </div>
        <CardDescription>
          Market Share: {competitor.market_share_percentage.toFixed(1)}% • 
          Sentiment: {(competitor.sentiment_score * 100).toFixed(0)}%
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">Mentions:</span>
            <div className="mt-1">{competitor.mention_count.toLocaleString()}</div>
          </div>
          <div>
            <span className="font-medium">Topic Relevance:</span>
            <div className="mt-1">{(competitor.topic_relevance_score * 100).toFixed(0)}%</div>
          </div>
        </div>

        {competitor.competitive_strengths.length > 0 && (
          <div>
            <h4 className="font-medium text-sm text-green-700 dark:text-green-300 mb-2">
              Top Strengths
            </h4>
            <div className="flex flex-wrap gap-1">
              {competitor.competitive_strengths.slice(0, 2).map((strength, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {strength}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )

  // Render recommendations with priority indicators
  const renderRecommendation = (rec: CompetitiveRecommendation, index: number) => (
    <Card key={rec.recommendation_id} className="relative">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-base pr-4">{rec.title}</h3>
            <div className="flex gap-2">
              <Badge variant={
                rec.priority === 'high' ? 'default' : 
                rec.priority === 'medium' ? 'secondary' : 'outline'
              }>
                {rec.priority}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {rec.category}
              </Badge>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground leading-relaxed">
            {rec.description}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="font-medium">Impact:</span>
              <p className="text-muted-foreground mt-1">{rec.expected_impact}</p>
            </div>
            <div>
              <span className="font-medium">Timeline:</span>
              <p className="text-muted-foreground mt-1">
                {rec.implementation_effort} effort • {rec.timeline}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  // Show loading state
  if (loading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Competitive Dashboard</h2>
            <p className="text-muted-foreground">
              Analyzing {brandName} vs {competitors.length} competitors in {focusTopic}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 animate-spin" />
            {progress > 0 && `${progress}% complete`}
          </div>
        </div>
        <CompetitiveLoadingSkeleton variant="dashboard" showProgress={true} />
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Competitive Dashboard</h2>
            <p className="text-muted-foreground">
              {brandName} vs {competitors.length} competitors in {focusTopic}
            </p>
          </div>
        </div>
        <CompetitiveErrorState
          error={error}
          onRetry={retry}
          onReset={reset}
          showDetails={true}
        />
      </div>
    )
  }

  // Show empty state
  if (!data) {
    return (
      <div className={cn("space-y-6", className)}>
        <Card>
          <CardContent className="p-12 text-center">
            <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Analysis Data</h3>
            <p className="text-muted-foreground mb-4">
              Start by analyzing your competitive landscape
            </p>
            <Button onClick={handleInitialAnalysis}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Start Analysis
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Dashboard Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-500" />
            Competitive Dashboard
          </h2>
          <p className="text-muted-foreground">
            {brandName} vs {competitors.length} competitors in {focusTopic}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="text-xs text-muted-foreground">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <Minimize2 className="h-4 w-4 mr-2" />
            ) : (
              <Maximize2 className="h-4 w-4 mr-2" />
            )}
            {isExpanded ? 'Collapse' : 'Expand'}
          </Button>
        </div>
      </div>

      {/* View Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'charts', label: 'Charts & Analytics', icon: PieChartIcon },
              { id: 'insights', label: 'Key Insights', icon: Zap },
              { id: 'recommendations', label: 'Recommendations', icon: TrendingUp }
            ].map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeView === view.id 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted hover:bg-muted/80"
                )}
              >
                <view.icon className="h-4 w-4" />
                {view.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Grid */}
      {(activeView === 'overview' || isExpanded) && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {keyMetrics.map((metric, index) => renderMetricCard(metric, index))}
        </div>
      )}

      {/* Main Content Area */}
      {activeView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Market Position Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Market Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                    {data.market_position.market_position.charAt(0).toUpperCase() + 
                     data.market_position.market_position.slice(1)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {data.market_position.positioning_summary}
                  </p>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-xl font-bold text-green-600 dark:text-green-400">
                      {data.market_position.market_share_estimate.toFixed(1)}%
                    </div>
                    <div className="text-muted-foreground">Market Share</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                      {(data.market_position.topic_relevance_score * 100).toFixed(0)}%
                    </div>
                    <div className="text-muted-foreground">Topic Authority</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Competitive Advantages & Gaps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Competitive Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm text-green-700 dark:text-green-300 mb-2">
                    Advantages ({data.competitive_advantages.length})
                  </h4>
                  <div className="space-y-1">
                    {data.competitive_advantages.slice(0, 3).map((advantage, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{advantage}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium text-sm text-red-700 dark:text-red-300 mb-2">
                    Gaps ({data.competitive_gaps.length})
                  </h4>
                  <div className="space-y-1">
                    {data.competitive_gaps.slice(0, 3).map((gap, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <AlertCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                        <span>{gap}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts View */}
      {activeView === 'charts' && chartData && (
        <CompetitiveAnalysisCharts
          data={{
            mainBrand: {
              name: chartData.mainBrand.name,
              overallScore: chartData.mainBrand.overallScore,
              sentimentScore: chartData.mainBrand.sentimentScore,
              mentionCount: chartData.mainBrand.mentionCount,
              marketShare: chartData.mainBrand.marketShare,
              topicRelevance: chartData.mainBrand.topicRelevance,
              isMainBrand: true
            },
            competitors: chartData.competitors.map(comp => ({
              name: comp.name,
              overallScore: comp.overallScore,
              sentimentScore: comp.sentimentScore,
              mentionCount: comp.mentionCount,
              marketShare: comp.marketShare,
              topicRelevance: comp.topicRelevance,
              isMainBrand: false
            })),
            focusTopic: chartData.focusTopic,
            insights: chartData.insights,
            recommendations: chartData.recommendations.map(rec => rec.title)
          }}
        />
      )}

      {/* Insights View */}
      {activeView === 'insights' && (
        <div className="space-y-6">
          {/* Key Insights */}
          {data.insights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Key Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <Zap className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{insight}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Top Competitors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-orange-500" />
                Top Competitors
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCompetitors.slice(0, 4).map((competitor, index) => 
                  renderCompetitorCard(competitor, index)
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recommendations View */}
      {activeView === 'recommendations' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              Strategic Recommendations
            </CardTitle>
            <CardDescription>
              Actionable insights to improve your competitive position
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.recommendations.map((rec, index) => renderRecommendation(rec, index))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Metadata */}
      {(activeView === 'overview' || isExpanded) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Analysis Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Processing Time:</span>
                <div>{data.cost_metrics.processing_time_seconds}s</div>
              </div>
              <div>
                <span className="font-medium">API Calls:</span>
                <div>{data.cost_metrics.api_calls}</div>
              </div>
              <div>
                <span className="font-medium">Tokens Used:</span>
                <div>{data.cost_metrics.tokens_used.toLocaleString()}</div>
              </div>
              <div>
                <span className="font-medium">Estimated Cost:</span>
                <div>${data.cost_metrics.estimated_cost_usd.toFixed(4)}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default CompetitiveDashboard