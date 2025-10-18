"use client"

import { useState } from "react"
import { useUser, useAuth } from '@clerk/nextjs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Eye, Loader2, CheckCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import { MainContentWrapper } from "@/components/main-content-wrapper"
import { TopNav } from "@/components/top-nav"
import { Footer } from "@/components/footer"
import { apiClient, BrandAnalysisResponse } from '@/lib/api-client'
import { ErrorState, ValidationError, ErrorType } from "@/components/ui/error-state"
import { ProgressLoading, AIServiceLoading } from "@/components/ui/loading-skeleton"
import { useRouter } from 'next/navigation'
import { useToast, ToastContainer } from '@/components/ui/toast-notification'
import EnhancedAnalysisReport from '@/components/enhanced-analysis-report'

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
  const [dashboardData, setDashboardData] = useState<BrandAnalysisResponse | null>(null)
  const [competitiveData, setCompetitiveData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorType, setErrorType] = useState<ErrorType>('generic')
  const [retryCount, setRetryCount] = useState(0)
  const [focusTopicError, setFocusTopicError] = useState<string | null>(null)
  const [brandNameError, setBrandNameError] = useState<string | null>(null)
  const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([])
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [questionsError, setQuestionsError] = useState<string | null>(null)
  const [questionsErrorType, setQuestionsErrorType] = useState<ErrorType>('generic')
  const [questionsRetryCount, setQuestionsRetryCount] = useState(0)
  const [analysisProgress, setAnalysisProgress] = useState(0)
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

              {/* Placeholder for steps */}
              <div className="text-center py-8">
                <p>Brand Analysis Steps Will Go Here</p>
              </div>

            </main>
            <Footer />
          </div>
        </MainContentWrapper>
      </SidebarProvider>
    </>
  )
}