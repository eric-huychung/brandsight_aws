"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Activity,
  TrendingUp,
  BarChart3,
  Clock,
  Zap,
  Target,
  Calendar,
  AlertTriangle,
  Lightbulb,
  RefreshCw,
  Download,
  Settings
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useEffect, useMemo } from "react"

// Import trend visualization components
import CompetitiveTrendChart from "@/components/ui/competitive-trend-chart"
import CompetitiveTrendIndicators from "@/components/ui/competitive-trend-indicators"
import CompetitiveHistoricalComparison from "@/components/ui/competitive-historical-comparison"
import CompetitiveTrendPredictions from "@/components/ui/competitive-trend-predictions"

// Import types
import type {
  CompetitiveTrendData,
  TrendDataPoint,
  TrendPrediction,
  TrendAnomaly
} from "@/components/ui/competitive-trend-chart"

import type {
  TrendIndicatorData
} from "@/components/ui/competitive-trend-indicators"

import type {
  HistoricalDataPoint as HistoricalComparisonDataPoint,
  ComparisonPeriod
} from "@/components/ui/competitive-historical-comparison"

import type {
  PredictionDataPoint,
  HistoricalDataPoint as PredictionHistoricalDataPoint,
  RiskFactor,
  Opportunity
} from "@/components/ui/competitive-trend-predictions"

export interface CompetitiveTrendVisualizationData {
  brand_name: string
  focus_topic: string
  competitors: string[]
  analysis_period: {
    start_date: string
    end_date: string
  }
  trend_data: CompetitiveTrendData[]
  trend_indicators: TrendIndicatorData[]
  historical_data: HistoricalComparisonDataPoint[]
  comparison_periods: ComparisonPeriod[]
  predictions: PredictionDataPoint[]
  prediction_historical: PredictionHistoricalDataPoint[]
  risk_factors: RiskFactor[]
  opportunities: Opportunity[]
  insights: string[]
  market_summary: string
}

interface CompetitiveTrendVisualizationProps {
  data: CompetitiveTrendVisualizationData
  className?: string
  defaultTab?: string
  showPredictions?: boolean
  showRiskFactors?: boolean
  onRefresh?: () => void
  onExport?: (format: 'pdf' | 'csv' | 'png') => void
  onSettingsChange?: (settings: any) => void
}

