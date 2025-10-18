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
  Area,
  AreaChart,
  ReferenceLine,
  Legend,
  ComposedChart,
  Bar
} from "recharts"
import { 
  TrendingUp, 
  TrendingDown, 
  Zap,
  AlertTriangle,
  Target,
  Calendar,
  Activity,
  BarChart3,
  Eye,
  EyeOff,
  Info,
  Clock,
  Lightbulb
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useMemo } from "react"

export interface PredictionDataPoint {
  timestamp: string
  date: string
  brand_name: string
  metric_name: string
  predicted_value: number
  confidence_lower: number
  confidence_upper: number
  confidence_level: number
  prediction_method: string
  isMainBrand?: boolean
}

export interface HistoricalDataPoint {
  timestamp: string
  date: string
  brand_name: string
  metric_name: string
  value: number
  isMainBrand?: boolean
}

export interface RiskFactor {
  factor: string
  impact: 'high' | 'medium' | 'low'
  probability: number
  description: string
  affected_brands: string[]
}

export interface Opportunity {
  opportunity: string
  potential: 'high' | 'medium' | 'low'
  timeframe: string
  description: string
  recommended_actions: string[]
}

interface CompetitiveTrendPredictionsProps {
  historicalData: HistoricalDataPoint[]
  predictions: PredictionDataPoint[]
  riskFactors?: RiskFactor[]
  opportunities?: Opportunity[]
  className?: string
  predictionHorizon?: number
  showConfidenceIntervals?: boolean
  showRiskFactors?: boolean
  onPredictionClick?: (prediction: PredictionDataPoint) => void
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

const CONFIDENCE_COLORS = {
  high: "#10b981", // Green
  medium: "#f59e0b", // Amber
  low: "#ef4444" // Red
}

const IMPACT_COLORS = {
  high: "text-red-600 bg-red-50 border-red-200",
  medium: "text-orange-600 bg-orange-50 border-orange-200",
  low: "text-green-600 bg-green-50 border-green-200"
}

function getConfidenceLevel(confidence: number): 'high' | 'medium' | 'low' {
  if (confidence >= 0.8) return 'high'
  if (confidence >= 0.6) return 'medium'
  return 'low'
}

export default function CompetitiveTrendPredictions({
  historicalData,
  predictions,
  riskFactors = [],
  opportunities = [],
  className,
  predictionHorizon = 6,
  showConfidenceIntervals = true,
  showRiskFactors = true,
  onPredictionClick
}: CompetitiveTrendPredictionsProps) {
  // Get unique metrics and brands
  const metrics = useMemo(() => 
    Array.from(new Set([...historicalData.map(d => d.metric_name), ...predictions.map(p => p.metric_name)])), 
    [historicalData, predictions]
  )
  
  const brands = useMemo(() => 
    Array.from(new Set([...historicalData.map(d => d.brand_name), ...predictions.map(p => p.brand_name)])), 
    [historicalData, predictions]
  )

  const [selectedMetric, setSelectedMetric] = useState(metrics[0] || '')
  const [visibleBrands, setVisibleBrands] = useState<string[]>(brands)
  const [showHistorical, setShowHistorical] = useState(true)
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5)

  // Filter data for selected metric
  const filteredHistorical = useMemo(() => 
    historicalData.filter(d => d.metric_name === selectedMetric),
    [historicalData, selectedMetric]
  )

  const filteredPredictions = useMemo(() => 
    predictions.filter(p => p.metric_name === selectedMetric && p.confidence_level >= confidenceThreshold),
    [predictions, selectedMetric, confidenceThreshold]
  )

