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
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  LineChart, 
  Line, 
  Cell,
  PieChart,
  Pie,
  Legend
} from "recharts"
import { 
  TrendingUp, 
  TrendingDown, 
  Trophy, 
  Target, 
  BarChart3, 
  PieChart as PieChartIcon, 
  Activity, 
  Zap, 
  Filter,
  Eye,
  EyeOff,
  Info,
  X,
  Clock
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState, useCallback } from "react"

export interface CompetitorData {
  name: string
  overallScore: number
  sentimentScore: number
  mentionCount: number
  marketShare: number
  topicRelevance: number
  isMainBrand?: boolean
  // Enhanced data for detailed tooltips
  strengths?: string[]
  weaknesses?: string[]
  recentActivities?: string[]
  keyDifferentiators?: string[]
}

export interface TrendDataPoint {
  date: string
  [key: string]: string | number
}

export interface CompetitiveAnalysisData {
  mainBrand: CompetitorData
  competitors: CompetitorData[]
  focusTopic: string
  insights: string[]
  recommendations: string[]
  trendData?: TrendDataPoint[]
}

interface CompetitiveAnalysisChartsProps {
  data: CompetitiveAnalysisData
  className?: string
  onCompetitorSelect?: (competitor: CompetitorData) => void
}

interface ChartFilters {
  showMainBrand: boolean
  selectedCompetitors: string[]
  metricFilter: 'all' | 'high' | 'medium' | 'low'
  sortBy: 'score' | 'sentiment' | 'marketShare' | 'mentions'
}

interface DrillDownData {
  competitor: CompetitorData
  isOpen: boolean
}

const chartConfig = {
  overallScore: {
    label: "Overall Score",
    color: "hsl(var(--chart-1))",
  },
  sentimentScore: {
    label: "Sentiment Score", 
    color: "hsl(var(--chart-2))",
  },
  mentionCount: {
    label: "Mention Count",
    color: "hsl(var(--chart-3))",
  },
  marketShare: {
    label: "Market Share",
    color: "hsl(var(--chart-4))",
  },
  topicRelevance: {
    label: "Topic Relevance",
    color: "hsl(var(--chart-5))",
  },
}

// Color palette for charts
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

// Generate mock trend data for demonstration
const generateTrendData = (brands: CompetitorData[]): TrendDataPoint[] => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
  return months.map(month => {
    const dataPoint: TrendDataPoint = { date: month }
    brands.forEach(brand => {
      // Generate trend data with some variation around current scores
      const variation = (Math.random() - 0.5) * 20
      dataPoint[`${brand.name}_score`] = Math.max(0, Math.min(100, brand.overallScore + variation))
      dataPoint[`${brand.name}_sentiment`] = Math.max(0, Math.min(100, brand.sentimentScore * 100 + variation))
    })
    return dataPoint
  })
}

// Enhance competitor data with additional details for drill-down
const enhanceCompetitorData = (competitors: CompetitorData[]): CompetitorData[] => {
  const sampleStrengths = [
    "Strong brand recognition",
    "Innovative product portfolio",
    "Excellent customer service",
    "Robust distribution network",
    "Cost-effective operations",
    "Strong digital presence",
    "Sustainable practices",
    "Market leadership position"
  ]
  
  const sampleWeaknesses = [
    "Limited market presence in emerging regions",
    "Higher pricing compared to competitors",
    "Slower adoption of new technologies",
    "Customer service response times",
    "Limited product customization options",
    "Dependency on traditional channels",
    "Brand perception challenges",
    "Supply chain vulnerabilities"
  ]
  
  const sampleDifferentiators = [
    "Proprietary technology platform",
    "Exclusive partnerships",
    "Premium brand positioning",
    "Comprehensive service offerings",
    "Industry-specific expertise",
    "Global reach and scale",
    "Innovation-driven culture",
    "Customer-centric approach"
  ]
  
  const sampleActivities = [
    "Launched new product line",
    "Expanded into new markets",
    "Strategic partnership announcement",
    "Major marketing campaign",
    "Sustainability initiative launch",
    "Technology platform upgrade",
    "Acquisition of competitor",
    "Investment in R&D facilities"
  ]

  return competitors.map(competitor => ({
    ...competitor,
    strengths: sampleStrengths.sort(() => 0.5 - Math.random()).slice(0, 3),
    weaknesses: sampleWeaknesses.sort(() => 0.5 - Math.random()).slice(0, 2),
    keyDifferentiators: sampleDifferentiators.sort(() => 0.5 - Math.random()).slice(0, 2),
    recentActivities: sampleActivities.sort(() => 0.5 - Math.random()).slice(0, 3)
  }))
}

