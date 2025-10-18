"use client"

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  AlertTriangle, 
  RefreshCw, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp,
  ExternalLink,
  Clock,
  Wifi,
  Server,
  Zap
} from 'lucide-react'
import { cn } from "@/lib/utils"
import { useState } from 'react'

interface CompetitiveErrorStateProps {
  error: string
  onRetry?: () => void
  onReset?: () => void
  showDetails?: boolean
  className?: string
}

interface ErrorInfo {
  type: 'network' | 'api' | 'validation' | 'timeout' | 'rate_limit' | 'unknown'
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  suggestions: string[]
}

export default function CompetitiveErrorState({
  error,
  onRetry,
  onReset,
  showDetails = false,
  className
}: CompetitiveErrorStateProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Determine error type and provide contextual information
  const getErrorInfo = (errorMessage: string): ErrorInfo => {
    const message = errorMessage.toLowerCase()

    // Check for specific competitive analysis error patterns
    if (message.includes('claude') || message.includes('ai service') || message.includes('ai analysis')) {
      return {
        type: 'api',
        title: 'AI Service Unavailable',
        description: 'Our AI analysis service is temporarily unavailable',
        icon: Server,
        color: 'text-red-500',
        suggestions: [
          'Try again in 2-3 minutes',
          'Reduce the number of competitors to lighten the load',
          'Check our status page for service updates',
          'Contact support if the issue persists'
        ]
      }
    }

    if (message.includes('rate limit') || message.includes('throttling') || message.includes('too many requests')) {
      return {
        type: 'rate_limit',
        title: 'Rate Limit Exceeded',
        description: 'You\'ve reached the limit for competitive analysis requests',
        icon: Zap,
        color: 'text-yellow-500',
        suggestions: [
          'Wait 5-10 minutes before making another request',
          'Consider upgrading your plan for higher limits',
          'Batch multiple analyses together when possible',
          'Spread out your requests over time'
        ]
      }
    }

    if (message.includes('timeout') || message.includes('timed out') || message.includes('taking longer than expected')) {
      return {
        type: 'timeout',
        title: 'Analysis Timeout',
        description: 'The competitive analysis took too long to complete',
        icon: Clock,
        color: 'text-orange-500',
        suggestions: [
          'Reduce the number of competitors (try 3-5 instead of 10)',
          'Use a more specific focus topic',
          'Try again during off-peak hours',
          'Break large analyses into smaller batches'
        ]
      }
    }

    if (message.includes('validation') || message.includes('invalid') || message.includes('check your input')) {
      return {
        type: 'validation',
        title: 'Invalid Input',
        description: 'Please check your input parameters and try again',
        icon: AlertTriangle,
        color: 'text-amber-500',
        suggestions: [
          'Ensure brand name is 1-100 characters long',
          'Focus topic must be at least 3 characters',
          'Provide 1-10 competitor names',
          'Check that all fields contain valid text'
        ]
      }
    }

    if (message.includes('network') || message.includes('connection') || message.includes('unable to connect')) {
      return {
        type: 'network',
        title: 'Network Connection Error',
        description: 'Unable to connect to the competitive analysis service',
        icon: Wifi,
        color: 'text-red-500',
        suggestions: [
          'Check your internet connection',
          'Try refreshing the page',
          'Disable VPN if you\'re using one',
          'Contact support if the issue persists'
        ]
      }
    }

    if (message.includes('quota') || message.includes('exceeded your') || message.includes('upgrade your plan')) {
      return {
        type: 'rate_limit',
        title: 'Quota Exceeded',
        description: 'You\'ve exceeded your analysis quota for this period',
        icon: Zap,
        color: 'text-red-500',
        suggestions: [
          'Upgrade your plan for more analysis credits',
          'Wait until your quota resets next month',
          'Contact sales for enterprise options',
          'Prioritize your most important analyses'
        ]
      }
    }

    if (message.includes('authentication') || message.includes('sign in') || message.includes('access denied')) {
      return {
        type: 'validation',
        title: 'Authentication Error',
        description: 'Authentication failed for competitive analysis',
        icon: AlertTriangle,
        color: 'text-red-500',
        suggestions: [
          'Sign out and sign back in',
          'Clear your browser cache and cookies',
          'Check if your session has expired',
          'Contact support if you continue having issues'
        ]
      }
    }

    if (message.includes('service') || message.includes('unavailable') || message.includes('temporarily')) {
      return {
        type: 'api',
        title: 'Service Unavailable',
        description: 'The competitive analysis service is temporarily unavailable',
        icon: Server,
        color: 'text-red-500',
        suggestions: [
          'Check our status page for maintenance updates',
          'Try again in 15-30 minutes',
          'Follow our social media for service updates',
          'Contact support for urgent requests'
        ]
      }
    }

    if (message.includes('configuration') || message.includes('team has been notified')) {
      return {
        type: 'api',
        title: 'Configuration Error',
        description: 'There\'s a configuration issue with our service',
        icon: Server,
        color: 'text-red-500',
        suggestions: [
          'Our team has been automatically notified',
          'Try again in 10-15 minutes',
          'Contact support if the issue continues',
          'Check our status page for updates'
        ]
      }
    }

    return {
      type: 'unknown',
      title: 'Unexpected Error',
      description: 'An unexpected error occurred during competitive analysis',
      icon: AlertTriangle,
      color: 'text-red-500',
      suggestions: [
        'Try again in a few minutes',
        'Contact support if the issue persists',
        'Check our documentation for troubleshooting tips',
        'Provide the error details to our support team'
      ]
    }
  }

  const errorInfo = getErrorInfo(error)

  return (
    <div className={cn("space-y-4", className)}>
      <Card className="border-destructive/50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-full bg-background", errorInfo.color)}>
              <errorInfo.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-lg">{errorInfo.title}</CardTitle>
              <CardDescription>{errorInfo.description}</CardDescription>
            </div>
            <Badge variant="destructive" className="text-xs">
              {errorInfo.type.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Error Message */}
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm font-mono text-destructive">
              {error}
            </p>
          </div>

          {/* Suggestions */}
          <div>
            <h4 className="font-medium text-sm mb-2">Suggested Actions:</h4>
            <ul className="space-y-1">
              {errorInfo.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-2 flex-shrink-0" />
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            {onRetry && (
              <Button onClick={onRetry} size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry Analysis
              </Button>
            )}
            
            {onReset && (
              <Button onClick={onReset} variant="outline" size="sm">
                <RotateCcw className="h-4 w-4 mr-2" />
                Start Over
              </Button>
            )}

            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => window.open('https://status.brandsight.com', '_blank')}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Service Status
            </Button>
          </div>

          {/* Expandable Details */}
          {showDetails && (
            <div className="pt-2 border-t">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full justify-between p-2"
              >
                <span className="text-sm font-medium">Technical Details</span>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
              
              {isExpanded && (
                <div className="mt-2 p-3 bg-muted/50 rounded-lg">
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-medium">Error Type:</span>
                      <span className="ml-2 text-muted-foreground">{errorInfo.type}</span>
                    </div>
                    <div>
                      <span className="font-medium">Timestamp:</span>
                      <span className="ml-2 text-muted-foreground">
                        {new Date().toISOString()}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">User Agent:</span>
                      <span className="ml-2 text-muted-foreground break-all">
                        {navigator.userAgent}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Full Error:</span>
                      <pre className="ml-2 mt-1 p-2 bg-background rounded text-xs overflow-x-auto">
                        {error}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Additional Help */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium mb-1">Need Help?</p>
              <p className="text-muted-foreground">
                If this error persists, please contact our support team with the error details above. 
                We're here to help you get your competitive analysis running smoothly.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}