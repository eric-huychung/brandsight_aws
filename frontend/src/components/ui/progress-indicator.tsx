'use client'

import { useState, useEffect } from 'react'
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle, AlertCircle, Clock, RefreshCw, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ProgressStep {
  id: string
  label: string
  description?: string
  estimatedDuration?: number // in seconds
}

export interface ProgressIndicatorProps {
  title: string
  description?: string
  steps: ProgressStep[]
  currentStep: number
  progress: number // 0-100
  status: 'loading' | 'success' | 'error' | 'cancelled'
  error?: string
  retryCount?: number
  maxRetries?: number
  estimatedTimeRemaining?: number
  onRetry?: () => void
  onCancel?: () => void
  showDetailedProgress?: boolean
  className?: string
}

export function ProgressIndicator({
  title,
  description,
  steps,
  currentStep,
  progress,
  status,
  error,
  retryCount = 0,
  maxRetries = 3,
  estimatedTimeRemaining,
  onRetry,
  onCancel,
  showDetailedProgress = true,
  className
}: ProgressIndicatorProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)

  // Animate progress changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress)
    }, 100)
    return () => clearTimeout(timer)
  }, [progress])

  // Track elapsed time
  useEffect(() => {
    if (status === 'loading') {
      const interval = setInterval(() => {
        setElapsedTime(prev => prev + 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [status])

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'error':
        return <AlertCircle className="w-6 h-6 text-red-500" />
      case 'cancelled':
        return <X className="w-6 h-6 text-gray-500" />
      default:
        return <Clock className="w-6 h-6 text-gray-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'loading':
        return 'border-blue-200 bg-blue-50'
      case 'success':
        return 'border-green-200 bg-green-50'
      case 'error':
        return 'border-red-200 bg-red-50'
      case 'cancelled':
        return 'border-gray-200 bg-gray-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  const formatTime = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds}s`
    }
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  return (
    <Card className={cn("border-2", getStatusColor(), className)}>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          {getStatusIcon()}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {description && (
              <p className="text-sm text-gray-600">{description}</p>
            )}
          </div>
          {status === 'loading' && onCancel && (
            <Button
              onClick={onCancel}
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              {status === 'success' ? 'Complete' : 
               status === 'error' ? 'Failed' :
               status === 'cancelled' ? 'Cancelled' : 'Progress'}
            </span>
            <span className="text-sm text-gray-600">
              {Math.round(animatedProgress)}%
            </span>
          </div>
          <Progress 
            value={animatedProgress} 
            className={cn(
              "h-2",
              status === 'error' && "bg-red-100",
              status === 'success' && "bg-green-100"
            )}
          />
        </div>

        {/* Steps */}
        {showDetailedProgress && steps.length > 0 && (
          <div className="mb-4">
            <div className="space-y-2">
              {steps.map((step, index) => {
                const isCompleted = index < currentStep
                const isCurrent = index === currentStep
                const isPending = index > currentStep

                return (
                  <div key={step.id} className="flex items-center gap-3">
                    <div className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                      isCompleted && "bg-green-500 text-white",
                      isCurrent && status === 'loading' && "bg-blue-500 text-white animate-pulse",
                      isCurrent && status === 'error' && "bg-red-500 text-white",
                      isPending && "bg-gray-300 text-gray-600"
                    )}>
                      {isCompleted ? "✓" : 
                       isCurrent && status === 'error' ? "!" :
                       index + 1}
                    </div>
                    <div className="flex-1">
                      <span className={cn(
                        "text-sm",
                        isCompleted && "text-green-700 font-medium",
                        isCurrent && "text-blue-700 font-medium",
                        isPending && "text-gray-500"
                      )}>
                        {step.label}
                      </span>
                      {step.description && isCurrent && (
                        <p className="text-xs text-gray-500 mt-1">
                          {step.description}
                        </p>
                      )}
                    </div>
                    {step.estimatedDuration && isCurrent && status === 'loading' && (
                      <Badge variant="outline" className="text-xs">
                        ~{step.estimatedDuration}s
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Time Information */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>Elapsed: {formatTime(elapsedTime)}</span>
            </div>
            {estimatedTimeRemaining && status === 'loading' && (
              <div className="flex items-center gap-1">
                <span>Remaining: ~{formatTime(estimatedTimeRemaining)}</span>
              </div>
            )}
          </div>
          {retryCount > 0 && (
            <Badge variant="outline" className="text-xs">
              Attempt {retryCount + 1} of {maxRetries}
            </Badge>
          )}
        </div>

        {/* Error Message */}
        {status === 'error' && error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium mb-1">Error occurred:</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {status === 'error' && onRetry && retryCount < maxRetries && (
            <Button
              onClick={onRetry}
              variant="outline"
              size="sm"
              className="text-red-700 border-red-300 hover:bg-red-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry ({maxRetries - retryCount} left)
            </Button>
          )}
          
          {status === 'success' && (
            <div className="flex items-center gap-2 text-sm text-green-700">
              <CheckCircle className="w-4 h-4" />
              <span>Completed successfully in {formatTime(elapsedTime)}</span>
            </div>
          )}
          
          {status === 'cancelled' && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <X className="w-4 h-4" />
              <span>Operation cancelled</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Simplified version for inline use
export function InlineProgressIndicator({
  progress,
  status,
  message,
  showPercentage = true
}: {
  progress: number
  status: 'loading' | 'success' | 'error'
  message: string
  showPercentage?: boolean
}) {
  const getStatusColor = () => {
    switch (status) {
      case 'loading':
        return 'text-blue-600'
      case 'success':
        return 'text-green-600'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="w-4 h-4 animate-spin" />
      case 'success':
        return <CheckCircle className="w-4 h-4" />
      case 'error':
        return <AlertCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className={cn("flex items-center gap-2", getStatusColor())}>
        {getIcon()}
        <span className="text-sm font-medium">{message}</span>
      </div>
      <div className="flex-1">
        <Progress value={progress} className="h-1" />
      </div>
      {showPercentage && (
        <span className="text-xs text-gray-500 min-w-[3rem] text-right">
          {Math.round(progress)}%
        </span>
      )}
    </div>
  )
}