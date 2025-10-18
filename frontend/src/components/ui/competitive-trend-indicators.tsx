"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Activity,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Zap,
  Target,
  BarChart3,
  Calendar,
  Info
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

export interface TrendIndicatorData {
  brand_name: string
  metric_name: string
  current_value: number
  previous_value: number
  percent_change: number
  trend_direction: 'increasing' | 'decreasing' | 'stable' | 'volatile'
  trend_strength: number
  period: string
  isMainBrand?: boolean
  confidence?: number
}

interface CompetitiveTrendIndicatorsProps {
  indicators: TrendIndicatorData[]
  className?: string
  showConfidence?: boolean
  groupBy?: 'brand' | 'metric'
  onIndicatorClick?: (indicator: TrendIndicatorData) => void
}

const TREND_ICONS = {
  increasing: TrendingUp,
  decreasing: TrendingDown,
  stable: Minus,
  volatile: Activity
}

const TREND_COLORS = {
  increasing: {
    icon: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200"
  },
  decreasing: {
    icon: "text-red-600", 
    bg: "bg-red-50",
    border: "border-red-200"
  },
  stable: {
    icon: "text-gray-600",
    bg: "bg-gray-50", 
    border: "border-gray-200"
  },
  volatile: {
    icon: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-200"
  }
}

const CHANGE_COLORS = {
  positive: "text-green-600",
  negative: "text-red-600",
  neutral: "text-gray-600"
}

function getChangeColor(change: number): keyof typeof CHANGE_COLORS {
  if (change > 0) return 'positive'
  if (change < 0) return 'negative'
  return 'neutral'
}

function getChangeIcon(change: number) {
  if (change > 0) return ArrowUp
  if (change < 0) return ArrowDown
  return ArrowRight
}

function formatPercentChange(change: number): string {
  const sign = change > 0 ? '+' : ''
  return `${sign}${change.toFixed(1)}%`
}

function formatValue(value: number, metric: string): string {
  if (metric.includes('percentage') || metric.includes('score')) {
    return `${value.toFixed(1)}%`
  }
  if (metric.includes('count')) {
    return value.toLocaleString()
  }
  return value.toFixed(1)
}

function getTrendStrengthLabel(strength: number): string {
  if (strength >= 0.8) return 'Very Strong'
  if (strength >= 0.6) return 'Strong'
  if (strength >= 0.4) return 'Moderate'
  if (strength >= 0.2) return 'Weak'
  return 'Very Weak'
}