export default function CompetitiveTrendVisualization({
  data,
  className,
  defaultTab = "overview",
  showPredictions = true,
  showRiskFactors = true,
  onRefresh,
  onExport,
  onSettingsChange
}: CompetitiveTrendVisualizationProps) {
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const totalMetrics = new Set(data.trend_data.map(t => t.metric_name)).size
    const totalBrands = new Set([data.brand_name, ...data.competitors]).size
    const totalPredictions = data.predictions.length
    const avgConfidence = data.predictions.length > 0 
      ? data.predictions.reduce((sum, p) => sum + p.confidence_level, 0) / data.predictions.length
      : 0

    const trendDirections = data.trend_data.reduce((acc, trend) => {
      acc[trend.trend_direction] = (acc[trend.trend_direction] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      totalMetrics,
      totalBrands,
      totalPredictions,
      avgConfidence,
      trendDirections,
      analysisTimespan: Math.ceil(
        (new Date(data.analysis_period.end_date).getTime() - 
         new Date(data.analysis_period.start_date).getTime()) / 
        (1000 * 60 * 60 * 24)
      )
    }
  }, [data])

  // Handle refresh
  const handleRefresh = async () => {
    if (!onRefresh) return
    
    setIsLoading(true)
    try {
      await onRefresh()
      setLastUpdated(new Date())
    } finally {
      setIsLoading(false)
    }
  }

  // Handle export
  const handleExport = (format: 'pdf' | 'csv' | 'png') => {
    onExport?.(format)
  }

  if (!data.trend_data.length && !data.predictions.length) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No trend data available</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={cn("w-4 h-4 mr-2", isLoading && "animate-spin")} />
              {isLoading ? "Loading..." : "Refresh Data"}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-6 h-6" />
                Competitive Trend Analysis
                <Badge variant="outline" className="ml-2">
                  {data.focus_topic}
                </Badge>
              </CardTitle>
              <CardDescription>
                Comprehensive trend analysis for {data.brand_name} vs {data.competitors.length} competitors
                <span className="ml-2 text-xs">
                  Last updated: {lastUpdated.toLocaleString()}
                </span>
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
              >
                <RefreshCw className={cn("w-4 h-4 mr-2", isLoading && "animate-spin")} />
                Refresh
              </Button>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('pdf')}
                >
                  <Download className="w-4 h-4 mr-1" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport('csv')}
                >
                  <Download className="w-4 h-4 mr-1" />
                  CSV
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{summaryStats.totalMetrics}</p>
            <p className="text-xs text-muted-foreground">Metrics Tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <BarChart3 className="w-6 h-6 text-green-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{summaryStats.totalBrands}</p>
            <p className="text-xs text-muted-foreground">Brands Analyzed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{summaryStats.analysisTimespan}</p>
            <p className="text-xs text-muted-foreground">Days Analyzed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Zap className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{summaryStats.totalPredictions}</p>
            <p className="text-xs text-muted-foreground">Predictions</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{summaryStats.trendDirections.increasing || 0}</p>
            <p className="text-xs text-muted-foreground">Increasing Trends</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <Activity className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold">{(summaryStats.avgConfidence * 100).toFixed(0)}%</p>
            <p className="text-xs text-muted-foreground">Avg Confidence</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="indicators" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Indicators
          </TabsTrigger>
          <TabsTrigger value="comparison" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Historical
          </TabsTrigger>
          <TabsTrigger value="predictions" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Predictions
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <CompetitiveTrendChart
            trendData={data.trend_data}
            showPredictions={showPredictions}
            showAnomalies={true}
            showConfidenceInterval={true}
            timeRange={{
              start: data.analysis_period.start_date,
              end: data.analysis_period.end_date
            }}
          />

          {/* Market Summary */}
          {data.market_summary && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Market Trend Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{data.market_summary}</p>
              </CardContent>
            </Card>
          )}

          {/* Key Insights */}
          {data.insights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Key Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {data.insights.map((insight, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Indicators Tab */}
        <TabsContent value="indicators" className="space-y-6">
          <CompetitiveTrendIndicators
            indicators={data.trend_indicators}
            showConfidence={true}
            groupBy="brand"
          />
        </TabsContent>

        {/* Historical Comparison Tab */}
        <TabsContent value="comparison" className="space-y-6">
          <CompetitiveHistoricalComparison
            historicalData={data.historical_data}
            comparisonPeriods={data.comparison_periods}
          />
        </TabsContent>

        {/* Predictions Tab */}
        <TabsContent value="predictions" className="space-y-6">
          <CompetitiveTrendPredictions
            historicalData={data.prediction_historical}
            predictions={data.predictions}
            riskFactors={data.risk_factors}
            opportunities={data.opportunities}
            showConfidenceIntervals={true}
            showRiskFactors={showRiskFactors}
          />
        </TabsContent>
      </Tabs>

      {/* Risk Factors Alert (if any high-impact risks) */}
      {showRiskFactors && data.risk_factors.some(r => r.impact === 'high') && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertTriangle className="w-5 h-5" />
              High-Impact Risk Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.risk_factors
                .filter(r => r.impact === 'high')
                .slice(0, 3)
                .map((risk, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium">{risk.factor}</span>
                      <span className="text-orange-700 ml-2">
                        ({(risk.probability * 100).toFixed(0)}% probability)
                      </span>
                      <p className="text-orange-600 mt-1">{risk.description}</p>
                    </div>
                  </div>
                ))}
              {data.risk_factors.filter(r => r.impact === 'high').length > 3 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('predictions')}
                  className="mt-2"
                >
                  View All Risk Factors
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Opportunities Highlight (if any high-potential opportunities) */}
      {data.opportunities.some(o => o.potential === 'high') && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <Lightbulb className="w-5 h-5" />
              High-Potential Opportunities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.opportunities
                .filter(o => o.potential === 'high')
                .slice(0, 2)
                .map((opportunity, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <Lightbulb className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium">{opportunity.opportunity}</span>
                      <span className="text-green-700 ml-2">({opportunity.timeframe})</span>
                      <p className="text-green-600 mt-1">{opportunity.description}</p>
                    </div>
                  </div>
                ))}
              {data.opportunities.filter(o => o.potential === 'high').length > 2 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('predictions')}
                  className="mt-2"
                >
                  View All Opportunities
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}