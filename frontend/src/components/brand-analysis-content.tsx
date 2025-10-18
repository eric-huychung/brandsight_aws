"use client"

import { useState } from "react"
import { useUser, useAuth } from '@clerk/nextjs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Eye, Loader2, CheckCircle, Download, Lock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import { MainContentWrapper } from "@/components/main-content-wrapper"
import { TopNav } from "@/components/top-nav"
import { Footer } from "@/components/footer"
import { apiClient, BrandAnalysisResponse } from '@/lib/api-client'
import { ErrorState } from "@/components/ui/error-state"
import { useRouter } from 'next/navigation'
import { useToast, ToastContainer } from '@/components/ui/toast-notification'

type AnalysisStep = 1 | 2 | 3 // 1: Input, 2: Questions, 3: Report

export default function BrandAnalysisContent() {
  const { user } = useUser()
  const { getToken } = useAuth()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<AnalysisStep>(1)
  const [brandName, setBrandName] = useState("")
  const [selectedTopic, setSelectedTopic] = useState<string>("")
  const [selectedPersona, setSelectedPersona] = useState<string>("researcher")
  const [isLoading, setIsLoading] = useState(false)
  const [analysisData, setAnalysisData] = useState<BrandAnalysisResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [focusTopicError, setFocusTopicError] = useState<string | null>(null)
  const [brandNameError, setBrandNameError] = useState<string | null>(null)
  const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([])
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [questionsError, setQuestionsError] = useState<string | null>(null)
  const [questionProgress, setQuestionProgress] = useState(0)
  const [personaError, setPersonaError] = useState<string | null>(null)
  const toast = useToast()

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
    if (!user) {
      setError('Please sign in to analyze your brand')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Set auth token
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      // Call the real API
      const response = await apiClient.getBrandAnalysis(brandName)
      setAnalysisData(response)
      setCurrentStep(3) // Move to report step
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze brand'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    if (!analysisData || !user) return

    try {
      setIsLoading(true)
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      // Extract year and month from current date for now
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1

      const pdfResponse = await apiClient.generatePDFReport(brandName, year, month)
      
      // Show success message
      toast.success('PDF Report Initiated', pdfResponse.message || 'You will receive an email when ready.')
    } catch (err) {
      toast.error('PDF Generation Failed', err instanceof Error ? err.message : 'Failed to generate PDF report')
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
      <TopNav />
      <SidebarProvider defaultOpen={false}>
        <DashboardSidebar />
        <MainContentWrapper>
        <div className="min-h-screen bg-gray-50">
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

        {/* Step 1: Brand, Topic & Persona Selection */}
        {currentStep === 1 && (
          <Card className="aws-static-card p-6 mb-8">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <Eye className="w-5 h-5" /> Step 1: Brand, Topic & Persona Selection
              </CardTitle>
              <CardDescription>Enter your brand name, focus topic, and select analysis persona.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label htmlFor="brand-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Brand Name *
                </label>
                <Input
                  id="brand-name"
                  placeholder="e.g., Apple, Google, Nike"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className={cn("w-full", brandNameError && "border-red-500")}
                />
                {brandNameError && (
                  <p className="text-sm text-red-600 mt-1">{brandNameError}</p>
                )}
              </div>
              <div>
                <label htmlFor="topic-filter" className="block text-sm font-medium text-gray-700 mb-2">
                  Focus Topic *
                </label>
                <Input
                  id="topic-filter"
                  placeholder="e.g., sustainability, innovation, customer service"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className={cn("w-full", focusTopicError && "border-red-500")}
                />
                {focusTopicError && (
                  <p className="text-sm text-red-600 mt-1">{focusTopicError}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">Specify the focus area for your brand analysis.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Analysis Persona *
                </label>
                <Select value={selectedPersona} onValueChange={setSelectedPersona}>
                  <SelectTrigger className={cn("w-full", personaError && "border-red-500")}>
                    <SelectValue placeholder="Select analysis persona" />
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
                  <p className="text-sm text-red-600 mt-1">{personaError}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">Choose the perspective for your brand analysis questions.</p>
              </div>
              <Button onClick={generateQuestions} disabled={questionsLoading} className="aws-button w-full">
                {questionsLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Questions...
                  </>
                ) : (
                  "Generate Questions"
                )}
              </Button>
              
              {questionsLoading && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <p className="text-sm font-medium text-blue-900">Generating personalized analysis questions...</p>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${questionProgress}%` }}
                    />
                  </div>
                </div>
              )}
              
              {questionsError && (
                <ErrorState
                  title="Question Generation Failed"
                  message={questionsError}
                  onRetry={retryQuestionGeneration}
                />
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 2: Review Generated Questions */}
        {currentStep === 2 && (
          <Card className="aws-static-card p-6 mb-8">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <Search className="w-5 h-5" /> Step 2: Review Generated Questions
              </CardTitle>
              <CardDescription>
                AI-generated questions for your {selectedPersona} analysis of {brandName} focusing on {selectedTopic}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="block text-sm font-medium text-gray-700 mb-2">
                  Generated Questions ({selectedPersona} perspective):
                </p>
                <ul className="space-y-3 text-sm text-gray-700">
                  {generatedQuestions.map((question, index) => (
                    <li key={index} className="flex items-start bg-blue-50 p-3 rounded-lg">
                      <span className="mr-2 text-blue-600 font-bold">{index + 1}.</span> 
                      <span>{question}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-gray-500 mt-2">
                  These questions will be used to analyze your brand across AI platforms.
                </p>
              </div>
              <div className="flex justify-between gap-4">
                <Button onClick={() => setCurrentStep(1)} variant="outline" className="aws-button-outline-large flex-1">
                  Back to Edit
                </Button>
                <Button onClick={handleAnalyzeBrand} className="aws-button flex-1">
                  Analyze Brand <Search className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading Overlay */}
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
                We&apos;re querying AI platforms to analyze your brand presence. This analysis takes a few moments.
              </p>
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-700 font-medium">
                  ☕ This may take 30-60 seconds.
                </p>
              </div>
              <div className="text-xs text-gray-500">
                <p>• Querying Claude AI platform</p>
                <p>• Analyzing sentiment and mentions</p>
                <p>• Generating comprehensive report</p>
                <p className="text-gray-400 mt-2">ChatGPT & Gemini coming soon...</p>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState 
            title="Analysis Failed"
            message={error}
            onRetry={() => {
              setError(null)
              handleAnalyzeBrand()
            }}
          />
        )}

        {/* Step 3: Report */}
        {currentStep === 3 && !isLoading && analysisData && !error && (
          <>
            <Card className="aws-static-card p-6 mb-8">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold flex items-center justify-between">
                  Overall Brand Score
                  <Button 
                    onClick={handleDownloadPDF}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                    disabled={isLoading}
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </Button>
                </CardTitle>
                <CardDescription>Comprehensive analysis of {analysisData.brandName}.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="text-5xl font-bold text-green-600">{analysisData.overallScore}/100</div>
                  <p className="text-gray-600">Overall Score</p>
                </div>
                <div>
                  <div className="text-5xl font-bold text-blue-500">{Math.round(analysisData.sentimentScore * 100)}%</div>
                  <p className="text-gray-600">Sentiment Score</p>
                </div>
                <div>
                  <div className="text-5xl font-bold text-green-600">{analysisData.visibilityScore}%</div>
                  <p className="text-gray-600">Visibility Score</p>
                </div>
                <div>
                  <div className="text-5xl font-bold text-green-600">{analysisData.accuracyScore}%</div>
                  <p className="text-gray-600">Response Accuracy</p>
                </div>
              </CardContent>
            </Card>

            <Card className="aws-static-card p-6 mb-8">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold">Platform Analysis</CardTitle>
                <CardDescription>How different AI platforms mention your brand.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Real Claude Data */}
                {analysisData.platforms.map((platform, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 flex flex-col">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{platform.platform}</h3>
                      <Badge
                        className={cn(
                          "text-xs font-medium",
                          platform.sentiment === "positive" && "bg-green-100 text-green-700",
                          platform.sentiment === "neutral" && "bg-yellow-100 text-yellow-700",
                          platform.sentiment === "negative" && "bg-red-100 text-red-700",
                        )}
                      >
                        {platform.sentiment}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{platform.mentions} mentions</p>
                    <p className="text-sm italic text-gray-700">&quot;{platform.lastResponse}&quot;</p>
                  </div>
                ))}
                
                {/* Locked Platforms */}
                {['ChatGPT', 'Gemini', 'Perplexity'].map((platformName) => (
                  <div key={platformName} className="border border-gray-200 rounded-lg p-4 flex flex-col relative">
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center z-10">
                      <div className="text-center p-4">
                        <Lock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <div className="font-medium text-gray-700 mb-1">Coming Soon</div>
                        <div className="text-xs text-gray-500">{platformName} integration in development</div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mb-2 opacity-50">
                      <h3 className="text-lg font-semibold text-gray-900">{platformName}</h3>
                      <Badge className="bg-gray-100 text-gray-500 text-xs font-medium">
                        pending
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 opacity-50">--- mentions</p>
                    <div className="flex items-center mb-3 opacity-50">
                      <span className="text-sm text-gray-700 mr-2">Mentions: --</span>
                    </div>
                    <p className="text-sm italic text-gray-700 opacity-50">&quot;Analysis coming soon...&quot;</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Keywords Section */}
            {analysisData.keywords && analysisData.keywords.length > 0 && (
              <Card className="aws-static-card p-6 mb-8">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-semibold">Trending Keywords</CardTitle>
                  <CardDescription>Keywords associated with your brand mentions.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysisData.keywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-700">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recommendations Section */}
            {analysisData.recommendations && analysisData.recommendations.length > 0 && (
              <Card className="aws-static-card p-6 mb-8">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl font-semibold">Recommendations</CardTitle>
                  <CardDescription>AI-generated suggestions to improve your brand presence.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {analysisData.recommendations.map((recommendation, index) => (
                      <li key={index} className="flex items-start text-gray-700">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-1 shrink-0" />
                        <span>{recommendation}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-center gap-4 mt-8">
              <Button onClick={() => router.push('/dashboard')} variant="outline" className="aws-button-outline">
                View Dashboard
              </Button>
              <Button onClick={() => setCurrentStep(1)} className="aws-button">
                Start New Analysis
              </Button>
            </div>
          </>
        )}
          </main>
          <Footer />
        </div>
      </MainContentWrapper>
      </SidebarProvider>
    </>
  )
}