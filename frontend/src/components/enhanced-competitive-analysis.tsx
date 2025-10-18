"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Brain, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Target, 
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Plus,
  X
} from 'lucide-react'
import { useCompetitiveAnalysis } from '@/hooks/use-competitive-analysis'
import CompetitiveErrorState from '@/components/ui/competitive-error-state'
import CompetitiveProgressIndicator from '@/components/ui/competitive-progress-indicator'
import CompetitiveLoadingSkeleton from '@/components/ui/competitive-loading-skeleton'
import type { 
  EnhancedCompetitiveAnalysisRequest,
  CompetitorAnalysisData,
  CompetitiveRecommendation 
} from '@/lib/api-client'

interface EnhancedCompetitiveAnalysisProps {
  initialBrandName?: string
  initialFocusTopic?: string
  initialCompetitors?: string[]
  onAnalysisComplete?: (data: any) => void
  className?: string
}

export function EnhancedCompetitiveAnalysis({
  initialBrandName = '',
  initialFocusTopic = '',
  initialCompetitors = [],
  onAnalysisComplete,
  className
}: EnhancedCompetitiveAnalysisProps) {
  // Form state
  const [brandName, setBrandName] = useState(initialBrandName)
  const [focusTopic, setFocusTopic] = useState(initialFocusTopic)
  const [competitors, setCompetitors] = useState<string[]>(initialCompetitors.length > 0 ? initialCompetitors : [''])
  const [newCompetitor, setNewCompetitor] = useState('')

  // Analysis hook
  const {
    data,
    chartData,
    loading,
    error,
    progress,
    analyzeCompetitors,
    getChartData,
    reset,
    retry
  } = useCompetitiveAnalysis()

  // Form validation
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!brandName.trim()) {
      errors.brandName = 'Brand name is required'
    } else if (brandName.trim().length < 2) {
      errors.brandName = 'Brand name must be at least 2 characters'
    } else if (brandName.trim().length > 50) {
      errors.brandName = 'Brand name must be no more than 50 characters'
    }

    if (!focusTopic.trim()) {
      errors.focusTopic = 'Focus topic is required'
    } else if (focusTopic.trim().length < 3) {
      errors.focusTopic = 'Focus topic must be at least 3 characters'
    } else if (focusTopic.trim().length > 200) {
      errors.focusTopic = 'Focus topic must be no more than 200 characters'
    }

    // Check for forbidden words
    const forbiddenWords = ['test', 'mock', 'fake', 'dummy', 'placeholder']
    const topicLower = focusTopic.toLowerCase()
    for (const word of forbiddenWords) {
      if (topicLower.includes(word)) {
        errors.focusTopic = `Focus topic cannot contain '${word}'`
        break
      }
    }

    const validCompetitors = competitors.filter(comp => comp.trim().length > 0)
    if (validCompetitors.length === 0) {
      errors.competitors = 'At least one competitor is required'
    } else if (validCompetitors.length > 10) {
      errors.competitors = 'Maximum 10 competitors allowed'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAddCompetitor = () => {
    if (newCompetitor.trim() && !competitors.includes(newCompetitor.trim())) {
      setCompetitors([...competitors, newCompetitor.trim()])
      setNewCompetitor('')
    }
  }

  const handleRemoveCompetitor = (index: number) => {
    setCompetitors(competitors.filter((_, i) => i !== index))
  }

  const handleCompetitorChange = (index: number, value: string) => {
    const updated = [...competitors]
    updated[index] = value
    setCompetitors(updated)
  }

  const handleAnalyze = async () => {
    if (!validateForm()) {
      return
    }

    const validCompetitors = competitors.filter(comp => comp.trim().length > 0)
    
    const request: EnhancedCompetitiveAnalysisRequest = {
      brand_name: brandName.trim(),
      focus_topic: focusTopic.trim(),
      competitors: validCompetitors
    }

    try {
      await analyzeCompetitors(request)
      
      // Also get chart data
      await getChartData(brandName.trim(), focusTopic.trim(), validCompetitors)
      
      if (onAnalysisComplete && data) {
        onAnalysisComplete(data)
      }
    } catch (error) {
      // Analysis failed
    }
  }

  const getProgressStage = () => {
    if (progress <= 10) return 'initializing'
    if (progress <= 40) return 'analyzing'
    if (progress <= 70) return 'processing'
    if (progress <= 90) return 'generating'
    return 'finalizing'
  }

  const renderCompetitorCard = (competitor: CompetitorAnalysisData, index: number) => (
    <Card key={competitor.competitor_name} className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{competitor.competitor_name}</CardTitle>
          <Badge variant={competitor.overall_score >= 80 ? 'default' : competitor.overall_score >= 60 ? 'secondary' : 'outline'}>
            {competitor.overall_score}/100
          </Badge>
        </div>
        <CardDescription>
          Market Share: {competitor.market_share_percentage.toFixed(1)}% • 
          Topic Relevance: {(competitor.topic_relevance_score * 100).toFixed(0)}%
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">Sentiment:</span>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-3 h-3 rounded-full ${
                competitor.sentiment_score > 0.3 ? 'bg-green-500' : 
                competitor.sentiment_score > -0.3 ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
              <span>{(competitor.sentiment_score * 100).toFixed(0)}%</span>
            </div>
          </div>
          <div>
            <span className="font-medium">Mentions:</span>
            <div className="mt-1">{competitor.mention_count.toLocaleString()}</div>
          </div>
        </div>

        {competitor.competitive_strengths.length > 0 && (
          <div>
            <h4 className="font-medium text-sm text-green-700 dark:text-green-300 mb-2">Strengths</h4>
            <div className="flex flex-wrap gap-1">
              {competitor.competitive_strengths.slice(0, 3).map((strength, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {strength}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {competitor.competitive_weaknesses.length > 0 && (
          <div>
            <h4 className="font-medium text-sm text-red-700 dark:text-red-300 mb-2">Weaknesses</h4>
            <div className="flex flex-wrap gap-1">
              {competitor.competitive_weaknesses.slice(0, 3).map((weakness, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {weakness}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )

  const renderRecommendation = (rec: CompetitiveRecommendation, index: number) => (
    <Card key={rec.recommendation_id} className="relative">
      <CardContent className="p-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-lg pr-4">{rec.title}</h3>
            <div className="flex gap-2">
              <Badge variant={rec.priority === 'high' ? 'default' : rec.priority === 'medium' ? 'secondary' : 'outline'}>
                {rec.priority}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {rec.category}
              </Badge>
            </div>
          </div>
          
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
            {rec.description}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Expected Impact:</span>
              <p className="text-gray-600 dark:text-gray-400 mt-1">{rec.expected_impact}</p>
            </div>
            <div>
              <span className="font-medium">Implementation:</span>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {rec.implementation_effort} effort • {rec.timeline}
              </p>
            </div>
          </div>

          {rec.success_metrics.length > 0 && (
            <div>
              <span className="font-medium text-sm">Success Metrics:</span>
              <div className="flex flex-wrap gap-1 mt-2">
                {rec.success_metrics.map((metric, i) => (
                  <Badge key={i} variant="outline" className="text-xs">
                    {metric}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  // Show loading state
  if (loading) {
    return (
      <div className={className}>
        <div className="space-y-6">
          <CompetitiveProgressIndicator 
            progress={progress}
            stage={getProgressStage()}
            showDetails={true}
          />
          <CompetitiveLoadingSkeleton variant="analysis" showProgress={false} />
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className={className}>
        <CompetitiveErrorState
          error={error}
          onRetry={retry}
          onReset={reset}
          showDetails={true}
        />
      </div>
    )
  }

  // Show results if we have data
  if (data) {
    return (
      <div className={className}>
        <div className="space-y-6">
          {/* Analysis Header */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-500" />
                    Competitive Analysis: {data.brand_name}
                  </CardTitle>
                  <CardDescription>
                    Focus Topic: {data.focus_topic} • {data.competitors.length} competitors analyzed
                  </CardDescription>
                </div>
                <Button onClick={reset} variant="outline" size="sm">
                  New Analysis
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Market Position */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                Market Position
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {data.market_position.market_position.charAt(0).toUpperCase() + data.market_position.market_position.slice(1)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Position</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {data.market_position.market_share_estimate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Market Share</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {(data.market_position.topic_relevance_score * 100).toFixed(0)}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Topic Authority</div>
                </div>
              </div>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm">{data.market_position.positioning_summary}</p>
              </div>
            </CardContent>
          </Card>

          {/* Competitive Advantages & Gaps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                  <CheckCircle className="h-5 w-5" />
                  Competitive Advantages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.competitive_advantages.map((advantage, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm">{advantage}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
                  <AlertTriangle className="h-5 w-5" />
                  Competitive Gaps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {data.competitive_gaps.map((gap, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm">{gap}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Competitors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-orange-500" />
                Competitor Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.competitors.map((competitor, index) => renderCompetitorCard(competitor, index))}
              </div>
            </CardContent>
          </Card>

          {/* Insights */}
          {data.insights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Key Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <Lightbulb className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{insight}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {data.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-indigo-500" />
                  Strategic Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.recommendations.map((rec, index) => renderRecommendation(rec, index))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Analysis Metadata */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Analysis Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="font-medium">Processing Time:</span>
                  <div>{data.cost_metrics.processing_time_seconds}s</div>
                </div>
                <div>
                  <span className="font-medium">API Calls:</span>
                  <div>{data.cost_metrics.api_calls}</div>
                </div>
                <div>
                  <span className="font-medium">Tokens Used:</span>
                  <div>{data.cost_metrics.tokens_used.toLocaleString()}</div>
                </div>
                <div>
                  <span className="font-medium">Estimated Cost:</span>
                  <div>${data.cost_metrics.estimated_cost_usd.toFixed(4)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Show form
  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            Enhanced Competitive Analysis
          </CardTitle>
          <CardDescription>
            Analyze your brand's competitive position using Claude AI. Get real insights, recommendations, and market positioning data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Brand Name */}
          <div className="space-y-2">
            <Label htmlFor="brandName">Brand Name *</Label>
            <Input
              id="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Enter your brand name (e.g., Apple, Google)"
              className={validationErrors.brandName ? 'border-red-500' : ''}
            />
            {validationErrors.brandName && (
              <p className="text-sm text-red-500">{validationErrors.brandName}</p>
            )}
          </div>

          {/* Focus Topic */}
          <div className="space-y-2">
            <Label htmlFor="focusTopic">Focus Topic *</Label>
            <Input
              id="focusTopic"
              value={focusTopic}
              onChange={(e) => setFocusTopic(e.target.value)}
              placeholder="Enter focus topic (e.g., sustainability, innovation, customer service)"
              className={validationErrors.focusTopic ? 'border-red-500' : ''}
            />
            {validationErrors.focusTopic && (
              <p className="text-sm text-red-500">{validationErrors.focusTopic}</p>
            )}
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Must be at least 3 characters. Cannot contain test/mock/fake/dummy/placeholder words.
            </p>
          </div>

          {/* Competitors */}
          <div className="space-y-2">
            <Label>Competitors * (Max 10)</Label>
            <div className="space-y-2">
              {competitors.map((competitor, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={competitor}
                    onChange={(e) => handleCompetitorChange(index, e.target.value)}
                    placeholder={`Competitor ${index + 1}`}
                    className="flex-1"
                  />
                  {competitors.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemoveCompetitor(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              
              {competitors.length < 10 && (
                <div className="flex gap-2">
                  <Input
                    value={newCompetitor}
                    onChange={(e) => setNewCompetitor(e.target.value)}
                    placeholder="Add another competitor"
                    className="flex-1"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCompetitor()}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddCompetitor}
                    disabled={!newCompetitor.trim()}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
            {validationErrors.competitors && (
              <p className="text-sm text-red-500">{validationErrors.competitors}</p>
            )}
          </div>

          <Separator />

          {/* Submit Button */}
          <div className="flex justify-center">
            <Button 
              onClick={handleAnalyze}
              disabled={loading}
              size="lg"
              className="w-full md:w-auto"
            >
              {loading ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Analyze Competitive Landscape
                </>
              )}
            </Button>
          </div>

          {/* Info Notice */}
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex gap-3">
              <Brain className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-200">
                <p className="font-medium mb-1">Real AI Analysis</p>
                <p>
                  This analysis uses Claude 3 Haiku to provide genuine competitive insights. 
                  No mock or placeholder data is used. Results include market positioning, 
                  competitive advantages, gaps, and strategic recommendations.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default EnhancedCompetitiveAnalysis