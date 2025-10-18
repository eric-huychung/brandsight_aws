"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer,
  Cell,
  LineChart,
  Line,
  ComposedChart,
  Area,
  AreaChart,
  Legend
} from "recharts"
import { 
  Calendar,
  TrendingUp, 
  TrendingDown, 
  ArrowUpDown,
  Filter,
  BarChart3,
  Activity,
  Target,
  Clock,
  Zap,
  Eye,
  EyeOff
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useMemo } from "react"

export interface HistoricalDataPoint {
  period: string
  timestamp: string
  brand_name: string
  metric_name: string
  value: number
  period_type: 'daily' | 'weekly' | 'monthly' | 'quarterly'
  isMainBrand?: boolean
}

export interface ComparisonPeriod {
  label: string
  start_date: string
  end_date: string
  period_type: 'daily' | 'weekly' | 'monthly' | 'quarterly'
}

interface CompetitiveHistoricalComparisonProps {
  historicalData: HistoricalDataPoint[]
  comparisonPeriods: ComparisonPeriod[]
  className?: string
  defaultMetric?: string
  defaultPeriods?: string[]
  onPeriodChange?: (periods: string[]) => void
  onMetricChange?: (metric: string) => void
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

const PERIOD_COLORS = {
  daily: "#3b82f6",
  weekly: "#10b981", 
  monthly: "#f59e0b",
  quarterly: "#8b5cf6"
}

export default function CompetitiveHistoricalComparison({
  historicalData,
  comparisonPeriods,
  className,
  defaultMetric,
  defaultPeriods = [],
  onPeriodChange,
  onMetricChange
}: CompetitiveHistoricalComparisonProps) {
  // Get unique metrics and brands
  const metrics = useMemo(() => 
    Array.from(new Set(historicalData.map(d => d.metric_name))), 
    [historicalData]
  )
  
  const brands = useMemo(() => 
    Array.from(new Set(historicalData.map(d => d.brand_name))), 
    [historicalData]
  )

  const [selectedMetric, setSelectedMetric] = useState(defaultMetric || metrics[0] || '')
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>(
    defaultPeriods.length > 0 ? defaultPeriods : comparisonPeriods.slice(0, 2).map(p => p.label)
  )
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area'>('bar')
  const [visibleBrands, setVisibleBrands] = useState<string[]>(brands)

  // Filter data for selected metric and periods
  const filteredData = useMemo(() => {
    return historicalData.filter(d => 
      d.metric_name === selectedMetric &&
      selectedPeriods.some(period => {
        const comparisonPeriod = comparisonPeriods.find(p => p.label === period)
        if (!comparisonPeriod) return false
        
        const dataDate = new Date(d.timestamp)
        const startDate = new Date(comparisonPeriod.start_date)
        const endDate = new Date(comparisonPeriod.end_date)
        
        return dataDate >= startDate && dataDate <= endDate
      })
    )
  }, [historicalData, selectedMetric, selectedPeriods, comparisonPeriods])

  // Prepare chart data by grouping by period and brand
  const chartData = useMemo(() => {
    const groupedData: Record<string, any> = {}

    selectedPeriods.forEach(periodLabel => {
      const period = comparisonPeriods.find(p => p.label === periodLabel)
      if (!period) return

      const periodData = filteredData.filter(d => {
        const dataDate = new Date(d.timestamp)
        const startDate = new Date(period.start_date)
        const endDate = new Date(period.end_date)
        return dataDate >= startDate && dataDate <= endDate
      })

      // Calculate average value for each brand in this period
      const brandAverages: Record<string, number> = {}
      const brandCounts: Record<string, number> = {}

      periodData.forEach(d => {
        if (!brandAverages[d.brand_name]) {
          brandAverages[d.brand_name] = 0
          brandCounts[d.brand_name] = 0
        }
        brandAverages[d.brand_name] += d.value
        brandCounts[d.brand_name]++
      })

      // Calculate averages
      Object.keys(brandAverages).forEach(brand => {
        if (brandCounts[brand] > 0) {
          brandAverages[brand] = brandAverages[brand] / brandCounts[brand]
        }
      })

      groupedData[periodLabel] = {
        period: periodLabel,
        period_type: period.period_type,
        ...brandAverages
      }
    })

    return Object.values(groupedData)
  }, [filteredData, selectedPeriods, comparisonPeriods])

  // Calculate period-over-period changes
  const periodChanges = useMemo(() => {
    if (selectedPeriods.length < 2) return []

    const changes: Array<{
      brand_name: string
      from_period: string
      to_period: string
      from_value: number
      to_value: number
      change: number
      percent_change: number
      isMainBrand: boolean
    }> = []

    for (let i = 1; i < selectedPeriods.length; i++) {
      const fromPeriod = selectedPeriods[i - 1]
      const toPeriod = selectedPeriods[i]
      
      const fromData = chartData.find(d => d.period === fromPeriod)
      const toData = chartData.find(d => d.period === toPeriod)

      if (fromData && toData) {
        visibleBrands.forEach(brand => {
          const fromValue = fromData[brand] || 0
          const toValue = toData[brand] || 0
          const change = toValue - fromValue
          const percentChange = fromValue !== 0 ? (change / fromValue) * 100 : 0

          const isMainBrand = historicalData.some(d => 
            d.brand_name === brand && d.isMainBrand
          )

          changes.push({
            brand_name: brand,
            from_period: fromPeriod,
            to_period: toPeriod,
            from_value: fromValue,
            to_value: toValue,
            change,
            percent_change: percentChange,
            isMainBrand
          })
        })
      }
    }

    return changes
  }, [chartData, selectedPeriods, visibleBrands, historicalData])

  // Handle period selection
  const handlePeriodToggle = (periodLabel: string) => {
    const newPeriods = selectedPeriods.includes(periodLabel)
      ? selectedPeriods.filter(p => p !== periodLabel)
      : [...selectedPeriods, periodLabel]
    
    setSelectedPeriods(newPeriods)
    onPeriodChange?.(newPeriods)
  }

  // Handle metric change
  const handleMetricChange = (metric: string) => {
    setSelectedMetric(metric)
    onMetricChange?.(metric)
  }

  // Handle brand visibility toggle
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

    return (
      <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[250px]">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <h4 className="font-semibold">{label}</h4>
        </div>
        
        <div className="space-y-2">
          {payload
            .filter((entry: any) => visibleBrands.includes(entry.dataKey))
            .map((entry: any, index: number) => {
              const isMainBrand = historicalData.some(d => 
                d.brand_name === entry.dataKey && d.isMainBrand
              )

              return (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className={cn(
                      "text-sm",
                      isMainBrand && "font-semibold text-primary"
                    )}>
                      {entry.dataKey}
                      {isMainBrand && (
                        <Badge variant="outline" className="ml-1 text-xs">Your Brand</Badge>
                      )}
                    </span>
                  </div>
                  <span className="text-sm font-medium">
                    {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
                  </span>
                </div>
              )
            })}
        </div>
      </div>
    )
  }

  if (!historicalData.length || !comparisonPeriods.length) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No historical data available for comparison</p>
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
                    onClick={() => handleMetricChange(metric)}
                    className="text-xs"
                  >
                    {metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Button>
                ))}
              </div>
            </div>

            {/* Period Selector */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">Periods:</span>
              <div className="flex flex-wrap gap-2">
                {comparisonPeriods.map(period => (
                  <Button
                    key={period.label}
                    variant={selectedPeriods.includes(period.label) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePeriodToggle(period.label)}
                    className="text-xs"
                  >
                    <div 
                      className="w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: PERIOD_COLORS[period.period_type] }}
                    />
                    {period.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Chart Type Selector */}
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="text-sm font-medium">Chart Type:</span>
              <div className="flex gap-1">
                {[
                  { type: 'bar', label: 'Bar', icon: BarChart3 },
                  { type: 'line', label: 'Line', icon: Activity },
                  { type: 'area', label: 'Area', icon: TrendingUp }
                ].map(({ type, label, icon: Icon }) => (
                  <Button
                    key={type}
                    variant={chartType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setChartType(type as any)}
                    className="text-xs"
                  >
                    <Icon className="w-3 h-3 mr-1" />
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Brand Visibility */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Brands:</span>
              <div className="flex flex-wrap gap-2">
                {brands.map((brand, index) => {
                  const isMainBrand = historicalData.some(d => 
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

      {/* Main Comparison Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpDown className="w-5 h-5" />
            Historical Period Comparison
            <Badge variant="outline" className="ml-2">
              {selectedMetric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Badge>
          </CardTitle>
          <CardDescription>
            Comparing {selectedPeriods.length} periods across {visibleBrands.length} brands
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[400px]">
            <>
              {chartType === 'bar' && (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="period" 
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  
                  {visibleBrands.map((brand, index) => {
                    const isMainBrand = historicalData.some(d => 
                      d.brand_name === brand && d.isMainBrand
                    )
                    
                    return (
                      <Bar
                        key={brand}
                        dataKey={brand}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                        radius={[2, 2, 0, 0]}
                        className={cn(
                          "transition-all duration-200 hover:opacity-80",
                          isMainBrand && "drop-shadow-lg stroke-primary stroke-1"
                        )}
                      />
                    )
                  })}
                  
                  <ChartTooltip content={renderTooltip} />
                  <Legend 
                    formatter={(value) => {
                      const isMainBrand = historicalData.some(d => 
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
                </BarChart>
              )}

              {chartType === 'line' && (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="period" 
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  
                  {visibleBrands.map((brand, index) => {
                    const isMainBrand = historicalData.some(d => 
                      d.brand_name === brand && d.isMainBrand
                    )
                    
                    return (
                      <Line
                        key={brand}
                        type="monotone"
                        dataKey={brand}
                        stroke={CHART_COLORS[index % CHART_COLORS.length]}
                        strokeWidth={isMainBrand ? 3 : 2}
                        dot={{ 
                          fill: CHART_COLORS[index % CHART_COLORS.length], 
                          strokeWidth: isMainBrand ? 2 : 1,
                          r: isMainBrand ? 5 : 4
                        }}
                        className={cn(
                          "transition-all duration-200",
                          isMainBrand && "drop-shadow-sm"
                        )}
                      />
                    )
                  })}
                  
                  <ChartTooltip content={renderTooltip} />
                  <Legend 
                    formatter={(value) => {
                      const isMainBrand = historicalData.some(d => 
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
                </LineChart>
              )}

              {chartType === 'area' && (
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="period" 
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  
                  {visibleBrands.map((brand, index) => {
                    const isMainBrand = historicalData.some(d => 
                      d.brand_name === brand && d.isMainBrand
                    )
                    
                    return (
                      <Area
                        key={brand}
                        type="monotone"
                        dataKey={brand}
                        stackId="1"
                        stroke={CHART_COLORS[index % CHART_COLORS.length]}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                        fillOpacity={isMainBrand ? 0.3 : 0.1}
                        strokeWidth={isMainBrand ? 2 : 1}
                        className={cn(
                          "transition-all duration-200",
                          isMainBrand && "drop-shadow-sm"
                        )}
                      />
                    )
                  })}
                  
                  <ChartTooltip content={renderTooltip} />
                  <Legend 
                    formatter={(value) => {
                      const isMainBrand = historicalData.some(d => 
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
                </AreaChart>
              )}
            </>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Period-over-Period Changes */}
      {periodChanges.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Period-over-Period Changes
            </CardTitle>
            <CardDescription>
              Performance changes between selected periods
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {periodChanges.map((change, index) => (
                <div 
                  key={`${change.brand_name}-${change.from_period}-${change.to_period}`}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-lg border",
                    change.percent_change > 0 ? "bg-green-50 border-green-200" :
                    change.percent_change < 0 ? "bg-red-50 border-red-200" :
                    "bg-gray-50 border-gray-200"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-medium",
                        change.isMainBrand && "text-primary"
                      )}>
                        {change.brand_name}
                      </span>
                      {change.isMainBrand && (
                        <Badge variant="outline" className="text-xs">Your Brand</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {change.from_period} → {change.to_period}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">
                        {change.from_value.toFixed(1)} → {change.to_value.toFixed(1)}
                      </div>
                      <div className={cn(
                        "font-semibold flex items-center gap-1",
                        change.percent_change > 0 ? "text-green-600" :
                        change.percent_change < 0 ? "text-red-600" :
                        "text-gray-600"
                      )}>
                        {change.percent_change > 0 ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : change.percent_change < 0 ? (
                          <TrendingDown className="w-4 h-4" />
                        ) : (
                          <ArrowUpDown className="w-4 h-4" />
                        )}
                        {change.percent_change > 0 ? '+' : ''}{change.percent_change.toFixed(1)}%
                      </div>
                    </div>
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