import { AlertTriangle, RefreshCw, Wifi, Clock, Shield, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type ErrorType = 
  | 'network' 
  | 'validation' 
  | 'authentication' 
  | 'rate_limit' 
  | 'server' 
  | 'ai_service' 
  | 'timeout'
  | 'incomplete_analysis'
  | 'generic'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  details?: string
  showDetails?: boolean
  errorType?: ErrorType
  retryCount?: number
  maxRetries?: number
  isRetrying?: boolean
  suggestions?: string[]
}

const ERROR_CONFIG = {
  network: {
    icon: Wifi,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    title: 'Connection Problem',
    defaultMessage: 'Unable to connect to our servers. Please check your internet connection.',
    suggestions: [
      'Check your internet connection',
      'Try refreshing the page',
      'Contact support if the problem persists'
    ]
  },
  validation: {
    icon: AlertCircle,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    title: 'Input Validation Error',
    defaultMessage: 'Please check your input and try again.',
    suggestions: [
      'Verify all required fields are filled',
      'Check input format requirements',
      'Ensure focus topic is at least 3 characters'
    ]
  },
  authentication: {
    icon: Shield,
    color: 'text-red-500',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    title: 'Authentication Required',
    defaultMessage: 'Please sign in to continue.',
    suggestions: [
      'Sign in to your account',
      'Check if your session has expired',
      'Try signing out and back in'
    ]
  },
  rate_limit: {
    icon: Clock,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    title: 'Rate Limit Exceeded',
    defaultMessage: 'Too many requests. Please wait a moment before trying again.',
    suggestions: [
      'Wait a few minutes before retrying',
      'Consider upgrading your plan for higher limits',
      'Contact support if you need immediate access'
    ]
  },
  server: {
    icon: AlertTriangle,
    color: 'text-red-500',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    title: 'Server Error',
    defaultMessage: 'Our servers are experiencing issues. Please try again later.',
    suggestions: [
      'Try again in a few minutes',
      'Check our status page for updates',
      'Contact support if the issue persists'
    ]
  },
  ai_service: {
    icon: AlertTriangle,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    title: 'AI Service Unavailable',
    defaultMessage: 'The AI analysis service is temporarily unavailable.',
    suggestions: [
      'Try again in a few moments',
      'The service will automatically retry',
      'Fallback options may be available'
    ]
  },
  timeout: {
    icon: Clock,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    title: 'Request Timeout',
    defaultMessage: 'The request took too long to complete.',
    suggestions: [
      'Try again with a simpler request',
      'Check your internet connection',
      'The operation may still be processing'
    ]
  },
  incomplete_analysis: {
    icon: AlertCircle,
    color: 'text-amber-500',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    title: 'Analysis Incomplete',
    defaultMessage: 'The analysis could not be completed due to missing data.',
    suggestions: [
      'Click "Analyze Brand" in step 2 to retry the analysis',
      'Ensure all AI services are working properly',
      'Try again in a few moments if the issue persists'
    ]
  },
  generic: {
    icon: AlertTriangle,
    color: 'text-red-500',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    title: 'Something went wrong',
    defaultMessage: 'An unexpected error occurred.',
    suggestions: [
      'Try refreshing the page',
      'Check your internet connection',
      'Contact support if the problem continues'
    ]
  }
}

export function ErrorState({ 
  title,
  message, 
  onRetry, 
  details,
  showDetails = false,
  errorType = 'generic',
  retryCount = 0,
  maxRetries = 3,
  isRetrying = false,
  suggestions
}: ErrorStateProps) {
  const config = ERROR_CONFIG[errorType]
  const Icon = config.icon
  const displayTitle = title || config.title
  const displaySuggestions = suggestions || config.suggestions

  return (
    <Card className={cn("border-2", config.borderColor, config.bgColor)}>
      <CardContent className="p-6 text-center">
        <Icon className={cn("w-12 h-12 mx-auto mb-4", config.color)} />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{displayTitle}</h3>
        <p className="text-gray-700 mb-4">{message}</p>
        
        {/* Retry Information */}
        {retryCount > 0 && (
          <div className="mb-4">
            <Badge variant="outline" className="text-xs">
              Attempt {retryCount} of {maxRetries}
            </Badge>
          </div>
        )}
        
        {/* Suggestions */}
        {displaySuggestions.length > 0 && (
          <div className="mb-4 text-left bg-white/50 rounded-lg p-3 border">
            <h4 className="text-sm font-medium text-gray-800 mb-2">💡 Suggestions:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              {displaySuggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-gray-400 mr-2">•</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {/* Technical Details */}
        {showDetails && details && (
          <details className="mb-4 text-left">
            <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 font-medium">
              🔧 Technical Details
            </summary>
            <pre className="mt-2 p-3 bg-gray-100 rounded text-xs text-gray-800 overflow-auto max-h-32">
              {details}
            </pre>
          </details>
        )}
        
        {/* Retry Button */}
        {onRetry && (
          <Button 
            onClick={onRetry} 
            variant="outline" 
            className={cn(
              "border-2 font-medium",
              config.borderColor.replace('border-', 'border-'),
              config.color.replace('text-', 'text-'),
              config.bgColor.replace('bg-', 'hover:bg-')
            )}
            disabled={isRetrying}
          >
            <RefreshCw className={cn("w-4 h-4 mr-2", isRetrying && "animate-spin")} />
            {isRetrying ? 'Retrying...' : 'Try Again'}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

export function InlineError({ 
  message, 
  onRetry, 
  errorType = 'generic',
  isRetrying = false 
}: { 
  message: string
  onRetry?: () => void
  errorType?: ErrorType
  isRetrying?: boolean
}) {
  const config = ERROR_CONFIG[errorType]
  const Icon = config.icon

  return (
    <div className={cn(
      "flex items-center gap-3 p-3 rounded-lg border",
      config.bgColor,
      config.borderColor
    )}>
      <Icon className={cn("w-4 h-4 flex-shrink-0", config.color)} />
      <span className="flex-1 text-sm text-gray-700">{message}</span>
      {onRetry && (
        <Button 
          onClick={onRetry} 
          size="sm" 
          variant="ghost" 
          className={cn(
            "h-auto p-1 hover:bg-white/50",
            config.color
          )}
          disabled={isRetrying}
        >
          <RefreshCw className={cn("w-3 h-3", isRetrying && "animate-spin")} />
        </Button>
      )}
    </div>
  )
}

// Enhanced validation error component
export function ValidationError({ 
  message, 
  suggestions = [] 
}: { 
  field: string
  message: string
  suggestions?: string[]
}) {
  return (
    <div className="mt-1 text-sm">
      <div className="flex items-center gap-2 text-red-600 mb-1">
        <AlertCircle className="w-3 h-3" />
        <span className="font-medium">{message}</span>
      </div>
      {suggestions.length > 0 && (
        <ul className="text-xs text-red-500 ml-5 space-y-0.5">
          {suggestions.map((suggestion, index) => (
            <li key={index}>• {suggestion}</li>
          ))}
        </ul>
      )}
    </div>
  )
}