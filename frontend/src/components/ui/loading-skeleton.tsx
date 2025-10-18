import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Loader2, Clock, Zap, Brain } from "lucide-react"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

export function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
        <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
      </div>
      
      {/* Stats cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Content skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                <div className="h-4 bg-gray-200 rounded w-20"></div>
              </div>
              <div className="h-6 bg-gray-200 rounded w-12 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6", 
    lg: "w-8 h-8"
  }
  
  return (
    <div className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-gray-300 border-t-blue-600`}></div>
  )
}

interface ProgressLoadingProps {
  title: string
  description?: string
  progress?: number
  steps?: string[]
  currentStep?: number
  estimatedTime?: string
  showRetryInfo?: boolean
  retryCount?: number
  maxRetries?: number
}

export function ProgressLoading({
  title,
  description,
  progress = 0,
  steps = [],
  currentStep = 0,
  estimatedTime,
  showRetryInfo = false,
  retryCount = 0,
  maxRetries = 3
}: ProgressLoadingProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress)
    }, 100)
    return () => clearTimeout(timer)
  }, [progress])

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-blue-800 mb-2">{title}</h3>
          {description && (
            <p className="text-blue-700 text-sm mb-4">{description}</p>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-blue-700">Progress</span>
            <span className="text-sm text-blue-600">{Math.round(animatedProgress)}%</span>
          </div>
          <Progress value={animatedProgress} className="h-2" />
        </div>

        {/* Steps */}
        {steps.length > 0 && (
          <div className="mb-4">
            <div className="space-y-2">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                    index < currentStep ? "bg-green-500 text-white" :
                    index === currentStep ? "bg-blue-500 text-white animate-pulse" :
                    "bg-gray-300 text-gray-600"
                  )}>
                    {index < currentStep ? "✓" : index + 1}
                  </div>
                  <span className={cn(
                    "text-sm",
                    index < currentStep ? "text-green-700 font-medium" :
                    index === currentStep ? "text-blue-700 font-medium" :
                    "text-gray-500"
                  )}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Time Estimate */}
        {estimatedTime && (
          <div className="flex items-center justify-center gap-2 text-sm text-blue-600 mb-4">
            <Clock className="w-4 h-4" />
            <span>Estimated time: {estimatedTime}</span>
          </div>
        )}

        {/* Retry Information */}
        {showRetryInfo && retryCount > 0 && (
          <div className="bg-blue-100 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <Zap className="w-4 h-4" />
              <span>Retry attempt {retryCount} of {maxRetries}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface AILoadingProps {
  operation: 'question_generation' | 'brand_analysis' | 'competitive_analysis'
  brandName?: string
  focusTopic?: string
  progress?: number
  retryCount?: number
  maxRetries?: number
}

export function AIServiceLoading({
  operation,
  brandName,
  focusTopic,
  progress = 0,
  retryCount = 0,
  maxRetries = 3
}: AILoadingProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [animatedProgress, setAnimatedProgress] = useState(0)

  const operationConfig = {
    question_generation: {
      title: 'Generating AI Questions',
      description: `Creating 3 focused questions about ${brandName} regarding ${focusTopic}`,
      steps: [
        'Connecting to Claude AI',
        'Analyzing focus topic',
        'Generating questions',
        'Validating relevance'
      ],
      estimatedTime: '5-10 seconds',
      icon: Brain
    },
    brand_analysis: {
      title: 'Analyzing Brand',
      description: `Performing comprehensive analysis of ${brandName}`,
      steps: [
        'Querying AI platforms',
        'Analyzing sentiment',
        'Processing mentions',
        'Generating insights'
      ],
      estimatedTime: '30-60 seconds',
      icon: Zap
    },
    competitive_analysis: {
      title: 'Competitive Analysis',
      description: `Comparing ${brandName} with competitors`,
      steps: [
        'Identifying competitors',
        'Gathering market data',
        'Analyzing positioning',
        'Creating comparisons'
      ],
      estimatedTime: '15-30 seconds',
      icon: Zap
    }
  }

  const config = operationConfig[operation]
  const Icon = config.icon

  useEffect(() => {
    const progressTimer = setInterval(() => {
      setAnimatedProgress(prev => {
        if (prev < progress) {
          return Math.min(prev + 2, progress)
        }
        return prev
      })
    }, 100)

    const stepTimer = setInterval(() => {
      setCurrentStep(prev => {
        const maxStep = config.steps.length - 1
        const targetStep = Math.floor((animatedProgress / 100) * maxStep)
        return Math.min(targetStep, maxStep)
      })
    }, 1000)

    return () => {
      clearInterval(progressTimer)
      clearInterval(stepTimer)
    }
  }, [progress, config.steps.length, animatedProgress])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md mx-4 shadow-2xl">
        <div className="text-center mb-6">
          <Icon className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">{config.title}</h3>
          <p className="text-gray-600 text-sm">{config.description}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-blue-600">{Math.round(animatedProgress)}%</span>
          </div>
          <Progress value={animatedProgress} className="h-3" />
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-6">
          {config.steps.map((step, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                index < currentStep ? "bg-green-500 text-white" :
                index === currentStep ? "bg-blue-500 text-white animate-pulse" :
                "bg-gray-300 text-gray-600"
              )}>
                {index < currentStep ? "✓" : index + 1}
              </div>
              <span className={cn(
                "text-sm transition-all",
                index < currentStep ? "text-green-700 font-medium" :
                index === currentStep ? "text-blue-700 font-medium" :
                "text-gray-500"
              )}>
                {step}
              </span>
            </div>
          ))}
        </div>

        {/* Time Estimate */}
        <div className="flex items-center justify-center gap-2 text-sm text-gray-600 mb-4">
          <Clock className="w-4 h-4" />
          <span>Estimated time: {config.estimatedTime}</span>
        </div>

        {/* Retry Information */}
        {retryCount > 0 && (
          <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <Zap className="w-4 h-4" />
              <span>Retry attempt {retryCount} of {maxRetries}</span>
            </div>
            <p className="text-xs text-blue-600 mt-1">
              Previous attempt failed, retrying with enhanced error handling
            </p>
          </div>
        )}
      </div>
    </div>
  )
}