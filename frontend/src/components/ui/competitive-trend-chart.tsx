"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  ReferenceLine,
  Area,
  AreaChart,
  Legend
} from "recharts"
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Activity,
  AlertTriangle,
  Info,
  Calendar,
  Target,
  Zap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useMemo } from "react"

export interface TrendDataPoint {
  date: string
  timestamp: string
  [key: string]: string | number
}

export interface TrendPrediction {
  date: string
  timestamp: string
  predicted_value: number
  confidence_lower: number
  confidence_upper: number
  method: string
}

export interface TrendAnomaly {
  date: string
  timestamp: string
  expected: number
  actual: number
  type: 'spike' | 'drop' | 'outlier'
  description: string
}

export interface CompetitiveTrendData {
  metric_name: string
  brand_name: string
  data: TrendDataPoint[]
  trend_direction: 'increasing' | 'decreasing' | 'stable' | 'volatile'
  trend_strength: number
  predictions?: TrendPrediction[]
  anomalies?: TrendAnomaly[]
  isMainBrand?: boolean
}

interface CompetitiveTrendChartProps {
  trendData: CompetitiveTrendData[]
  className?: string
  showPredictions?: boolean
  showAnomalies?: boolean
  showConfidenceInterval?: boolean
  timeRange?: {
    start: string
    end: string
  }
  onDataPointClick?: (dataPoint: any, trend: CompetitiveTrendData) => void
}

const CHART_COLORS = [
  "#3b82f6", // Blue - Main brand
  "#ef4444", // Red
  "#10b981", // Green  
  "#f59e0b", // Amber
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#f97316", // Orange
  "#84cc16", // Lime
]

const TREND_ICONS = {
  increasing: TrendingUp,
  decreasing: TrendingDown,
  stable: Minus,
  volatile: Activity
}

const TREND_COLORS = {
  increasing: "text-green-600",
  decreasing: "text-red-600", 
  stable: "text-gray-600",
  volatile: "text-orange-600"
}

