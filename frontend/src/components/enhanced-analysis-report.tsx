"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BrandAnalysisResponse } from "@/lib/api-client"
import { TrendingUp, TrendingDown, MessageSquare, Target, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { mergeAnalysisWithDashboardData } from "@/lib/competitive-data-transformer"
import SimplifiedCompetitiveCharts, { CompetitiveAnalysisData } from "./simplified-competitive-charts"
import { useEffect, useState } from "react"


interface EnhancedAnalysisReportProps {
  analysisData: BrandAnalysisResponse
  focusTopic: string
  dashboardData?: BrandAnalysisResponse | null
  competitiveData?: any
}

interface CompetitivePositioning {
  position: string
  strengths: string[]
  weaknesses: string[]
  marketShare: number
  competitorComparison: Array<{
    name: string
    score: number
    sentiment: number
  }>
}

interface TopicInsights {
  relevanceScore: number
  keyThemes: string[]
  sentimentTrend: 'improving' | 'declining' | 'stable'
  topMentions: Array<{
    text: string
    sentiment: 'positive' | 'neutral' | 'negative'
    platform: string
  }>
}

export default function EnhancedAnalysisReport({ analysisData, focusTopic, dashboardData, competitiveData }: EnhancedAnalysisReportProps) {
  const [mergedData, setMergedData] = useState<BrandAnalysisResponse>(analysisData)

  // Merge analysis data with dashboard data for consistency
  useEffect(() => {
    const merged = mergeAnalysisWithDashboardData(analysisData, dashboardData || undefined)
    setMergedData(merged)
  }, [analysisData, dashboardData])
  
  // Generate competitive positioning data based on merged analysis
  const competitivePositioning: CompetitivePositioning = {
    position: mergedData.overallScore > 80 ? 'Market Leader' : 
              mergedData.overallScore > 60 ? 'Strong Competitor' : 
              mergedData.overallScore > 40 ? 'Emerging Player' : 'Challenger',
    strengths: mergedData.recommendations
      .filter(rec => rec.toLowerCase().includes('strength') || rec.toLowerCase().includes('positive'))
      .slice(0, 3),
    weaknesses: mergedData.recommendations
      .filter(rec => rec.toLowerCase().includes('improve') || rec.toLowerCase().includes('address'))
      .slice(0, 3),
    marketShare: Math.round(mergedData.overallScore * 0.8), // Approximate based on score
    competitorComparison: mergedData.competitors.slice(0, 3).map((competitor, index) => ({
      name: competitor,
      score: Math.max(20, mergedData.overallScore - (index + 1) * 15 + Math.random() * 10),
      sentiment: Math.max(0.2, mergedData.sentimentScore - (index + 1) * 0.1 + Math.random() * 0.2)
    }))
  }

  // Transform competitive data for charts component
  const transformToChartData = (competitiveData: any, analysisData: BrandAnalysisResponse): CompetitiveAnalysisData | null => {
    if (!competitiveData) return null

    return {
      mainBrand: {
        name: analysisData.brandName,
        overallScore: analysisData.overallScore,
        sentimentScore: analysisData.sentimentScore,
        mentionCount: analysisData.mentionCount,
        marketShare: competitiveData.market_position?.market_share_estimate || analysisData.overallScore * 0.8,
        topicRelevance: competitiveData.market_position?.topic_relevance_score || analysisData.sentimentScore,
        isMainBrand: true
      },
      competitors: competitiveData.competitors?.map((comp: any) => ({
        name: comp.competitor_name,
        overallScore: comp.overall_score || 50,
        sentimentScore: comp.sentiment_score || 0.5,
        mentionCount: comp.mention_count || 100,
        marketShare: comp.market_share_percentage || 10,
        topicRelevance: comp.topic_relevance_score || 0.5,
        isMainBrand: false
      })) || [],
      focusTopic: focusTopic,
      insights: competitiveData.insights || [],
      recommendations: competitiveData.recommendations?.map((rec: any) => rec.description || rec.title || rec) || []
    }
  }

  const chartData = transformToChartData(competitiveData, mergedData)

  // Generate topic-specific insights using merged data and competitive data
  const topicInsights: TopicInsights = {
    relevanceScore: competitiveData?.market_position?.topic_relevance_score 
      ? Math.round(competitiveData.market_position.topic_relevance_score * 100)
      : Math.round(mergedData.sentimentScore * 100),
    keyThemes: competitiveData?.competitors?.length > 0 
      ? [
          ...mergedData.keywords.slice(0, 3),
          ...competitiveData.competitors.flatMap((comp: any) => comp.competitive_strengths || []).slice(0, 2)
        ].filter((theme, index, arr) => arr.indexOf(theme) === index).slice(0, 5)
      : mergedData.keywords.slice(0, 5),
    sentimentTrend: mergedData.sentimentScore > 0.6 ? 'improving' : 
                   mergedData.sentimentScore < 0.4 ? 'declining' : 'stable',
    topMentions: mergedData.platforms.map(platform => ({
      text: platform.lastResponse,
      sentiment: platform.sentiment,
      platform: platform.platform
    }))
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-xl font-bold text-white">{mergedData.brandName.charAt(0)}</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{mergedData.brandName} Analysis Report</h1>
                <p className="text-sm text-gray-600">Focus Topic: <span className="font-medium text-blue-600">{focusTopic}</span></p>
                <p className="text-xs text-gray-500">Generated on {new Date(mergedData.createdAt).toLocaleDateString()}</p>

              </div>
            </div>
            <div className="text-right">
              <Badge className={cn(
                "text-sm px-3 py-1",
                mergedData.status === 'completed' && "bg-green-100 text-green-700",
                mergedData.status === 'failed' && "bg-red-100 text-red-700",
                mergedData.status === 'pending' && "bg-yellow-100 text-yellow-700"
              )}>
                {mergedData.status === 'completed' ? 'Analysis Complete' : 
                 mergedData.status === 'failed' ? 'Analysis Failed' : 'Processing'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="aws-static-card">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Overall Score</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{mergedData.overallScore}/100</div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
              <span className="text-green-500">Strong Performance</span>
            </div>
          </CardContent>
        </Card>

        <Card className="aws-static-card">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Topic Relevance</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{topicInsights.relevanceScore}%</div>
            <div className="flex items-center text-sm">
              <Target className="w-4 h-4 mr-1 text-blue-500" />
              <span className="text-blue-500">Highly Relevant</span>
            </div>
          </CardContent>
        </Card>

        <Card className="aws-static-card">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Sentiment Score</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{Math.round(mergedData.sentimentScore * 100)}%</div>
            <div className="flex items-center text-sm">
              {topicInsights.sentimentTrend === 'improving' ? (
                <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
              ) : topicInsights.sentimentTrend === 'declining' ? (
                <TrendingDown className="w-4 h-4 mr-1 text-red-500" />
              ) : (
                <MessageSquare className="w-4 h-4 mr-1 text-gray-500" />
              )}
              <span className={cn(
                "capitalize",
                topicInsights.sentimentTrend === 'improving' && "text-green-500",
                topicInsights.sentimentTrend === 'declining' && "text-red-500",
                topicInsights.sentimentTrend === 'stable' && "text-gray-500"
              )}>
                {topicInsights.sentimentTrend}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="aws-static-card">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Total Mentions</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{mergedData.mentionCount}</div>
            <div className="flex items-center text-sm">
              <MessageSquare className="w-4 h-4 mr-1 text-purple-500" />
              <span className="text-purple-500">AI Platforms</span>
            </div>
          </CardContent>
        </Card>
      </div>



      {/* Competitive Positioning Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-green-500" />
          Competitive Positioning
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Market Position */}
          <Card className="aws-static-card">
            <CardHeader>
              <CardTitle className="text-lg">Market Position</CardTitle>
              <CardDescription>Your brand's competitive standing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">{competitivePositioning.position}</div>
                <div className="text-sm text-gray-600 mb-4">Market Share: {competitivePositioning.marketShare}%</div>
                <Progress value={competitivePositioning.marketShare} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Strengths */}
          <Card className="aws-static-card">
            <CardHeader>
              <CardTitle className="text-lg text-green-700">Key Strengths</CardTitle>
              <CardDescription>What sets you apart</CardDescription>
            </CardHeader>
            <CardContent>
              {competitivePositioning.strengths.length > 0 ? (
                <ul className="space-y-2">
                  {competitivePositioning.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start text-sm">
                      <TrendingUp className="w-4 h-4 text-green-500 mr-2 mt-0.5 shrink-0" />
                      <span className="text-gray-700">{strength}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <p className="text-sm">Analyzing competitive strengths...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card className="aws-static-card">
            <CardHeader>
              <CardTitle className="text-lg text-blue-700">Key Themes & Keywords</CardTitle>
              <CardDescription>Important topics and keywords related to {focusTopic}</CardDescription>
            </CardHeader>
            <CardContent>
              {(analysisData.keywords && analysisData.keywords.length > 0) || (competitiveData?.competitors && competitiveData.competitors.length > 0) ? (
                <div className="space-y-4">
                  {/* Analysis Keywords */}
                  {analysisData.keywords && analysisData.keywords.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Analysis Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysisData.keywords.map((keyword, index) => (
                          <Badge key={index} variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Competitive Keywords */}
                  {competitiveData?.competitors && competitiveData.competitors.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Competitive Themes</h4>
                      <div className="flex flex-wrap gap-2">
                        {competitiveData.competitors
                          .flatMap((comp: any) => comp.competitive_strengths || [])
                          .slice(0, 8)
                          .map((theme: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                              {theme}
                            </Badge>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <p className="text-sm">No keywords available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Competitive Analysis Charts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-green-500" />
          Competitive Analysis & Interactive Charts
        </h2>
        
        {/* Interactive Charts Section */}
        {chartData ? (
          <div className="mb-8">
            <SimplifiedCompetitiveCharts 
              data={chartData}
              className="mb-6"
            />
          </div>
        ) : (
          <Card className="mb-6">
            <CardContent className="p-8">
              <div className="text-center text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Competitive analysis data is not available.</p>
                <p className="text-sm mt-2">Charts require competitive analysis data from the backend API.</p>
              </div>
            </CardContent>
          </Card>
        )}
        
        {competitiveData ? (
          <div className="space-y-6">
            {/* Competitive Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="aws-static-card">
                <CardHeader>
                  <CardTitle className="text-lg text-green-700">Competitive Advantages</CardTitle>
                  <CardDescription>Your brand's key strengths in {focusTopic}</CardDescription>
                </CardHeader>
                <CardContent>
                  {competitiveData.competitive_advantages?.length > 0 ? (
                    <div className="space-y-2">
                      {competitiveData.competitive_advantages.map((advantage: string, index: number) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{advantage}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Analyzing competitive advantages...</p>
                  )}
                </CardContent>
              </Card>

              <Card className="aws-static-card">
                <CardHeader>
                  <CardTitle className="text-lg text-red-700">Areas for Improvement</CardTitle>
                  <CardDescription>Competitive gaps to address</CardDescription>
                </CardHeader>
                <CardContent>
                  {competitiveData.competitive_gaps?.length > 0 ? (
                    <div className="space-y-2">
                      {competitiveData.competitive_gaps.map((gap: string, index: number) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{gap}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Analyzing competitive gaps...</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Competitor Analysis */}
            {competitiveData.competitors?.length > 0 && (
              <Card className="aws-static-card">
                <CardHeader>
                  <CardTitle className="text-lg">Competitor Comparison</CardTitle>
                  <CardDescription>How you compare to key competitors in {focusTopic}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {competitiveData.competitors.slice(0, 6).map((competitor: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">{competitor.competitor_name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {competitor.overall_score}/100
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Market Share:</span>
                            <span className="font-medium">{competitor.market_share_percentage?.toFixed(1) || 'N/A'}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Sentiment:</span>
                            <span className="font-medium">{Math.round((competitor.sentiment_score || 0) * 100)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Mentions:</span>
                            <span className="font-medium">{competitor.mention_count?.toLocaleString() || 'N/A'}</span>
                          </div>
                        </div>
                        {competitor.competitive_strengths?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs text-gray-600 mb-1">Key Strengths:</p>
                            <div className="flex flex-wrap gap-1">
                              {competitor.competitive_strengths.slice(0, 2).map((strength: string, i: number) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {strength}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}


          </div>
        ) : (
          <Card>
            <CardContent className="p-8">
              <div className="text-center text-gray-500">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Competitive analysis data is not available at this time.</p>
                <p className="text-sm mt-2">This may be due to API limitations or data processing delays.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sentiment Analysis Dashboard */}
      {mergedData.sentimentBreakdown && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sentiment Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="aws-static-card">
              <CardHeader>
                <CardTitle>Sentiment Breakdown</CardTitle>
                <CardDescription>Distribution of sentiment in AI mentions about {focusTopic}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Positive</span>
                    <Progress value={mergedData.sentimentBreakdown.positive} className="w-[70%]" />
                    <span className="text-gray-900 font-medium">{mergedData.sentimentBreakdown.positive}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Neutral</span>
                    <Progress value={mergedData.sentimentBreakdown.neutral} className="w-[70%]" />
                    <span className="text-gray-900 font-medium">{mergedData.sentimentBreakdown.neutral}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Negative</span>
                    <Progress value={mergedData.sentimentBreakdown.negative} className="w-[70%]" />
                    <span className="text-gray-900 font-medium">{mergedData.sentimentBreakdown.negative}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="aws-static-card">
              <CardHeader>
                <CardTitle>Platform Performance</CardTitle>
                <CardDescription>How different AI platforms view your brand</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mergedData.platforms.map((platform, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <span className="text-purple-600 font-bold text-sm">{platform.platform.charAt(0)}</span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{platform.platform}</div>
                          <div className="text-sm text-gray-600">{platform.mentions} mentions</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={cn(
                          "text-xs mb-1",
                          platform.sentiment === 'positive' && "bg-green-100 text-green-700",
                          platform.sentiment === 'neutral' && "bg-gray-100 text-gray-700",
                          platform.sentiment === 'negative' && "bg-red-100 text-red-700"
                        )}>
                          {platform.sentiment}
                        </Badge>
                        <div className="text-sm text-gray-600">{platform.confidence}% confidence</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}



      {/* Navigation and Actions */}

    </div>
  )
}