  // Combine historical and prediction data for chart
  const combinedData = useMemo(() => {
    const allData: any[] = []

    // Add historical data
    if (showHistorical) {
      filteredHistorical.forEach(point => {
        const existingPoint = allData.find(d => d.timestamp === point.timestamp)
        if (existingPoint) {
          existingPoint[point.brand_name] = point.value
          existingPoint[`${point.brand_name}_isHistorical`] = true
        } else {
          allData.push({
            timestamp: point.timestamp,
            date: point.date,
            [point.brand_name]: point.value,
            [`${point.brand_name}_isHistorical`]: true
          })
        }
      })
    }

    // Add prediction data
    filteredPredictions.forEach(pred => {
      const existingPoint = allData.find(d => d.timestamp === pred.timestamp)
      if (existingPoint) {
        existingPoint[pred.brand_name] = pred.predicted_value
        existingPoint[`${pred.brand_name}_lower`] = pred.confidence_lower
        existingPoint[`${pred.brand_name}_upper`] = pred.confidence_upper
        existingPoint[`${pred.brand_name}_confidence`] = pred.confidence_level
        existingPoint[`${pred.brand_name}_method`] = pred.prediction_method
        existingPoint[`${pred.brand_name}_isPrediction`] = true
      } else {
        allData.push({
          timestamp: pred.timestamp,
          date: pred.date,
          [pred.brand_name]: pred.predicted_value,
          [`${pred.brand_name}_lower`]: pred.confidence_lower,
          [`${pred.brand_name}_upper`]: pred.confidence_upper,
          [`${pred.brand_name}_confidence`]: pred.confidence_level,
          [`${pred.brand_name}_method`]: pred.prediction_method,
          [`${pred.brand_name}_isPrediction`]: true
        })
      }
    })

    // Sort by timestamp
    return allData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  }, [filteredHistorical, filteredPredictions, showHistorical])

  // Calculate prediction accuracy metrics
  const predictionMetrics = useMemo(() => {
    const metrics: Record<string, {
      total_predictions: number
      avg_confidence: number
      confidence_distribution: Record<string, number>
    }> = {}

    filteredPredictions.forEach(pred => {
      if (!metrics[pred.brand_name]) {
        metrics[pred.brand_name] = {
          total_predictions: 0,
          avg_confidence: 0,
          confidence_distribution: { high: 0, medium: 0, low: 0 }
        }
      }

      metrics[pred.brand_name].total_predictions++
      metrics[pred.brand_name].avg_confidence += pred.confidence_level

      const level = getConfidenceLevel(pred.confidence_level)
      metrics[pred.brand_name].confidence_distribution[level]++
    })

    // Calculate averages
    Object.keys(metrics).forEach(brand => {
      if (metrics[brand].total_predictions > 0) {
        metrics[brand].avg_confidence = metrics[brand].avg_confidence / metrics[brand].total_predictions
      }
    })

    return metrics
  }, [filteredPredictions])

  // Toggle brand visibility
  const toggleBrandVisibility = (brand: string) => {
    setVisibleBrands(prev => 
      prev.includes(brand) 
        ? prev.filter(b => b !== brand)
        : [...prev, brand]
    )
  }