export default function CompetitiveTrendChart({
  trendData,
  className,
  showPredictions = true,
  showAnomalies = true,
  showConfidenceInterval = true,
  timeRange,
  onDataPointClick
}: CompetitiveTrendChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<string>('')
  const [hoveredPoint, setHoveredPoint] = useState<any>(null)

  // Get unique metrics from trend data
  const metrics = useMemo(() => {
    const uniqueMetrics = Array.from(new Set(trendData.map(t => t.metric_name)))
    if (!selectedMetric && uniqueMetrics.length > 0) {
      setSelectedMetric(uniqueMetrics[0])
    }
    return uniqueMetrics
  }, [trendData, selectedMetric])

  // Filter data for selected metric
  const filteredTrendData = useMemo(() => {
    return trendData.filter(t => t.metric_name === selectedMetric)
  }, [trendData, selectedMetric])

  // Prepare chart data by combining all brands for the selected metric
  const chartData = useMemo(() => {
    if (!filteredTrendData.length) return []

    // Get all unique timestamps
    const allTimestamps = new Set<string>()
    filteredTrendData.forEach(trend => {
      trend.data.forEach(point => {
        allTimestamps.add(point.timestamp)
      })
    })

    // Sort timestamps
    const sortedTimestamps = Array.from(allTimestamps).sort()

    // Create combined data points
    return sortedTimestamps.map(timestamp => {
      const dataPoint: any = {
        timestamp,
        date: new Date(timestamp).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })
      }

      // Add data for each brand
      filteredTrendData.forEach((trend, index) => {
        const point = trend.data.find(p => p.timestamp === timestamp)
        if (point) {
          const key = trend.brand_name
          dataPoint[key] = typeof point[selectedMetric] === 'number' 
            ? point[selectedMetric] 
            : point.value || 0
          
          // Add metadata
          dataPoint[`${key}_trend`] = trend.trend_direction
          dataPoint[`${key}_strength`] = trend.trend_strength
          dataPoint[`${key}_isMainBrand`] = trend.isMainBrand
        }
      })

      return dataPoint
    })
  }, [filteredTrendData, selectedMetric])

  // Prepare prediction data
  const predictionData = useMemo(() => {
    if (!showPredictions || !filteredTrendData.length) return []

    const predictions: any[] = []
    filteredTrendData.forEach(trend => {
      if (trend.predictions) {
        trend.predictions.forEach(pred => {
          const existing = predictions.find(p => p.timestamp === pred.timestamp)
          if (existing) {
            existing[trend.brand_name] = pred.predicted_value
            existing[`${trend.brand_name}_lower`] = pred.confidence_lower
            existing[`${trend.brand_name}_upper`] = pred.confidence_upper
          } else {
            predictions.push({
              timestamp: pred.timestamp,
              date: new Date(pred.timestamp).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
              }),
              [trend.brand_name]: pred.predicted_value,
              [`${trend.brand_name}_lower`]: pred.confidence_lower,
              [`${trend.brand_name}_upper`]: pred.confidence_upper,
              isPrediction: true
            })
          }
        })
      }
    })

    return predictions.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }, [filteredTrendData, showPredictions])

  // Combine historical and prediction data
  const combinedData = useMemo(() => {
    return [...chartData, ...predictionData]
  }, [chartData, predictionData])

  // Get anomalies for selected metric
  const anomalies = useMemo(() => {
    if (!showAnomalies) return []
    
    const allAnomalies: (TrendAnomaly & { brand_name: string })[] = []
    filteredTrendData.forEach(trend => {
      if (trend.anomalies) {
        trend.anomalies.forEach(anomaly => {
          allAnomalies.push({
            ...anomaly,
            brand_name: trend.brand_name
          })
        })
      }
    })
    
    return allAnomalies
  }, [filteredTrendData, showAnomalies])

  // Calculate trend indicators for each brand
  const trendIndicators = useMemo(() => {
    return filteredTrendData.map((trend, index) => {
      const TrendIcon = TREND_ICONS[trend.trend_direction]
      const trendColor = TREND_COLORS[trend.trend_direction]
      
      // Calculate percentage change
      const firstValue = Number(trend.data[0]?.value) || 0
      const lastValue = Number(trend.data[trend.data.length - 1]?.value) || 0
      const percentChange = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0

      return {
        brand_name: trend.brand_name,
        trend_direction: trend.trend_direction,
        trend_strength: trend.trend_strength,
        percent_change: percentChange,
        icon: TrendIcon,
        color: trendColor,
        isMainBrand: trend.isMainBrand,
        chartColor: CHART_COLORS[index % CHART_COLORS.length]
      }
    })
  }, [filteredTrendData])

  // Custom tooltip
  const renderTooltip = (props: any) => {
    const { active, payload, label } = props
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload
    const isPrediction = data.isPrediction

    return (
      <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[280px]">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <h4 className="font-semibold">
            {label}
            {isPrediction && (
              <Badge variant="outline" className="ml-2 text-xs">
                Prediction
              </Badge>
            )}
          </h4>
        </div>
        
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => {
            const brandName = entry.dataKey
            const indicator = trendIndicators.find(t => t.brand_name === brandName)
            
            if (!indicator) return null

            return (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className={cn(
                    "text-sm",
                    indicator.isMainBrand && "font-semibold text-primary"
                  )}>
                    {brandName}
                    {indicator.isMainBrand && (
                      <Badge variant="outline" className="ml-1 text-xs">Your Brand</Badge>
                    )}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
                  </p>
                  {!isPrediction && (
                    <div className="flex items-center gap-1">
                      <indicator.icon className={cn("w-3 h-3", indicator.color)} />
                      <span className={cn("text-xs", indicator.color)}>
                        {indicator.percent_change > 0 ? '+' : ''}{indicator.percent_change.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {isPrediction && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-muted-foreground">
              Confidence intervals shown as shaded areas
            </p>
          </div>
        )}

        {/* Show anomaly information if this point has anomalies */}
        {anomalies.some(a => a.timestamp === data.timestamp) && (
          <div className="mt-3 pt-3 border-t">
            <div className="flex items-center gap-1 text-orange-600">
              <AlertTriangle className="w-3 h-3" />
              <span className="text-xs font-medium">Anomaly Detected</span>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (!trendData.length) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No trend data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Metric Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4" />
            <span className="text-sm font-medium">Select Metric</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {metrics.map(metric => (
              <Button
                key={metric}
                variant={selectedMetric === metric ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedMetric(metric)}
                className="text-xs"
              >
                {metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Trend Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trendIndicators.map((indicator, index) => (
          <Card key={indicator.brand_name}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: indicator.chartColor }}
                  />
                  <span className={cn(
                    "text-sm font-medium",
                    indicator.isMainBrand && "text-primary"
                  )}>
                    {indicator.brand_name}
                    {indicator.isMainBrand && (
                      <Badge variant="outline" className="ml-1 text-xs">Your Brand</Badge>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <indicator.icon className={cn("w-4 h-4", indicator.color)} />
                  <span className={cn("text-sm font-medium", indicator.color)}>
                    {indicator.percent_change > 0 ? '+' : ''}{indicator.percent_change.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Trend Strength</span>
                  <span>{(indicator.trend_strength * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mt-1">
                  <div 
                    className="bg-primary rounded-full h-2 transition-all duration-300"
                    style={{ width: `${indicator.trend_strength * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Competitive Trend Analysis
            <Badge variant="outline" className="ml-2">
              {selectedMetric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Badge>
          </CardTitle>
          <CardDescription>
            Historical trends and predictions for {selectedMetric.replace(/_/g, ' ')}
            {timeRange && (
              <span className="ml-2">
                ({new Date(timeRange.start).toLocaleDateString()} - {new Date(timeRange.end).toLocaleDateString()})
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={combinedData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 12 }} />
                
                {/* Historical data lines */}
                {trendIndicators.map((indicator, index) => (
                  <Line
                    key={`historical-${indicator.brand_name}`}
                    type="monotone"
                    dataKey={indicator.brand_name}
                    stroke={indicator.chartColor}
                    strokeWidth={indicator.isMainBrand ? 3 : 2}
                    dot={{ 
                      fill: indicator.chartColor, 
                      strokeWidth: indicator.isMainBrand ? 2 : 1,
                      r: indicator.isMainBrand ? 4 : 3
                    }}
                    connectNulls={false}
                    className={cn(
                      "transition-all duration-200",
                      indicator.isMainBrand && "drop-shadow-sm"
                    )}
                  />
                ))}

                {/* Prediction lines (dashed) */}
                {showPredictions && trendIndicators.map((indicator, index) => (
                  <Line
                    key={`prediction-${indicator.brand_name}`}
                    type="monotone"
                    dataKey={indicator.brand_name}
                    stroke={indicator.chartColor}
                    strokeWidth={indicator.isMainBrand ? 2 : 1}
                    strokeDasharray="5 5"
                    dot={{ 
                      fill: indicator.chartColor, 
                      strokeWidth: 1,
                      r: 2,
                      opacity: 0.7
                    }}
                    connectNulls={false}
                    className="opacity-70"
                  />
                ))}

                {/* Anomaly markers */}
                {anomalies.map((anomaly, index) => (
                  <ReferenceLine
                    key={`anomaly-${index}`}
                    x={new Date(anomaly.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}
                    stroke="#f59e0b"
                    strokeDasharray="2 2"
                    className="opacity-60"
                  />
                ))}

                <ChartTooltip content={renderTooltip} />
                <Legend 
                  formatter={(value) => {
                    const indicator = trendIndicators.find(t => t.brand_name === value)
                    return (
                      <span className={cn(
                        indicator?.isMainBrand && "font-bold text-primary"
                      )}>
                        {value} {indicator?.isMainBrand && "(Your Brand)"}
                      </span>
                    )
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Confidence Interval Chart (if predictions are shown) */}
      {showPredictions && showConfidenceInterval && predictionData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Prediction Confidence Intervals
            </CardTitle>
            <CardDescription>
              Shaded areas represent prediction confidence ranges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={predictionData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  
                  {/* Confidence intervals as areas */}
                  {trendIndicators.map((indicator, index) => (
                    <Area
                      key={`confidence-${indicator.brand_name}`}
                      type="monotone"
                      dataKey={`${indicator.brand_name}_upper`}
                      stackId={indicator.brand_name}
                      stroke="none"
                      fill={indicator.chartColor}
                      fillOpacity={0.1}
                    />
                  ))}
                  
                  {trendIndicators.map((indicator, index) => (
                    <Area
                      key={`confidence-lower-${indicator.brand_name}`}
                      type="monotone"
                      dataKey={`${indicator.brand_name}_lower`}
                      stackId={indicator.brand_name}
                      stroke="none"
                      fill={indicator.chartColor}
                      fillOpacity={0.1}
                    />
                  ))}

                  {/* Prediction lines */}
                  {trendIndicators.map((indicator, index) => (
                    <Line
                      key={`prediction-line-${indicator.brand_name}`}
                      type="monotone"
                      dataKey={indicator.brand_name}
                      stroke={indicator.chartColor}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: indicator.chartColor, r: 3 }}
                    />
                  ))}

                  <ChartTooltip content={renderTooltip} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {/* Anomalies Summary */}
      {anomalies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Detected Anomalies
            </CardTitle>
            <CardDescription>
              Unusual patterns detected in the trend data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {anomalies.slice(0, 5).map((anomaly, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{anomaly.brand_name}</span>
                      <Badge variant="outline" className="text-xs">
                        {anomaly.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(anomaly.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {anomaly.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs">
                      <span>Expected: {anomaly.expected.toFixed(1)}</span>
                      <span>Actual: {anomaly.actual.toFixed(1)}</span>
                      <span className="text-orange-600">
                        Deviation: {Math.abs(anomaly.actual - anomaly.expected).toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {anomalies.length > 5 && (
                <div className="text-center">
                  <Button variant="outline" size="sm">
                    <Info className="w-4 h-4 mr-2" />
                    View {anomalies.length - 5} More Anomalies
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}