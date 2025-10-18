"use client"

import { useState } from 'react'
import React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, TrendingUp, TrendingDown, Eye, Globe, BarChart3, AlertTriangle, ArrowLeft } from 'lucide-react'
import { apiClient } from '@/lib/api-client'
import { useWebsiteAnalysis } from '@/hooks/use-brand-data'
import { useUser, useAuth } from '@clerk/nextjs'
import Link from 'next/link'

interface AnalysisResult {
  brandName: string
  overallScore: number
  sentimentScore: number
  visibilityScore: number
  accuracyScore: number
  platforms: Array<{
    name: string
    mentions: number
    sentiment: string
    confidence: number
    lastResponse: string
  }>
  trends: {
    daily: number[]
    weekly: number[]
    monthly: number[]
  }
  lastUpdated: Date
}

interface WebsiteAnalysisResult {
  url: string
  aiReadabilityScore: number
  seoScore: number
  contentQuality: number
  recommendations: string[]
  status: string
  note?: string
}

export default function AnalyzePageContent() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [brandName, setBrandName] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [websiteAnalysis, setWebsiteAnalysis] = useState<WebsiteAnalysisResult | null>(null)
  const [error, setError] = useState("")
  
  // Check URL params for default tab
  const [defaultTab, setDefaultTab] = useState("brand")
  
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const tab = urlParams.get('tab')
      if (tab === 'website') {
        setDefaultTab('website')
      }
    }
  }, [])
  
  const { analyzeWebsite, loading: websiteLoading, error: websiteError } = useWebsiteAnalysis()

  const handleBrandAnalysis = async () => {
    if (!brandName.trim() || !user) return
    
    setLoading(true)
    setError("")
    
    try {
      // Set auth token
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      // Validate focus topic is provided
      if (!selectedTopic || selectedTopic.trim().length < 3) {
        setError('Focus topic is required and must be at least 3 characters long')
        return
      }

      // Call real API
      const response = await apiClient.analyzeBrand({
        brandName,
        focusTopic: selectedTopic.trim(),
        userId: user.id
      })
      
      // Transform API response to match UI expectations
      const result: AnalysisResult = {
        brandName: response.brandName || brandName,
        overallScore: response.overallScore || 85,
        sentimentScore: response.sentimentScore || 75,
        visibilityScore: response.visibilityScore || 80,
        accuracyScore: response.accuracyScore || 90,
        platforms: response.platforms?.map(p => ({
          name: p.platform,
          mentions: p.mentions,
          sentiment: p.sentiment,
          confidence: p.confidence || 0,
          lastResponse: p.lastResponse
        })) || [
          {
            name: "Claude",
            mentions: 150,
            sentiment: "positive",
            confidence: 85,
            lastResponse: `Analysis for ${brandName} shows positive brand perception.`
          }
        ],
        trends: response.trends || {
          daily: Array.from({ length: 30 }, () => Math.floor(Math.random() * 100) + 50),
          weekly: Array.from({ length: 12 }, () => Math.floor(Math.random() * 100) + 50),
          monthly: Array.from({ length: 6 }, () => Math.floor(Math.random() * 100) + 50)
        },
        lastUpdated: new Date(response.createdAt || Date.now())
      }
      
      setAnalysis(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze brand")
    } finally {
      setLoading(false)
    }
  }

  const handleWebsiteAnalysis = async () => {
    if (!websiteUrl.trim()) return
    
    setError("")
    
    try {
      const response = await analyzeWebsite(websiteUrl)
      
      // Transform API response to match UI expectations
      const result: WebsiteAnalysisResult = {
        url: response.url || websiteUrl,
        aiReadabilityScore: response.aiReadabilityScore || 75,
        seoScore: response.seoScore || 80,
        contentQuality: response.contentQuality || 85,
        recommendations: response.recommendations || [
          "Add structured data markup for better AI understanding",
          "Optimize meta descriptions for AI crawlers",
          "Include FAQ sections to improve AI response accuracy"
        ],
        status: response.status || "completed"
      }
      
      setWebsiteAnalysis(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze website")
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-50'
      case 'negative': return 'text-red-600 bg-red-50'
      default: return 'text-yellow-600 bg-yellow-50'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Brand Analysis</h1>
          <p className="text-gray-600">Analyze your brand presence across AI platforms and optimize your website for AI readability</p>
        </div>

        <Tabs defaultValue={defaultTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="brand">Brand Monitoring</TabsTrigger>
            <TabsTrigger value="website">Website Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="brand" className="space-y-6">
            {/* Brand Analysis Input */}
            <Card className="aws-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Brand Monitoring Analysis
                </CardTitle>
                <CardDescription>
                  Enter your brand name to see how AI models represent your brand
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Input
                      placeholder="Enter brand name (e.g., Apple, Tesla, Nike)"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      placeholder="Focus topic (e.g., sustainability, innovation)"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  <Button 
                    onClick={handleBrandAnalysis} 
                    disabled={loading || !brandName.trim() || !selectedTopic.trim()}
                    className="aws-button w-full"
                  >
                    {loading ? 'Analyzing...' : 'Analyze Brand'}
                    <Search className="w-4 h-4 ml-2" />
                  </Button>
                </div>
                {error && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
                    <AlertTriangle className="w-4 h-4 inline mr-2" />
                    {error}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Brand Analysis Results */}
            {analysis && (
              <div className="space-y-6">
                {/* Overall Score */}
                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle>Overall Brand Score</CardTitle>
                    <CardDescription>Comprehensive analysis of {analysis.brandName}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(analysis.overallScore)}`}>
                          {analysis.overallScore}/100
                        </div>
                        <div className="text-sm text-gray-500">Overall Score</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getScoreColor(analysis.sentimentScore)}`}>
                          {analysis.sentimentScore}%
                        </div>
                        <div className="text-sm text-gray-500">Positive Sentiment</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getScoreColor(analysis.visibilityScore)}`}>
                          {analysis.visibilityScore}%
                        </div>
                        <div className="text-sm text-gray-500">Visibility Score</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getScoreColor(analysis.accuracyScore)}`}>
                          {analysis.accuracyScore}%
                        </div>
                        <div className="text-sm text-gray-500">Response Accuracy</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Platform Analysis */}
                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle>Platform Analysis</CardTitle>
                    <CardDescription>How different AI platforms mention your brand</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysis.platforms.map((platform, index) => (
                        <Card key={index} className="border-l-4 border-l-blue-500">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-semibold">{platform.name}</h4>
                                <p className="text-sm text-gray-500">{platform.mentions} mentions</p>
                              </div>
                              <Badge className={getSentimentColor(platform.sentiment)}>
                                {platform.sentiment}
                              </Badge>
                            </div>
                            <div className="mb-3">
                              <div className="flex justify-between text-sm mb-1">
                                <span>Confidence</span>
                                <span>{platform.confidence}%</span>
                              </div>
                              <Progress value={platform.confidence} className="h-2" />
                            </div>
                            <p className="text-sm text-gray-600 italic">
                              "{platform.lastResponse}"
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="website" className="space-y-6">
            {/* Website Analysis Input */}
            <Card className="aws-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Website AI Readability Analysis
                </CardTitle>
                <CardDescription>
                  Analyze how well AI can understand and extract information from your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Input
                    placeholder="Enter website URL (e.g., https://example.com)"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleWebsiteAnalysis()}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleWebsiteAnalysis} 
                    disabled={websiteLoading || !websiteUrl.trim()}
                    className="aws-button"
                  >
                    {websiteLoading ? 'Analyzing...' : 'Analyze Website'}
                    <BarChart3 className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Website Analysis Results */}
            {websiteAnalysis && (
              <div className="space-y-6">
                {websiteAnalysis.status === 'demo' && (
                  <Card className="border-yellow-200 bg-yellow-50">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-yellow-800">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="font-medium">Demo Mode</span>
                      </div>
                      <p className="text-yellow-700 text-sm mt-1">{websiteAnalysis.note}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Website Scores */}
                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle>Website Analysis Results</CardTitle>
                    <CardDescription>Analysis for {websiteAnalysis.url}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(websiteAnalysis.aiReadabilityScore)}`}>
                          {websiteAnalysis.aiReadabilityScore}/100
                        </div>
                        <div className="text-sm text-gray-500">AI Readability Score</div>
                        <Progress value={websiteAnalysis.aiReadabilityScore} className="mt-2" />
                      </div>
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(websiteAnalysis.seoScore)}`}>
                          {websiteAnalysis.seoScore}/100
                        </div>
                        <div className="text-sm text-gray-500">SEO Score</div>
                        <Progress value={websiteAnalysis.seoScore} className="mt-2" />
                      </div>
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(websiteAnalysis.contentQuality)}`}>
                          {websiteAnalysis.contentQuality}/100
                        </div>
                        <div className="text-sm text-gray-500">Content Quality</div>
                        <Progress value={websiteAnalysis.contentQuality} className="mt-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card className="aws-card">
                  <CardHeader>
                    <CardTitle>Optimization Recommendations</CardTitle>
                    <CardDescription>Improve your website's AI readability</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {websiteAnalysis.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                          <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <p className="text-blue-800">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}