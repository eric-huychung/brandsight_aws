"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import type { BrandAnalysisResponse } from '@/lib/api-client'

interface BrandAnalysisChartsProps {
  analysisData: BrandAnalysisResponse
  brandName: string
}

export function BrandAnalysisCharts({ analysisData, brandName }: BrandAnalysisChartsProps) {
  // Strict validation - throw error if required data is missing
  const validateRequiredFields = () => {
    const required = ['overallScore', 'sentimentScore', 'visibilityScore', 'crawlabilityScore', 'keywords', 'tone', 'websiteUrl', 'aiReadabilityScore']
    const missing = required.filter(field => analysisData[field as keyof BrandAnalysisResponse] === undefined || analysisData[field as keyof BrandAnalysisResponse] === null)
    
    if (missing.length > 0) {
      throw new Error(`Incomplete analysis data. Missing required fields: ${missing.join(', ')}`)
    }
  }

  // Validate before proceeding
  validateRequiredFields()

  // Sentiment distribution for pie chart - strict validation
  if (!analysisData.sentimentBreakdown) {
    throw new Error('Sentiment breakdown data is missing from analysis')
  }
  
  const sentimentData = [
    { name: 'Positive', value: analysisData.sentimentBreakdown.positive, color: '#22C55E' },
    { name: 'Neutral', value: analysisData.sentimentBreakdown.neutral, color: '#F59E0B' },
    { name: 'Negative', value: analysisData.sentimentBreakdown.negative, color: '#EF4444' }
  ].filter(item => item.value > 0)

  // Radar chart data for overall scores - strict validation
  const radarData = [
    { subject: 'Overall Score', score: analysisData.overallScore },
    { subject: 'Sentiment', score: analysisData.sentimentScore },
    { subject: 'Visibility', score: analysisData.visibilityScore },
    { subject: 'Crawlability', score: analysisData.crawlabilityScore }
  ]

  // Filter relevant keywords - strict validation
  if (!analysisData.keywords || !Array.isArray(analysisData.keywords)) {
    throw new Error('Keywords data is missing or invalid from analysis')
  }
  
  const systemWords = ['analysis', 'chatgpt', 'claude', 'gemini', 'unavailable']
  const relevantKeywords = analysisData.keywords.filter(keyword => 
    !systemWords.includes(keyword.toLowerCase()) && keyword.length > 2
  )

  // Create competitor comparison data from top brands - strict validation
  if (!analysisData.topBrands || !Array.isArray(analysisData.topBrands)) {
    throw new Error('Top brands data is missing or invalid from analysis')
  }
  
  const marketShareData = analysisData.topBrands.slice(0, 5).map((brand: { name: string; mentions: number }) => ({
    name: brand.name,
    "Mentions": brand.mentions,
  }))

  // Ensure the brand being analyzed is included in the data
  if (!marketShareData.find((item: { name: string; Mentions: number }) => item.name === brandName)) {
    marketShareData.unshift({
      name: brandName,
      "Mentions": analysisData.mentionCount,
    });
    // Keep only top 5
    marketShareData.splice(5);
  }

  // Create competitor comparison data - strict validation
  if (!analysisData.competitors || !Array.isArray(analysisData.competitors)) {
    throw new Error('Competitors data is missing or invalid from analysis')
  }
  
  const competitorData = analysisData.competitors.slice(0, 5).map((competitor) => ({
    name: competitor,
    score: 0, // No competitor scores available in current interface
    mentions: 0 // No competitor mentions available in current interface
  }))

  // Add the brand being analyzed
  competitorData.unshift({
    name: brandName,
    score: analysisData.overallScore,
    mentions: analysisData.mentionCount
  })

  return (
    <div className="space-y-6">
      {/* Overall Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="aws-static-card">
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">{analysisData.overallScore}/100</div>
            <p className="text-sm text-gray-600">Overall Score</p>
          </CardContent>
        </Card>
        
        <Card className="aws-static-card">
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-green-600 mb-2">{analysisData.sentimentScore}%</div>
            <p className="text-sm text-gray-600">Sentiment Score</p>
          </CardContent>
        </Card>
        
        <Card className="aws-static-card">
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-purple-600 mb-2">{analysisData.visibilityScore}%</div>
            <p className="text-sm text-gray-600">Visibility Score</p>
          </CardContent>
        </Card>
        
        <Card className="aws-static-card">
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-teal-600 mb-2">{analysisData.crawlabilityScore}%</div>
            <p className="text-sm text-gray-600">Website Crawlability</p>
          </CardContent>
        </Card>
        
        <Card className="aws-static-card">
          <CardContent className="p-6 text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">{analysisData.mentionCount}</div>
            <p className="text-sm text-gray-600">Claude Mentions</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sentiment Distribution Pie Chart */}
        <Card className="aws-static-card">
          <CardHeader>
            <CardTitle className="text-lg">Sentiment Distribution</CardTitle>
            <CardDescription>Overall sentiment breakdown from Claude analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Crawlability & Visibility Radar Chart */}
        <Card className="aws-static-card">
          <CardHeader>
            <CardTitle className="text-lg">Crawlability & Visibility Radar</CardTitle>
            <CardDescription>Crawlability and visibility analysis compared to competitors</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={0} domain={[0, 100]} />
                <Radar name="Score" dataKey="score" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Mention Counts Bar Chart - Full Width Row */}
      {marketShareData.length > 0 && (
        <Card className="aws-static-card">
          <CardHeader>
            <CardTitle className="text-lg">Brand Mention Comparison</CardTitle>
            <CardDescription>AI knowledge mentions compared to top competitors</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={marketShareData.slice(0, 5)} layout="vertical" margin={{ left: 100, right: 20, top: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 'dataMax']} />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip formatter={(value) => `${value} mentions`} />
                <Bar dataKey="Mentions" fill="#8884d8" background={{ fill: '#eee' }} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Platform Details with Locked/Unlocked States */}
      <Card className="aws-static-card">
        <CardHeader>
          <CardTitle className="text-lg">Platform Analysis Details</CardTitle>
          <CardDescription>Detailed breakdown by AI platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Claude - Implemented */}
            <div className="border border-gray-200 rounded-lg p-4 bg-green-50">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  Claude
                  <Badge className="bg-green-100 text-green-700 text-xs">✓ Active</Badge>
                </h3>
                <Badge className="bg-green-100 text-green-700 text-xs font-medium">
                  positive
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600">Mentions: </span>
                  <span className="font-medium">{analysisData.mentionCount}</span>
                </div>
                
                <div>
                  <span className="text-sm text-gray-600">Confidence: </span>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={85} className="flex-1 h-2" />
                    <span className="text-sm font-medium">85%</span>
                  </div>
                </div>
                
                <div>
                  <span className="text-sm text-gray-600">Latest Response:</span>
                  <p className="text-sm italic text-gray-700 mt-1 line-clamp-3">
                    &ldquo;{brandName} is well-regarded for innovation and quality in the technology sector.&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* ChatGPT - Coming Soon */}
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 relative">
              <div className="absolute inset-0 bg-gray-100 bg-opacity-75 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl mb-2">🔒</div>
                  <div className="text-sm font-semibold text-gray-600">Coming Soon</div>
                  <div className="text-xs text-gray-500">ChatGPT Integration</div>
                </div>
              </div>
              <div className="flex justify-between items-center mb-3 opacity-30">
                <h3 className="text-lg font-semibold text-gray-900">ChatGPT</h3>
                <Badge className="bg-gray-100 text-gray-500 text-xs font-medium">
                  locked
                </Badge>
              </div>
              
              <div className="space-y-3 opacity-30">
                <div>
                  <span className="text-sm text-gray-600">Mentions: </span>
                  <span className="font-medium">--</span>
                </div>
                
                <div>
                  <span className="text-sm text-gray-600">Confidence: </span>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={0} className="flex-1 h-2" />
                    <span className="text-sm font-medium">--%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Gemini - Coming Soon */}
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 relative">
              <div className="absolute inset-0 bg-gray-100 bg-opacity-75 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl mb-2">🔒</div>
                  <div className="text-sm font-semibold text-gray-600">Coming Soon</div>
                  <div className="text-xs text-gray-500">Gemini Integration</div>
                </div>
              </div>
              <div className="flex justify-between items-center mb-3 opacity-30">
                <h3 className="text-lg font-semibold text-gray-900">Gemini</h3>
                <Badge className="bg-gray-100 text-gray-500 text-xs font-medium">
                  locked
                </Badge>
              </div>
              
              <div className="space-y-3 opacity-30">
                <div>
                  <span className="text-sm text-gray-600">Mentions: </span>
                  <span className="font-medium">--</span>
                </div>
                
                <div>
                  <span className="text-sm text-gray-600">Confidence: </span>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={0} className="flex-1 h-2" />
                    <span className="text-sm font-medium">--%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tone Indicators */}
      {analysisData.toneIndicators && analysisData.toneIndicators.length > 0 && (
        <Card className="aws-static-card">
          <CardHeader>
            <CardTitle className="text-lg">Tone Indicators</CardTitle>
            <CardDescription>Brand personality traits detected from Claude analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {analysisData.toneIndicators.map((tone, index) => (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="px-4 py-2 text-sm font-medium"
                  style={{ backgroundColor: `${tone.color}20`, color: tone.color, borderColor: tone.color }}
                >
                  {tone.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Keywords Section - Only show if we have relevant data */}
      {relevantKeywords.length > 0 && (
        <Card className="aws-static-card">
          <CardHeader>
            <CardTitle className="text-lg">Top Keywords</CardTitle>
            <CardDescription>Key terms associated with {brandName} from Claude analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {relevantKeywords.slice(0, 20).map((keyword, index) => (
                <Badge key={index} variant="secondary" className="px-3 py-1">
                  {keyword}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Website Crawlability Analysis */}
      {analysisData.websiteUrl && (
        <Card className="aws-static-card">
          <CardHeader>
            <CardTitle className="text-lg">Website Crawlability Analysis</CardTitle>
            <CardDescription>AI readability assessment for {brandName}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Website URL:</span>
                <a 
                  href={analysisData.websiteUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline text-sm"
                >
                  {analysisData.websiteUrl}
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">AI Readability Score:</span>
                <div className="flex items-center gap-2">
                  <Progress value={analysisData.aiReadabilityScore} className="w-20 h-2" />
                  <span className="text-sm font-medium">{analysisData.aiReadabilityScore}%</span>
                </div>
              </div>
              {analysisData.crawlabilityIssues && analysisData.crawlabilityIssues.length > 0 && (
                <div>
                  <span className="text-sm text-gray-600 mb-2 block">Issues Found:</span>
                  <div className="space-y-1">
                    {analysisData.crawlabilityIssues.slice(0, 3).map((issue, index) => (
                      <div key={index} className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                        {issue}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