  // Custom tooltip
  const renderTooltip = (props: any) => {
    const { active, payload, label } = props
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload

    return (
      <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[300px]">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <h4 className="font-semibold">{label}</h4>
        </div>
        
        <div className="space-y-3">
          {payload
            .filter((entry: any) => visibleBrands.includes(entry.dataKey))
            .map((entry: any, index: number) => {
              const brandName = entry.dataKey
              const isHistorical = data[`${brandName}_isHistorical`]
              const isPrediction = data[`${brandName}_isPrediction`]
              const confidence = data[`${brandName}_confidence`]
              const method = data[`${brandName}_method`]
              const lower = data[`${brandName}_lower`]
              const upper = data[`${brandName}_upper`]

              const isMainBrand = [...historicalData, ...predictions].some(d => 
                d.brand_name === brandName && d.isMainBrand
              )

              return (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className={cn(
                        "text-sm",
                        isMainBrand && "font-semibold text-primary"
                      )}>
                        {brandName}
                        {isMainBrand && (
                          <Badge variant="outline" className="ml-1 text-xs">Your Brand</Badge>
                        )}
                      </span>
                      {isPrediction && (
                        <Badge variant="outline" className="text-xs">
                          Prediction
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm font-medium">
                      {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
                    </span>
                  </div>

                  {isPrediction && confidence && (
                    <div className="text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Confidence:</span>
                        <div className="flex items-center gap-1">
                          <div 
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: CONFIDENCE_COLORS[getConfidenceLevel(confidence)] }}
                          />
                          <span>{(confidence * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                      {lower !== undefined && upper !== undefined && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Range:</span>
                          <span>{lower.toFixed(1)} - {upper.toFixed(1)}</span>
                        </div>
                      )}
                      {method && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Method:</span>
                          <span className="capitalize">{method.replace(/_/g, ' ')}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
        </div>
      </div>
    )
  }

  if (!historicalData.length && !predictions.length) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Zap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No prediction data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Metric Selector */}
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span className="text-sm font-medium">Metric:</span>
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
            </div>

            {/* Display Options */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Show:</span>
                <Button
                  variant={showHistorical ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowHistorical(!showHistorical)}
                  className="text-xs"
                >
                  <Clock className="w-3 h-3 mr-1" />
                  Historical Data
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Min Confidence:</span>
                <select
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                  className="text-xs border rounded px-2 py-1 bg-background"
                >
                  <option value={0}>All Predictions</option>
                  <option value={0.5}>50%+ Confidence</option>
                  <option value={0.7}>70%+ Confidence</option>
                  <option value={0.8}>80%+ Confidence</option>
                </select>
              </div>
            </div>

            {/* Brand Visibility */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Brands:</span>
              <div className="flex flex-wrap gap-2">
                {brands.map((brand, index) => {
                  const isMainBrand = [...historicalData, ...predictions].some(d => 
                    d.brand_name === brand && d.isMainBrand
                  )
                  const isVisible = visibleBrands.includes(brand)

                  return (
                    <Button
                      key={brand}
                      variant="outline"
                      size="sm"
                      onClick={() => toggleBrandVisibility(brand)}
                      className={cn(
                        "text-xs transition-all",
                        isVisible 
                          ? "bg-primary/10 border-primary text-primary"
                          : "opacity-50 hover:opacity-100"
                      )}
                    >
                      <div 
                        className="w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      />
                      {brand}
                      {isMainBrand && (
                        <Badge variant="outline" className="ml-1 text-xs">Your Brand</Badge>
                      )}
                      {isVisible ? (
                        <Eye className="w-3 h-3 ml-1" />
                      ) : (
                        <EyeOff className="w-3 h-3 ml-1" />
                      )}
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prediction Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(predictionMetrics).map(([brand, metrics]) => {
          const isMainBrand = [...historicalData, ...predictions].some(d => 
            d.brand_name === brand && d.isMainBrand
          )
          const confidenceLevel = getConfidenceLevel(metrics.avg_confidence)

          return (
            <Card key={brand}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "font-medium",
                      isMainBrand && "text-primary"
                    )}>
                      {brand}
                    </span>
                    {isMainBrand && (
                      <Badge variant="outline" className="text-xs">Your Brand</Badge>
                    )}
                  </div>
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CONFIDENCE_COLORS[confidenceLevel] }}
                  />
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Predictions:</span>
                    <span className="font-medium">{metrics.total_predictions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Confidence:</span>
                    <span className="font-medium">{(metrics.avg_confidence * 100).toFixed(0)}%</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-muted-foreground text-xs">Confidence Distribution:</span>
                    <div className="flex gap-1">
                      {Object.entries(metrics.confidence_distribution).map(([level, count]) => (
                        <div key={level} className="flex-1">
                          <div className="text-xs text-center mb-1 capitalize">{level}</div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-300"
                              style={{ 
                                width: `${(count / metrics.total_predictions) * 100}%`,
                                backgroundColor: CONFIDENCE_COLORS[level as keyof typeof CONFIDENCE_COLORS]
                              }}
                            />
                          </div>
                          <div className="text-xs text-center mt-1">{count}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Main Prediction Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Competitive Trend Predictions
            <Badge variant="outline" className="ml-2">
              {selectedMetric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Badge>
          </CardTitle>
          <CardDescription>
            {predictionHorizon}-month forecast with confidence intervals
            {showHistorical && " (including historical data)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[500px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={combinedData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 12 }} />
                
                {/* Confidence intervals as areas */}
                {showConfidenceIntervals && visibleBrands.map((brand, index) => (
                  <Area
                    key={`confidence-${brand}`}
                    type="monotone"
                    dataKey={`${brand}_upper`}
                    stackId={brand}
                    stroke="none"
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                    fillOpacity={0.1}
                  />
                ))}

                {showConfidenceIntervals && visibleBrands.map((brand, index) => (
                  <Area
                    key={`confidence-lower-${brand}`}
                    type="monotone"
                    dataKey={`${brand}_lower`}
                    stackId={brand}
                    stroke="none"
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                    fillOpacity={0.1}
                  />
                ))}

                {/* Historical data lines (solid) */}
                {visibleBrands.map((brand, index) => {
                  const isMainBrand = [...historicalData, ...predictions].some(d => 
                    d.brand_name === brand && d.isMainBrand
                  )
                  
                  return (
                    <Line
                      key={`historical-${brand}`}
                      type="monotone"
                      dataKey={brand}
                      stroke={CHART_COLORS[index % CHART_COLORS.length]}
                      strokeWidth={isMainBrand ? 3 : 2}
                      dot={{ 
                        fill: CHART_COLORS[index % CHART_COLORS.length], 
                        strokeWidth: isMainBrand ? 2 : 1,
                        r: isMainBrand ? 4 : 3
                      }}
                      connectNulls={false}
                      className={cn(
                        "transition-all duration-200",
                        isMainBrand && "drop-shadow-sm"
                      )}
                    />
                  )
                })}

                {/* Prediction lines (dashed) */}
                {visibleBrands.map((brand, index) => {
                  const isMainBrand = [...historicalData, ...predictions].some(d => 
                    d.brand_name === brand && d.isMainBrand
                  )
                  
                  return (
                    <Line
                      key={`prediction-${brand}`}
                      type="monotone"
                      dataKey={brand}
                      stroke={CHART_COLORS[index % CHART_COLORS.length]}
                      strokeWidth={isMainBrand ? 2 : 1}
                      strokeDasharray="5 5"
                      dot={{ 
                        fill: CHART_COLORS[index % CHART_COLORS.length], 
                        strokeWidth: 1,
                        r: 2,
                        opacity: 0.7
                      }}
                      connectNulls={false}
                      className="opacity-70"
                    />
                  )
                })}

                {/* Reference line to separate historical from predictions */}
                {showHistorical && (
                  <ReferenceLine
                    x={new Date().toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    })}
                    stroke="#666"
                    strokeDasharray="2 2"
                    className="opacity-50"
                  />
                )}

                <ChartTooltip content={renderTooltip} />
                <Legend 
                  formatter={(value) => {
                    const isMainBrand = [...historicalData, ...predictions].some(d => 
                      d.brand_name === value && d.isMainBrand
                    )
                    return (
                      <span className={cn(
                        isMainBrand && "font-bold text-primary"
                      )}>
                        {value} {isMainBrand && "(Your Brand)"}
                      </span>
                    )
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Risk Factors */}
      {showRiskFactors && riskFactors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Risk Factors
            </CardTitle>
            <CardDescription>
              Potential risks that could impact predictions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskFactors.map((risk, index) => (
                <div 
                  key={index}
                  className={cn(
                    "p-4 rounded-lg border-2",
                    IMPACT_COLORS[risk.impact]
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <h4 className="font-semibold">{risk.factor}</h4>
                      <Badge variant="outline" className="text-xs">
                        {risk.impact} impact
                      </Badge>
                    </div>
                    <div className="text-sm font-medium">
                      {(risk.probability * 100).toFixed(0)}% probability
                    </div>
                  </div>
                  <p className="text-sm mb-3">{risk.description}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Affects:</span>
                    <div className="flex flex-wrap gap-1">
                      {risk.affected_brands.map(brand => (
                        <Badge key={brand} variant="outline" className="text-xs">
                          {brand}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Opportunities */}
      {opportunities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-green-600" />
              Opportunities
            </CardTitle>
            <CardDescription>
              Potential opportunities based on trend predictions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {opportunities.map((opportunity, index) => (
                <div 
                  key={index}
                  className="p-4 rounded-lg border-2 bg-green-50 border-green-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-green-600" />
                      <h4 className="font-semibold">{opportunity.opportunity}</h4>
                      <Badge variant="outline" className="text-xs">
                        {opportunity.potential} potential
                      </Badge>
                    </div>
                    <div className="text-sm font-medium text-green-600">
                      {opportunity.timeframe}
                    </div>
                  </div>
                  <p className="text-sm mb-3">{opportunity.description}</p>
                  <div>
                    <span className="text-xs text-muted-foreground mb-2 block">Recommended Actions:</span>
                    <ul className="space-y-1">
                      {opportunity.recommended_actions.map((action, actionIndex) => (
                        <li key={actionIndex} className="flex items-start gap-2 text-sm">
                          <div className="w-1 h-1 rounded-full bg-green-600 mt-2 shrink-0" />
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}