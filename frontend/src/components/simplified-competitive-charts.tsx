"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
  Cell,
  PieChart,
  Pie,
  Legend
} from "recharts"
import { 
  BarChart3, 
  PieChart as PieChartIcon, 
  Target
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

export interface CompetitorData {
  name: string
  overallScore: number
  sentimentScore: number
  mentionCount: number
  marketShare: number
  topicRelevance: number
  isMainBrand?: boolean
}

export interface CompetitiveAnalysisData {
  mainBrand: CompetitorData
  competitors: CompetitorData[]
  focusTopic: string
  insights: string[]
  recommendations: string[]
}

interface SimplifiedCompetitiveChartsProps {
  data: CompetitiveAnalysisData
  className?: string
}

// Color palette for charts
const CHART_COLORS = [
  "#3b82f6", // Blue - Main brand
  "#ef4444", // Red
  "#10b981", // Green  
  "#f59e0b", // Amber
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
]

export default function SimplifiedCompetitiveCharts({ 
  data, 
  className 
}: SimplifiedCompetitiveChartsProps) {
  const [activeChart, setActiveChart] = useState<string>('overview')

  // Combine main brand and competitors for charts
  const allBrands = [data.mainBrand, ...data.competitors]

  // Transform data for bar chart (overall performance comparison)
  const barChartData = allBrands.map(brand => ({
    name: brand.name,
    overallScore: brand.overallScore,
    sentimentScore: Math.round(brand.sentimentScore * 100),
    isMainBrand: brand.isMainBrand || false
  }))

  // Transform data for radar chart (multi-dimensional comparison)
  const radarChartData = [
    {
      metric: 'Overall Score',
      [data.mainBrand.name]: data.mainBrand.overallScore,
      ...data.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: comp.overallScore
      }), {})
    },
    {
      metric: 'Sentiment',
      [data.mainBrand.name]: Math.round(data.mainBrand.sentimentScore * 100),
      ...data.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: Math.round(comp.sentimentScore * 100)
      }), {})
    },
    {
      metric: 'Market Share',
      [data.mainBrand.name]: data.mainBrand.marketShare,
      ...data.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: comp.marketShare
      }), {})
    },
    {
      metric: 'Topic Relevance',
      [data.mainBrand.name]: Math.round(data.mainBrand.topicRelevance * 100),
      ...data.competitors.slice(0, 3).reduce((acc, comp) => ({
        ...acc,
        [comp.name]: Math.round(comp.topicRelevance * 100)
      }), {})
    }
  ]

  // Market share data for pie chart
  const marketShareData = allBrands.map((brand, index) => ({
    name: brand.name,
    value: brand.marketShare,
    isMainBrand: brand.isMainBrand || false,
    fill: CHART_COLORS[index % CHART_COLORS.length]
  }))

  // Enhanced tooltip content
  const renderEnhancedTooltip = (props: any) => {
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
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Chart Type Selector - Only 3 types */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'radar', label: 'Multi-Dimensional', icon: Target },
              { id: 'market-share', label: 'Market Share', icon: PieChartIcon }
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

      {/* Dynamic Chart Content */}
      {activeChart === 'overview' && (
        <Card>
          <CardHeader>
            <CardTitle>Overall Performance Comparison</CardTitle>
            <CardDescription>
              Brand performance scores in the {data.focusTopic} space
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px]">
              <BarChart data={barChartData}>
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
                <ChartTooltip content={renderEnhancedTooltip} />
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
            <ChartContainer config={{}} className="h-[400px]">
              <RadarChart data={radarChartData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]} 
                  tick={{ fontSize: 10 }}
                />
                <Radar
                  name={data.mainBrand.name}
                  dataKey={data.mainBrand.name}
                  stroke={CHART_COLORS[0]}
                  fill={CHART_COLORS[0]}
                  fillOpacity={0.3}
                  strokeWidth={4}
                  className="cursor-pointer drop-shadow-lg"
                />
                {data.competitors.slice(0, 3).map((competitor, index) => (
                  <Radar
                    key={competitor.name}
                    name={competitor.name}
                    dataKey={competitor.name}
                    stroke={CHART_COLORS[index + 1]}
                    fill={CHART_COLORS[index + 1]}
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
            <ChartContainer config={{}} className="h-[400px]">
              <PieChart>
                <Pie
                  data={marketShareData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent, isMainBrand }) => 
                    percent && percent > 0.05 ? `${name}: ${(percent * 100).toFixed(0)}%` : null
                  }
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  className="cursor-pointer"
                >
                  {marketShareData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.fill}
                      className={cn(
                        "transition-all duration-200 hover:opacity-80",
                        entry.isMainBrand && "drop-shadow-lg stroke-primary stroke-2"
                      )}
                    />
                  ))}
                </Pie>
                <ChartTooltip content={renderEnhancedTooltip} />
                <Legend 
                  formatter={(value, entry) => {
                    const data = entry.payload as any
                    return (
                      <span className={cn(
                        data?.isMainBrand && "font-bold text-primary"
                      )}>
                        {value} {data?.isMainBrand && "(Your Brand)"}
                      </span>
                    )
                  }}
                />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}