export default function CompetitiveAnalysisCharts({ 
  data, 
  className, 
  onCompetitorSelect 
}: CompetitiveAnalysisChartsProps) {
  const [activeChart, setActiveChart] = useState<string>('overview')
  const [drillDown, setDrillDown] = useState<DrillDownData | null>(null)
  const [filters, setFilters] = useState<ChartFilters>({
    showMainBrand: true,
    selectedCompetitors: data.competitors.map(c => c.name),
    metricFilter: 'all',
    sortBy: 'score'
  })
  const [hoveredData, setHoveredData] = useState<any>(null)

  // Enhance data with additional details for drill-down functionality
  const enhancedData = {
    ...data,
    mainBrand: {
      ...data.mainBrand,
      strengths: ["Market leadership position", "Strong brand recognition", "Innovative product portfolio"],
      weaknesses: ["Higher pricing compared to competitors", "Limited presence in emerging markets"],
      keyDifferentiators: ["Proprietary technology platform", "Premium brand positioning"],
      recentActivities: ["Launched new sustainability initiative", "Expanded into Asian markets", "Strategic partnership with tech leader"]
    },
    competitors: enhanceCompetitorData(data.competitors)
  }
  
  // Filter and sort brands based on current filters
  const getFilteredBrands = useCallback(() => {
    let brands = []
    
    // Add main brand if enabled
    if (filters.showMainBrand) {
      brands.push(enhancedData.mainBrand)
    }
    
    // Add selected competitors
    const selectedCompetitors = enhancedData.competitors.filter(c => 
      filters.selectedCompetitors.includes(c.name)
    )
    brands.push(...selectedCompetitors)
    
    // Apply metric filter
    if (filters.metricFilter !== 'all') {
      brands = brands.filter(brand => {
        const score = brand.overallScore
        switch (filters.metricFilter) {
          case 'high': return score >= 70
          case 'medium': return score >= 40 && score < 70
          case 'low': return score < 40
          default: return true
        }
      })
    }
    
    // Sort brands
    brands.sort((a, b) => {
      switch (filters.sortBy) {
        case 'sentiment': return b.sentimentScore - a.sentimentScore
        case 'marketShare': return b.marketShare - a.marketShare
        case 'mentions': return b.mentionCount - a.mentionCount
        case 'score':
        default: return b.overallScore - a.overallScore
      }
    })
    
    return brands.slice(0, 6) // Limit to 6 for readability
  }, [enhancedData, filters])

  const allBrands = getFilteredBrands()

  // Handle competitor selection for drill-down
  const handleCompetitorClick = useCallback((competitor: CompetitorData) => {
    setDrillDown({ competitor, isOpen: true })
    onCompetitorSelect?.(competitor)
  }, [onCompetitorSelect])

  // Toggle competitor visibility
  const toggleCompetitor = useCallback((competitorName: string) => {
    setFilters(prev => ({
      ...prev,
      selectedCompetitors: prev.selectedCompetitors.includes(competitorName)
        ? prev.selectedCompetitors.filter(name => name !== competitorName)
        : [...prev.selectedCompetitors, competitorName]
    }))
  }, [])

  // Enhanced tooltip content with detailed metrics
  const renderEnhancedTooltip = useCallback((props: any) => {
    const { active, payload, label } = props
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload
    const competitor = allBrands.find(b => b.name === (data.name || label))
    
    if (!competitor) return null

    return (
      <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[280px]">
        <div className="flex items-center gap-2 mb-3">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: payload[0].color }}
          />
          <h4 className={cn(
            "font-semibold",
            competitor.isMainBrand && "text-primary"
          )}>
            {competitor.name}
            {competitor.isMainBrand && (
              <Badge variant="outline" className="ml-2 text-xs">Your Brand</Badge>
            )}
          </h4>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Overall Score</p>
            <p className="font-medium">{competitor.overallScore}/100</p>
          </div>
          <div>
            <p className="text-muted-foreground">Sentiment</p>
            <p className="font-medium">{Math.round(competitor.sentimentScore * 100)}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">Market Share</p>
            <p className="font-medium">{competitor.marketShare}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">Mentions</p>
            <p className="font-medium">{competitor.mentionCount.toLocaleString()}</p>
          </div>
          <div className="col-span-2">
            <p className="text-muted-foreground">Topic Relevance</p>
            <p className="font-medium">{Math.round(competitor.topicRelevance * 100)}%</p>
          </div>
        </div>

        {competitor.strengths && competitor.strengths.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-muted-foreground mb-1">Key Strengths</p>
            <ul className="text-xs space-y-1">
              {competitor.strengths.slice(0, 2).map((strength, idx) => (
                <li key={idx} className="flex items-start gap-1">
                  <div className="w-1 h-1 rounded-full bg-green-500 mt-1.5 shrink-0" />
                  {strength}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3 pt-2 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCompetitorClick(competitor)}
            className="w-full text-xs"
          >
            <Info className="w-3 h-3 mr-1" />
            View Details
          </Button>
        </div>
      </div>
    )
  }, [allBrands, handleCompetitorClick])
  
  // Transform data for bar chart (overall performance comparison)
  const barChartData = allBrands.map(brand => ({
    name: brand.name,
    overallScore: brand.overallScore,
    sentimentScore: Math.round(brand.sentimentScore * 100),
    mentionCount: brand.mentionCount,
    isMainBrand: brand.isMainBrand || false
  }))

  // Transform data for radar chart (multi-dimensional comparison)
  const radarChartData = [
    {
      metric: 'Overall Score',
      [enhancedData.mainBrand.name]: enhancedData.mainBrand.overallScore,
      ...enhancedData.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: comp.overallScore
      }), {})
    },
    {
      metric: 'Sentiment',
      [enhancedData.mainBrand.name]: Math.round(enhancedData.mainBrand.sentimentScore * 100),
      ...enhancedData.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: Math.round(comp.sentimentScore * 100)
      }), {})
    },
    {
      metric: 'Market Share',
      [enhancedData.mainBrand.name]: enhancedData.mainBrand.marketShare,
      ...enhancedData.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: comp.marketShare
      }), {})
    },
    {
      metric: 'Topic Relevance',
      [enhancedData.mainBrand.name]: Math.round(enhancedData.mainBrand.topicRelevance * 100),
      ...enhancedData.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: Math.round(comp.topicRelevance * 100)
      }), {})
    }
  ]

  // Market share data for pie chart with enhanced interactivity
  const marketShareData = allBrands.map((brand, index) => ({
    name: brand.name,
    value: brand.marketShare,
    isMainBrand: brand.isMainBrand || false,
    color: CHART_COLORS[index % CHART_COLORS.length],
    fill: CHART_COLORS[index % CHART_COLORS.length]
  }))

  // Sentiment comparison data for enhanced bar chart
  const sentimentComparisonData = allBrands.map((brand, index) => ({
    name: brand.name,
    sentiment: Math.round(brand.sentimentScore * 100),
    mentions: brand.mentionCount,
    isMainBrand: brand.isMainBrand || false,
    color: CHART_COLORS[index % CHART_COLORS.length],
    sentimentCategory: brand.sentimentScore > 0.7 ? 'Positive' : 
                     brand.sentimentScore > 0.4 ? 'Neutral' : 'Negative'
  }))

  // Generate or use provided trend data
  const trendData = data.trendData || generateTrendData(allBrands)

  // Find main brand's ranking
  const sortedByScore = [...allBrands].sort((a, b) => b.overallScore - a.overallScore)
  const mainBrandRank = sortedByScore.findIndex(brand => brand.isMainBrand) + 1

  // Custom label function for pie chart
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null // Don't show labels for very small slices
    
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Chart Type Selector and Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'radar', label: 'Multi-Dimensional', icon: Target },
                { id: 'market-share', label: 'Market Share', icon: PieChartIcon },
                { id: 'sentiment', label: 'Sentiment Analysis', icon: Activity },
                { id: 'trends', label: 'Trend Analysis', icon: TrendingUp },
                { id: 'historical', label: 'Historical Trends', icon: Clock }
              ].map(chart => (
                <button
                  key={chart.id}
                  onClick={() => setActiveChart(chart.id)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    activeChart === chart.id 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  <chart.icon className="h-4 w-4" />
                  {chart.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Chart Filters</span>
            </div>
            
            <div className="space-y-3">
              {/* Main Brand Toggle */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Show Your Brand</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, showMainBrand: !prev.showMainBrand }))}
                  className={cn(
                    "h-6 px-2 text-xs",
                    filters.showMainBrand && "bg-primary text-primary-foreground"
                  )}
                >
                  {filters.showMainBrand ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </Button>
              </div>

              {/* Metric Filter */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Performance</span>
                <select
                  value={filters.metricFilter}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    metricFilter: e.target.value as ChartFilters['metricFilter']
                  }))}
                  className="text-xs border rounded px-2 py-1 bg-background"
                >
                  <option value="all">All</option>
                  <option value="high">High (70+)</option>
                  <option value="medium">Medium (40-70)</option>
                  <option value="low">Low (&lt;40)</option>
                </select>
              </div>

              {/* Sort By */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Sort By</span>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    sortBy: e.target.value as ChartFilters['sortBy']
                  }))}
                  className="text-xs border rounded px-2 py-1 bg-background"
                >
                  <option value="score">Overall Score</option>
                  <option value="sentiment">Sentiment</option>
                  <option value="marketShare">Market Share</option>
                  <option value="mentions">Mentions</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Competitor Selection */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-medium">Competitors ({filters.selectedCompetitors.length}/{enhancedData.competitors.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {enhancedData.competitors.map(competitor => (
              <Button
                key={competitor.name}
                variant="outline"
                size="sm"
                onClick={() => toggleCompetitor(competitor.name)}
                className={cn(
                  "h-8 px-3 text-xs transition-all",
                  filters.selectedCompetitors.includes(competitor.name)
                    ? "bg-primary/10 border-primary text-primary"
                    : "opacity-50 hover:opacity-100"
                )}
              >
                <div 
                  className="w-2 h-2 rounded-full mr-2"
                  style={{ 
                    backgroundColor: CHART_COLORS[enhancedData.competitors.indexOf(competitor) + 1] 
                  }}
                />
                {competitor.name}
                {filters.selectedCompetitors.includes(competitor.name) ? (
                  <Eye className="w-3 h-3 ml-1" />
                ) : (
                  <EyeOff className="w-3 h-3 ml-1" />
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Header with Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Market Position</p>
                <p className="text-2xl font-bold">#{mainBrandRank}</p>
              </div>
              <Trophy className={cn(
                "h-8 w-8",
                mainBrandRank === 1 ? "text-yellow-500" : 
                mainBrandRank <= 3 ? "text-gray-400" : "text-gray-300"
              )} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Market Share</p>
                <p className="text-2xl font-bold">{enhancedData.mainBrand.marketShare}%</p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Competitors Analyzed</p>
                <p className="text-2xl font-bold">{enhancedData.competitors.length}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dynamic Chart Content */}
      {activeChart === 'trends' && (
        <div className="space-y-6">
          {/* Import and use the trend visualization component */}
          <Card>
            <CardHeader>
              <CardTitle>Competitive Trend Analysis</CardTitle>
              <CardDescription>
                Historical trends and predictions for competitive metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Trend analysis requires historical data collection
                </p>
                <Button variant="outline">
                  <Activity className="w-4 h-4 mr-2" />
                  Enable Trend Tracking
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeChart === 'historical' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Historical Competitive Data</CardTitle>
              <CardDescription>
                Compare performance across different time periods
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Historical comparison requires data from multiple time periods
                </p>
                <Button variant="outline">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Historical Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeChart === 'overview' && (
        <Card>
          <CardHeader>
            <CardTitle>Overall Performance Comparison</CardTitle>
            <CardDescription>
              Brand performance scores in the {data.focusTopic} space
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <BarChart 
                data={barChartData}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <ChartTooltip 
                  content={renderEnhancedTooltip}
                />
                <Bar 
                  dataKey="overallScore" 
                  radius={[4, 4, 0, 0]}
                  className="cursor-pointer"
                >
                  {barChartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.isMainBrand ? CHART_COLORS[0] : CHART_COLORS[index + 1]}
                      className={cn(
                        "transition-all duration-200 hover:opacity-80",
                        entry.isMainBrand && "drop-shadow-lg stroke-primary stroke-2"
                      )}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {activeChart === 'radar' && (
        <Card>
          <CardHeader>
            <CardTitle>Multi-Dimensional Competitive Analysis</CardTitle>
            <CardDescription>
              Comprehensive comparison across key metrics for {data.focusTopic}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[400px]">
              <RadarChart 
                data={radarChartData}
              >
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]} 
                  tick={{ fontSize: 10 }}
                />
                {filters.showMainBrand && (
                  <Radar
                    name={enhancedData.mainBrand.name}
                    dataKey={enhancedData.mainBrand.name}
                    stroke={CHART_COLORS[0]}
                    fill={CHART_COLORS[0]}
                    fillOpacity={0.3}
                    strokeWidth={4}
                    className="cursor-pointer drop-shadow-lg"
                  />
                )}
                {allBrands.filter(b => !b.isMainBrand).slice(0, 3).map((competitor, index) => (
                  <Radar
                    key={competitor.name}
                    name={competitor.name}
                    dataKey={competitor.name}
                    stroke={CHART_COLORS[enhancedData.competitors.indexOf(competitor) + 1]}
                    fill={CHART_COLORS[enhancedData.competitors.indexOf(competitor) + 1]}
                    fillOpacity={0.1}
                    strokeWidth={2}
                    className="cursor-pointer hover:fillOpacity-20 transition-all"
                  />
                ))}
                <ChartTooltip 
                  content={({ active, payload, label }) => {
                    if (!active || !payload || !payload.length) return null
                    
                    return (
                      <div className="bg-background border rounded-lg p-3 shadow-lg">
                        <p className="font-medium mb-2">{label}</p>
                        {payload.map((entry, index) => {
                          const competitor = allBrands.find(b => b.name === entry.dataKey)
                          return (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: entry.color }}
                              />
                              <span className={cn(
                                competitor?.isMainBrand && "font-semibold text-primary"
                              )}>
                                {entry.dataKey}: {entry.value}
                              </span>
                              {competitor?.isMainBrand && (
                                <Badge variant="outline" className="text-xs">Your Brand</Badge>
                              )}
                            </div>
                          )
                        })}
                        <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                          Click to view detailed analysis
                        </div>
                      </div>
                    )
                  }}
                />
                <Legend 
                  formatter={(value) => {
                    const competitor = allBrands.find(b => b.name === value)
                    return (
                      <span className={cn(
                        competitor?.isMainBrand && "font-bold text-primary"
                      )}>
                        {value} {competitor?.isMainBrand && "(Your Brand)"}
                      </span>
                    )
                  }}
                />
              </RadarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {activeChart === 'market-share' && (
        <Card>
          <CardHeader>
            <CardTitle>Market Share Distribution</CardTitle>
            <CardDescription>
              Estimated market presence in {data.focusTopic} space
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[400px]">
              <PieChart>
                <Pie
                  data={marketShareData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={120}
                  innerRadius={40}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="#fff"
                  strokeWidth={2}

                >
                  {marketShareData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      className={cn(
                        "transition-all duration-200 hover:opacity-80 cursor-pointer",
                        entry.isMainBrand && "drop-shadow-lg stroke-primary stroke-2"
                      )}
                    />
                  ))}
                </Pie>
                <ChartTooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      const competitor = allBrands.find(b => b.name === data.name)
                      
                      return (
                        <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[200px]">
                          <div className="flex items-center gap-2 mb-2">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: data.color }}
                            />
                            <p className={cn(
                              "font-medium",
                              data.isMainBrand && "text-primary"
                            )}>
                              {data.name}
                            </p>
                            {data.isMainBrand && (
                              <Badge variant="outline" className="text-xs">Your Brand</Badge>
                            )}
                          </div>
                          <div className="space-y-1 text-sm">
                            <p>Market Share: <span className="font-medium">{data.value}%</span></p>
                            {competitor && (
                              <>
                                <p>Overall Score: <span className="font-medium">{competitor.overallScore}</span></p>
                                <p>Mentions: <span className="font-medium">{competitor.mentionCount.toLocaleString()}</span></p>
                              </>
                            )}
                          </div>
                          <div className="mt-2 pt-2 border-t text-xs text-muted-foreground">
                            Click to view detailed analysis
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value, entry: any) => (
                    <span className={cn(
                      "text-sm cursor-pointer hover:underline",
                      entry.payload.isMainBrand && "font-bold text-primary"
                    )}>
                      {value} {entry.payload.isMainBrand && "(Your Brand)"}
                    </span>
                  )}
                />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {activeChart === 'sentiment' && (
        <Card>
          <CardHeader>
            <CardTitle>Sentiment Analysis Comparison</CardTitle>
            <CardDescription>
              Brand sentiment scores with mention volume indicators for {data.focusTopic}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[350px]">
              <BarChart 
                data={sentimentComparisonData} 
                layout="horizontal"
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 12 }}
                  width={100}
                />
                <ChartTooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      const competitor = allBrands.find(b => b.name === data.name)
                      
                      return (
                        <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[250px]">
                          <div className="flex items-center gap-2 mb-3">
                            <div 
                              className="w-4 h-4 rounded-full"
                              style={{ 
                                backgroundColor: data.sentiment > 70 ? "#10b981" : 
                                                data.sentiment > 40 ? "#f59e0b" : "#ef4444"
                              }}
                            />
                            <p className={cn(
                              "font-medium",
                              data.isMainBrand && "text-primary"
                            )}>
                              {data.name}
                            </p>
                            {data.isMainBrand && (
                              <Badge variant="outline" className="text-xs">Your Brand</Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-muted-foreground">Sentiment</p>
                              <p className="font-medium">{data.sentiment}%</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Category</p>
                              <p className="font-medium">{data.sentimentCategory}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Mentions</p>
                              <p className="font-medium">{data.mentions.toLocaleString()}</p>
                            </div>
                            {competitor && (
                              <div>
                                <p className="text-muted-foreground">Overall Score</p>
                                <p className="font-medium">{competitor.overallScore}</p>
                              </div>
                            )}
                          </div>
                          <div className="mt-3 pt-2 border-t text-xs text-muted-foreground">
                            Click to view detailed analysis
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar 
                  dataKey="sentiment" 
                  radius={[0, 4, 4, 0]}
                  className="cursor-pointer"
                >
                  {sentimentComparisonData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={
                        entry.sentiment > 70 ? "#10b981" : // Green for positive
                        entry.sentiment > 40 ? "#f59e0b" : // Amber for neutral  
                        "#ef4444" // Red for negative
                      }
                      className={cn(
                        "transition-all duration-200 hover:opacity-80",
                        entry.isMainBrand && "drop-shadow-md stroke-primary stroke-2"
                      )}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
            
            {/* Sentiment indicators */}
            <div className="mt-4 flex justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-500" />
                <span className="text-sm text-muted-foreground">Positive (70%+)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-amber-500" />
                <span className="text-sm text-muted-foreground">Neutral (40-70%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-500" />
                <span className="text-sm text-muted-foreground">Negative (&lt;40%)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeChart === 'trends' && (
        <Card>
          <CardHeader>
            <CardTitle>Competitive Trends Over Time</CardTitle>
            <CardDescription>
              Performance trends for key metrics in {data.focusTopic} space
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[400px]">
              <LineChart 
                data={trendData}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <ChartTooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[250px]">
                          <p className="font-medium mb-3">{label}</p>
                          <div className="space-y-2">
                            {payload.map((entry, index) => {
                              const brandName = entry.name || entry.dataKey?.replace('_score', '')
                              const competitor = allBrands.find(b => b.name === brandName)
                              
                              return (
                                <div key={index} className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <div 
                                      className="w-3 h-3 rounded-full"
                                      style={{ backgroundColor: entry.color }}
                                    />
                                    <span className={cn(
                                      "text-sm",
                                      competitor?.isMainBrand && "font-semibold text-primary"
                                    )}>
                                      {brandName}
                                      {competitor?.isMainBrand && (
                                        <Badge variant="outline" className="ml-1 text-xs">Your Brand</Badge>
                                      )}
                                    </span>
                                  </div>
                                  <span className="font-medium text-sm">
                                    {entry.value?.toFixed(1)}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                          <div className="mt-3 pt-2 border-t text-xs text-muted-foreground">
                            Click on any line to view detailed analysis
                          </div>
                        </div>
                      )
                    }
                    return null
                  }}
                />
                {allBrands.map((brand, index) => (
                  <Line
                    key={`${brand.name}_score`}
                    type="monotone"
                    dataKey={`${brand.name}_score`}
                    stroke={CHART_COLORS[index]}
                    strokeWidth={brand.isMainBrand ? 4 : 2}
                    dot={{ 
                      fill: CHART_COLORS[index], 
                      strokeWidth: 2, 
                      r: brand.isMainBrand ? 6 : 4,
                      className: "cursor-pointer hover:r-8 transition-all"
                    }}
                    name={brand.name}
                    className={cn(
                      "cursor-pointer hover:stroke-width-3 transition-all",
                      brand.isMainBrand && "drop-shadow-lg"
                    )}
                  />
                ))}
                <Legend 
                  formatter={(value) => {
                    const competitor = allBrands.find(b => b.name === value)
                    return (
                      <span className={cn(
                        "cursor-pointer hover:underline",
                        competitor?.isMainBrand && "font-bold text-primary"
                      )}>
                        {value} {competitor?.isMainBrand && "(Your Brand)"}
                      </span>
                    )
                  }}
                />
              </LineChart>
            </ChartContainer>
            
            {/* Trend indicators */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              {allBrands.map((brand, index) => {
                const trend = Math.random() > 0.5 ? 'up' : 'down' // Mock trend direction
                const trendValue = (Math.random() * 10).toFixed(1)
                
                return (
                  <div 
                    key={brand.name} 
                    className="text-center p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted/70 transition-colors"
                    onClick={() => handleCompetitorClick(brand)}
                  >
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: CHART_COLORS[index] }}
                      />
                      <span className={cn(
                        "text-sm font-medium",
                        brand.isMainBrand && "text-primary"
                      )}>
                        {brand.name}
                      </span>
                      {brand.isMainBrand && (
                        <Badge variant="outline" className="text-xs">You</Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-center gap-1">
                      {trend === 'up' ? (
                        <TrendingUp className="h-3 w-3 text-green-500" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-500" />
                      )}
                      <span className={cn(
                        "text-xs",
                        trend === 'up' ? "text-green-600" : "text-red-600"
                      )}>
                        {trend === 'up' ? '+' : '-'}{trendValue}%
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {allBrands.map((brand, index) => (
          <Card 
            key={brand.name}
            className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105"
            onClick={() => handleCompetitorClick(brand)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div 
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm transition-all",
                    brand.isMainBrand && "ring-2 ring-primary ring-offset-2"
                  )}
                  style={{ backgroundColor: CHART_COLORS[index] }}
                >
                  {brand.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <p className={cn(
                      "font-medium truncate",
                      brand.isMainBrand && "text-primary"
                    )}>
                      {brand.name}
                    </p>
                    {brand.isMainBrand && (
                      <Badge variant="outline" className="text-xs">You</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-muted-foreground">
                      Score: {brand.overallScore}
                    </span>
                    {brand.sentimentScore > 0.6 ? (
                      <TrendingUp className="h-3 w-3 text-green-500" />
                    ) : brand.sentimentScore < 0.4 ? (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    ) : (
                      <Zap className="h-3 w-3 text-amber-500" />
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Market Share</span>
                      <span>{brand.marketShare}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1 mt-1">
                      <div 
                        className={cn(
                          "h-1 rounded-full transition-all duration-300",
                          brand.isMainBrand ? "bg-primary" : "bg-muted-foreground"
                        )}
                        style={{ width: `${Math.min(brand.marketShare * 2, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Insights and Recommendations */}
      {(data.insights.length > 0 || data.recommendations.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.insights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Competitive Insights</CardTitle>
                <CardDescription>Key findings from the analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {data.insights.map((insight, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                      <p className="text-sm text-muted-foreground">{insight}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {data.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Strategic Recommendations</CardTitle>
                <CardDescription>Actions to improve competitive position</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {data.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Target className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      <p className="text-sm text-muted-foreground">{recommendation}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Drill-Down Modal */}
      {drillDown && drillDown.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ 
                      backgroundColor: CHART_COLORS[
                        drillDown.competitor.isMainBrand ? 0 : 
                        enhancedData.competitors.indexOf(drillDown.competitor) + 1
                      ] 
                    }}
                  />
                  {drillDown.competitor.name}
                  {drillDown.competitor.isMainBrand && (
                    <Badge variant="outline">Your Brand</Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Detailed competitive analysis for {data.focusTopic}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDrillDown(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold text-primary">
                    {drillDown.competitor.overallScore}
                  </p>
                  <p className="text-xs text-muted-foreground">Overall Score</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold text-green-600">
                    {Math.round(drillDown.competitor.sentimentScore * 100)}%
                  </p>
                  <p className="text-xs text-muted-foreground">Sentiment</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold text-blue-600">
                    {drillDown.competitor.marketShare}%
                  </p>
                  <p className="text-xs text-muted-foreground">Market Share</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/50">
                  <p className="text-2xl font-bold text-purple-600">
                    {drillDown.competitor.mentionCount.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">Mentions</p>
                </div>
              </div>

              {/* Strengths and Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {drillDown.competitor.strengths && drillDown.competitor.strengths.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-green-600 mb-3 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Key Strengths
                    </h4>
                    <ul className="space-y-2">
                      {drillDown.competitor.strengths.map((strength, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0" />
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {drillDown.competitor.weaknesses && drillDown.competitor.weaknesses.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-red-600 mb-3 flex items-center gap-2">
                      <TrendingDown className="h-4 w-4" />
                      Areas for Improvement
                    </h4>
                    <ul className="space-y-2">
                      {drillDown.competitor.weaknesses.map((weakness, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Key Differentiators */}
              {drillDown.competitor.keyDifferentiators && drillDown.competitor.keyDifferentiators.length > 0 && (
                <div>
                  <h4 className="font-semibold text-blue-600 mb-3 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Key Differentiators
                  </h4>
                  <ul className="space-y-2">
                    {drillDown.competitor.keyDifferentiators.map((differentiator, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                        {differentiator}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recent Activities */}
              {drillDown.competitor.recentActivities && drillDown.competitor.recentActivities.length > 0 && (
                <div>
                  <h4 className="font-semibold text-purple-600 mb-3 flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Recent Activities
                  </h4>
                  <ul className="space-y-2">
                    {drillDown.competitor.recentActivities.map((activity, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Topic Relevance */}
              <div className="p-4 rounded-lg bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Topic Relevance: {data.focusTopic}</span>
                  <span className="text-lg font-bold text-primary">
                    {Math.round(drillDown.competitor.topicRelevance * 100)}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${drillDown.competitor.topicRelevance * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}