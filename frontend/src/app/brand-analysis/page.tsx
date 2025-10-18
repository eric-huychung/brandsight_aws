"use client"

export const dynamic = 'force-dynamic';

import { useState } from "react"
import { useUser, useAuth } from '@clerk/nextjs'
import { usePermissions } from "@/hooks/use-permissions"
import { BrandAnalysisAccessDenied } from "@/components/access-denied"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Eye, Loader2, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { TopNav } from "@/components/top-nav"
import { Footer } from "@/components/footer"
import { apiClient } from '@/lib/api-client'
import type { BrandAnalysisResponse } from '@/lib/api-client'
import { ErrorState, ErrorType } from "@/components/ui/error-state"
import { useToast, ToastContainer } from '@/components/ui/toast-notification'
import { BrandAnalysisCharts } from "@/components/brand-analysis-charts"

type AnalysisStep = 1 | 2 | 3 // 1: Input, 2: Questions, 3: Report

export default function BrandAnalysisPage() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const permissions = usePermissions()
  const [currentStep, setCurrentStep] = useState<AnalysisStep>(1)
  const [brandName, setBrandName] = useState("")
  const [selectedTopic, setSelectedTopic] = useState<string>("")
  const [selectedPersona, setSelectedPersona] = useState<string>("researcher")
  const [isLoading, setIsLoading] = useState(false)
  const [analysisData, setAnalysisData] = useState<BrandAnalysisResponse | null>(null)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [analysisErrorType, setAnalysisErrorType] = useState<ErrorType | null>(null)
  const [analysisErrorSuggestions, setAnalysisErrorSuggestions] = useState<string[]>([])
  const [focusTopicError, setFocusTopicError] = useState<string | null>(null)
  const [brandNameError, setBrandNameError] = useState<string | null>(null)
  const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([])
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [questionsError, setQuestionsError] = useState<string | null>(null)
  const [questionProgress, setQuestionProgress] = useState(0)
  const [personaError, setPersonaError] = useState<string | null>(null)
  const toast = useToast()

  // Check permissions - redirect if user doesn't have access
  if (!permissions.isLoading && !permissions.canAccessBrandAnalysis) {
    return <BrandAnalysisAccessDenied />
  }

  // Show loading state while permissions are being checked
  if (permissions.isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Persona options with descriptions
  const personaOptions = [
    {
      value: "researcher",
      label: "Researcher",
      description: "For objective facts and technical specs.",
      icon: "🔬"
    },
    {
      value: "evaluator", 
      label: "Evaluator",
      description: "For direct comparisons and value analysis.",
      icon: "⚖️"
    },
    {
      value: "storyteller",
      label: "Storyteller", 
      description: "For brand reputation and market perception.",
      icon: "📖"
    }
  ]

  // Validation functions
  const validateBrandName = (name: string): string | null => {
    if (!name.trim()) return "Brand name is required"
    if (name.trim().length < 2) return "Brand name must be at least 2 characters"
    if (name.trim().length > 50) return "Brand name must be less than 50 characters"
    return null
  }

  const validateFocusTopic = (topic: string): string | null => {
    if (!topic.trim()) return "Focus topic is required"
    if (topic.trim().length < 3) return "Focus topic must be at least 3 characters"
    if (topic.trim().length > 100) return "Focus topic must be less than 100 characters"
    return null
  }

  // Question generation function
  const generateQuestions = async () => {
    const brandError = validateBrandName(brandName)
    const topicError = validateFocusTopic(selectedTopic)
    
    setBrandNameError(brandError)
    setFocusTopicError(topicError)
    setPersonaError(null)
    
    if (brandError || topicError) {
      return
    }

    if (!selectedPersona) {
      setPersonaError("Please select a persona")
      return
    }

    setQuestionsLoading(true)
    setQuestionsError(null)
    setQuestionProgress(0)

    try {
      // Set auth token
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      // Simulate progress
      const progressInterval = setInterval(() => {
        setQuestionProgress(prev => Math.min(prev + 10, 90))
      }, 200)

      // Generate questions using the API
      const response = await apiClient.generateQuestions({
        brandName,
        focusTopic: selectedTopic,
        persona: selectedPersona,
        userId: user?.id
      })
      
      clearInterval(progressInterval)
      setQuestionProgress(100)
      
      if (response.questions && Array.isArray(response.questions)) {
        setGeneratedQuestions(response.questions)
        setCurrentStep(2)
        toast.success('Questions Generated', 'Your analysis questions are ready for review.')
      } else {
        throw new Error('Invalid response format from question generation API')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate questions'
      setQuestionsError(errorMessage)
      toast.error('Question Generation Failed', errorMessage)
    } finally {
      setQuestionsLoading(false)
      setQuestionProgress(0)
    }
  }

  const retryQuestionGeneration = () => {
    generateQuestions()
  }

  const handleAnalyzeBrand = async () => {
    setIsLoading(true)
    setAnalysisError(null)
    setAnalysisErrorType(null)
    setAnalysisErrorSuggestions([])
    
    try {
      // Set auth token
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      // Perform real brand analysis using generated questions
      const analysisResponse = await apiClient.analyzeBrand({
        brandName,
        focusTopic: selectedTopic,
        userId: user?.id
      })
      
      setAnalysisData(analysisResponse)
      setCurrentStep(3)
      toast.success('Analysis Complete', 'Your brand analysis report is ready.')

      // Save the report to storage
      if (user?.id && analysisResponse) {
        try {
          const saveResponse = await apiClient.saveReport({
            brand_name: brandName,
            topic: selectedTopic,
            persona: selectedPersona,
            user_id: user.id,
            overall_score: analysisResponse.overallScore,
            sentiment_score: analysisResponse.sentimentScore,
            visibility_score: analysisResponse.visibilityScore || 0,
            crawlability_score: analysisResponse.crawlabilityScore || 0,
            sentiment_breakdown: analysisResponse.sentimentBreakdown || {
              positive: 50,
              negative: 25,
              neutral: 25
            },
            tone_indicators: analysisResponse.toneIndicators || [],
            keywords: {
              primary: analysisResponse.keywords || [],
              secondary: []
            },
            website_url: analysisResponse.websiteUrl || '',
            processing_time_ms: 0, // This would need to be tracked
            questions: generatedQuestions,
            analysis_id: analysisResponse.analysisId,
            brand_mentions: analysisResponse.topBrands?.reduce((acc, brand) => {
              acc[brand.name] = brand.mentions;
              return acc;
            }, {} as Record<string, number>) || {}
          })
          
          if (saveResponse.success) {
            toast.success('Report Saved', 'Your analysis has been saved to your history.')
          } else {
            // Don't show error to user - report saving is not critical
          }
        } catch (saveError) {
          // Don't show error to user - report saving is not critical
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze brand'
      const errorType = (err as { errorType?: ErrorType })?.errorType || 'generic'
      const suggestions = (err as { suggestions?: string[] })?.suggestions || []
      
      setAnalysisError(errorMessage)
      setAnalysisErrorType(errorType)
      setAnalysisErrorSuggestions(suggestions)
      toast.error('Analysis Failed', errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const steps = [
    { id: 1, name: "Brand & Topic" },
    { id: 2, name: "LLM Questions" },
    { id: 3, name: "Analysis Report" },
  ]

  return (
    <>
      <ToastContainer toasts={toast.toasts} />
      <div className="min-h-screen flex flex-col">
        <TopNav />
        <div className="min-h-screen bg-gray-50 flex-1">
          <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Brand Analysis</h1>
        <p className="text-lg text-gray-600 mb-8">
          Analyze your brand presence across AI platforms and optimize your website for AI readability
        </p>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-8">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm",
                  currentStep >= step.id ? "bg-aws-primary" : "bg-gray-300",
                )}
              >
                {currentStep > step.id ? <CheckCircle className="w-4 h-4" /> : step.id}
              </div>
              <span
                className={cn(
                  "ml-2 mr-4 text-sm font-medium",
                  currentStep >= step.id ? "text-aws-primary" : "text-gray-500",
                )}
              >
                {step.name}
              </span>
              {step.id < steps.length && (
                <div className={cn("h-0.5 w-16", currentStep > step.id ? "bg-aws-primary" : "bg-gray-300")} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Brand Selection & Setup */}
        {currentStep === 1 && (
          <Card className="aws-static-card p-6 mb-8">
            <CardHeader className="pb-6">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <Eye className="w-5 h-5" /> Step 1: Brand Analysis Setup
              </CardTitle>
              <CardDescription>Configure your brand analysis with name, focus area, and analysis perspective.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Brand Name Card */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">1</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Brand Name</h3>
                    <span className="text-red-500 text-sm">*</span>
                  </div>
                  <Input
                    placeholder="e.g., Apple, Google, Nike"
                    value={brandName}
                    onChange={(e) => {
                      setBrandName(e.target.value)
                      setBrandNameError(null)
                    }}
                    className={cn("w-full", brandNameError && "border-red-500")}
                  />
                  {brandNameError && (
                    <p className="text-red-500 text-xs mt-2">{brandNameError}</p>
                  )}
                </div>

                {/* Focus Topic Card */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-green-600 font-semibold text-sm">2</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Focus Topic</h3>
                    <span className="text-red-500 text-sm">*</span>
                  </div>
                  <Input
                    placeholder="e.g., sustainability, innovation"
                    value={selectedTopic || ""}
                    onChange={(e) => {
                      setSelectedTopic(e.target.value)
                      setFocusTopicError(null)
                    }}
                    className={cn("w-full", focusTopicError && "border-red-500")}
                  />
                  {focusTopicError && (
                    <p className="text-red-500 text-xs mt-2">{focusTopicError}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">Specific area of analysis</p>
                </div>

                {/* Analysis Persona Card */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                      <span className="text-purple-600 font-semibold text-sm">3</span>
                    </div>
                    <h3 className="font-medium text-gray-900">Analysis Persona</h3>
                    <span className="text-red-500 text-sm">*</span>
                  </div>
                  <Select 
                    value={selectedPersona} 
                    onValueChange={(value) => {
                      setSelectedPersona(value)
                      setPersonaError(null)
                    }}
                  >
                    <SelectTrigger className={cn("w-full", personaError && "border-red-500")}>
                      <SelectValue placeholder="Choose perspective" />
                    </SelectTrigger>
                    <SelectContent>
                      {personaOptions.map((persona) => (
                        <SelectItem key={persona.value} value={persona.value}>
                          <div className="flex items-center gap-2">
                            <span>{persona.icon}</span>
                            <div>
                              <div className="font-medium">{persona.label}</div>
                              <div className="text-xs text-gray-500">{persona.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {personaError && (
                    <p className="text-red-500 text-xs mt-2">{personaError}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">Analysis perspective</p>
                </div>
              </div>

              {/* Current Selection Summary */}
              {brandName && selectedTopic && selectedPersona && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">Analysis Preview</h4>
                  <p className="text-sm text-gray-700">
                    Analyzing <span className="font-semibold text-blue-600">{brandName}</span> from a{' '}
                    <span className="font-semibold text-purple-600">
                      {personaOptions.find(p => p.value === selectedPersona)?.icon}{' '}
                      {personaOptions.find(p => p.value === selectedPersona)?.label}
                    </span>{' '}
                    perspective, focusing on <span className="font-semibold text-green-600">{selectedTopic}</span>
                  </p>
                </div>
              )}

              {/* Generate Questions Button */}
              <div className="flex justify-center">
                <Button 
                  onClick={generateQuestions} 
                  className="aws-button px-8"
                  disabled={questionsLoading}
                  size="lg"
                >
                  {questionsLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Generate Analysis Questions
                    </>
                  )}
                </Button>
              </div>
              
              {/* Error State */}
              {questionsError && (
                <div className="mt-6">
                  <ErrorState
                    title="Question Generation Failed"
                    message={questionsError}
                    onRetry={retryQuestionGeneration}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: Questions to ask LLMs */}
        {currentStep === 2 && (
          <Card className="aws-static-card p-6 mb-8">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <Search className="w-5 h-5" /> Step 2: Generated Analysis Questions
              </CardTitle>
              <CardDescription>
                AI-generated questions tailored for {brandName} from a {selectedPersona} perspective
                {selectedTopic && ` focused on ${selectedTopic}`}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="block text-sm font-medium text-gray-700 mb-4">
                  Persona-Specific Questions ({personaOptions.find(p => p.value === selectedPersona)?.icon} {personaOptions.find(p => p.value === selectedPersona)?.label}):
                </p>
                <div className="space-y-3">
                  {generatedQuestions.length > 0 ? (
                    generatedQuestions.map((question, index) => (
                      <div key={index} className="flex items-start bg-gray-50 p-3 rounded-lg">
                        <span className="mr-3 text-aws-primary font-semibold">{index + 1}.</span>
                        <span className="text-sm text-gray-700">{question}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No questions generated yet. Please go back and generate questions.</p>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  These questions are tailored based on your selected persona and will be used to query AI platforms about your brand.
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <Button onClick={() => setCurrentStep(1)} variant="outline" className="aws-button-outline-large flex-1">
                  Back: Modify Selection
                </Button>
                <Button 
                  onClick={handleAnalyzeBrand} 
                  className="aws-button flex-1"
                  disabled={generatedQuestions.length === 0}
                >
                  Analyze Brand <Search className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Question Generation Loading Overlay */}
        {questionsLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center shadow-2xl">
              <div className="mb-6">
                <Loader2 className="h-16 w-16 animate-spin text-purple-500 mx-auto mb-4" />
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div className="bg-purple-500 h-2 rounded-full animate-pulse" style={{ width: `${questionProgress}%` }}></div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Generating Questions for &quot;{brandName}&quot;...
              </h3>
              <p className="text-gray-600 mb-4">
                Our AI is creating personalized analysis questions from a{' '}
                <span className="font-semibold text-purple-600">
                  {personaOptions.find(p => p.value === selectedPersona)?.icon}{' '}
                  {personaOptions.find(p => p.value === selectedPersona)?.label}
                </span>{' '}
                perspective.
              </p>
              <div className="bg-purple-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-purple-700 font-medium">
                  🤖 Creating 3 targeted questions...
                </p>
              </div>
              <div className="text-xs text-gray-500">
                <p>• Analyzing {selectedTopic} focus area</p>
                <p>• Applying {selectedPersona} perspective</p>
                <p>• Optimizing for AI platform queries</p>
              </div>
            </div>
          </div>
        )}

        {/* Brand Analysis Loading Overlay */}
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center shadow-2xl">
              <div className="mb-6">
                <Loader2 className="h-16 w-16 animate-spin text-blue-500 mx-auto mb-4" />
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div className="bg-blue-500 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Analyzing &quot;{brandName}&quot;...
              </h3>
              <p className="text-gray-600 mb-4">
                We&apos;re querying multiple AI platforms to analyze your brand presence. This comprehensive analysis takes a few moments.
              </p>
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-700 font-medium">
                  ☕ Perfect time to grab a coffee! This may take 2-3 minutes.
                </p>
              </div>
              <div className="text-xs text-gray-500">
                <p>• Querying Claude, ChatGPT, and Gemini</p>
                <p>• Analyzing sentiment and mentions</p>
                <p>• Generating comprehensive report</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Real Analysis Report */}
        {currentStep === 3 && !isLoading && analysisData && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Brand Analysis Report: {brandName}
              </h2>
              <p className="text-gray-600">
                Comprehensive AI platform analysis focused on {selectedTopic} from a{' '}
                {personaOptions.find(p => p.value === selectedPersona)?.icon}{' '}
                {personaOptions.find(p => p.value === selectedPersona)?.label} perspective
              </p>
            </div>
            
            <BrandAnalysisCharts 
              analysisData={analysisData}
              brandName={brandName}
            />

            <div className="flex justify-center mt-8">
              <Button onClick={() => setCurrentStep(1)} className="aws-button">
                Start New Analysis
              </Button>
            </div>
          </>
        )}

        {/* Analysis Error State */}
        {currentStep === 3 && !isLoading && analysisError && (
          <div className="mt-6">
            <ErrorState
              title="Analysis Failed"
              message={analysisError}
              errorType={analysisErrorType || undefined}
              suggestions={analysisErrorSuggestions}
              onRetry={() => {
                setCurrentStep(2)
                setAnalysisError(null)
                setAnalysisErrorType(null)
                setAnalysisErrorSuggestions([])
              }}
            />
          </div>
        )}
          </main>
          <Footer />
        </div>
      </div>
    </>
  )
}