export default function CompetitiveTrendIndicators({
  indicators,
  className,
  showConfidence = true,
  groupBy = 'brand',
  onIndicatorClick
}: CompetitiveTrendIndicatorsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('')
  const [sortBy, setSortBy] = useState<'change' | 'strength' | 'value'>('change')

  // Get unique periods
  const periods = Array.from(new Set(indicators.map(i => i.period))).sort()
  const activePeriod = selectedPeriod || periods[0] || ''

  // Filter indicators by selected period
  const filteredIndicators = indicators.filter(i => i.period === activePeriod)

  // Group indicators
  const groupedIndicators = groupBy === 'brand' 
    ? groupByBrand(filteredIndicators)
    : groupByMetric(filteredIndicators)

  // Sort indicators within groups
  const sortedGroups = Object.entries(groupedIndicators).map(([key, items]) => {
    const sortedItems = [...items].sort((a, b) => {
      switch (sortBy) {
        case 'change':
          return Math.abs(b.percent_change) - Math.abs(a.percent_change)
        case 'strength':
          return b.trend_strength - a.trend_strength
        case 'value':
          return b.current_value - a.current_value
        default:
          return 0
      }
    })
    return [key, sortedItems] as [string, TrendIndicatorData[]]
  })

  if (!indicators.length) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-32">
          <div className="text-center">
            <BarChart3 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No trend indicators available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Period Selector */}
            {periods.length > 1 && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">Period:</span>
                <div className="flex gap-1">
                  {periods.map(period => (
                    <Button
                      key={period}
                      variant={activePeriod === period ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedPeriod(period)}
                      className="text-xs"
                    >
                      {period}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Sort Options */}
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span className="text-sm font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-xs border rounded px-2 py-1 bg-background"
              >
                <option value="change">% Change</option>
                <option value="strength">Trend Strength</option>
                <option value="value">Current Value</option>
              </select>
            </div>

            {/* Group Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Group by:</span>
              <div className="flex gap-1">
                <Button
                  variant={groupBy === 'brand' ? "default" : "outline"}
                  size="sm"
                  onClick={() => {/* This would be controlled by parent */}}
                  className="text-xs"
                >
                  Brand
                </Button>
                <Button
                  variant={groupBy === 'metric' ? "default" : "outline"}
                  size="sm"
                  onClick={() => {/* This would be controlled by parent */}}
                  className="text-xs"
                >
                  Metric
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trend Indicators */}
      <div className="space-y-6">
        {sortedGroups.map(([groupKey, groupIndicators]) => (
          <Card key={groupKey}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                {groupBy === 'brand' ? (
                  <>
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    {groupKey}
                    {groupIndicators[0]?.isMainBrand && (
                      <Badge variant="outline" className="text-xs">Your Brand</Badge>
                    )}
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4" />
                    {groupKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </>
                )}
              </CardTitle>
              <CardDescription>
                {groupBy === 'brand' 
                  ? `${groupIndicators.length} metrics tracked`
                  : `${groupIndicators.length} brands compared`
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupIndicators.map((indicator, index) => {
                  const TrendIcon = TREND_ICONS[indicator.trend_direction]
                  const trendColors = TREND_COLORS[indicator.trend_direction]
                  const changeColor = getChangeColor(indicator.percent_change)
                  const ChangeIcon = getChangeIcon(indicator.percent_change)

                  return (
                    <div
                      key={`${indicator.brand_name}-${indicator.metric_name}`}
                      className={cn(
                        "p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer hover:shadow-md",
                        trendColors.bg,
                        trendColors.border,
                        indicator.isMainBrand && "ring-2 ring-primary/20"
                      )}
                      onClick={() => onIndicatorClick?.(indicator)}
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <TrendIcon className={cn("w-4 h-4", trendColors.icon)} />
                          <span className="text-sm font-medium">
                            {groupBy === 'brand' 
                              ? indicator.metric_name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                              : indicator.brand_name
                            }
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {getTrendStrengthLabel(indicator.trend_strength)}
                        </Badge>
                      </div>

                      {/* Current Value */}
                      <div className="mb-3">
                        <p className="text-2xl font-bold">
                          {formatValue(indicator.current_value, indicator.metric_name)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Previous: {formatValue(indicator.previous_value, indicator.metric_name)}
                        </p>
                      </div>

                      {/* Change Indicator */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <ChangeIcon className={cn("w-4 h-4", CHANGE_COLORS[changeColor])} />
                          <span className={cn("font-semibold", CHANGE_COLORS[changeColor])}>
                            {formatPercentChange(indicator.percent_change)}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          vs {indicator.period}
                        </span>
                      </div>

                      {/* Trend Strength Bar */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                          <span>Trend Strength</span>
                          <span>{(indicator.trend_strength * 100).toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className={cn(
                              "rounded-full h-2 transition-all duration-300",
                              indicator.trend_direction === 'increasing' && "bg-green-500",
                              indicator.trend_direction === 'decreasing' && "bg-red-500",
                              indicator.trend_direction === 'stable' && "bg-gray-500",
                              indicator.trend_direction === 'volatile' && "bg-orange-500"
                            )}
                            style={{ width: `${indicator.trend_strength * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Confidence Score */}
                      {showConfidence && indicator.confidence !== undefined && (
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Confidence</span>
                          <div className="flex items-center gap-1">
                            <Zap className="w-3 h-3 text-blue-500" />
                            <span className="font-medium">{(indicator.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            Trend Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium">Increasing</span>
              </div>
              <p className="text-2xl font-bold text-green-600">
                {filteredIndicators.filter(i => i.trend_direction === 'increasing').length}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium">Decreasing</span>
              </div>
              <p className="text-2xl font-bold text-red-600">
                {filteredIndicators.filter(i => i.trend_direction === 'decreasing').length}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Minus className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium">Stable</span>
              </div>
              <p className="text-2xl font-bold text-gray-600">
                {filteredIndicators.filter(i => i.trend_direction === 'stable').length}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Activity className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium">Volatile</span>
              </div>
              <p className="text-2xl font-bold text-orange-600">
                {filteredIndicators.filter(i => i.trend_direction === 'volatile').length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Helper functions
function groupByBrand(indicators: TrendIndicatorData[]): Record<string, TrendIndicatorData[]> {
  return indicators.reduce((groups, indicator) => {
    const key = indicator.brand_name
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(indicator)
    return groups
  }, {} as Record<string, TrendIndicatorData[]>)
}

function groupByMetric(indicators: TrendIndicatorData[]): Record<string, TrendIndicatorData[]> {
  return indicators.reduce((groups, indicator) => {
    const key = indicator.metric_name
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(indicator)
    return groups
  }, {} as Record<string, TrendIndicatorData[]>)
}