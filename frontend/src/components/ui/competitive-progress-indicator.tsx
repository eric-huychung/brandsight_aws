"use client"

import React from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Brain, 
  Search, 
  BarChart3, 
  Zap, 
  CheckCircle,
  Clock,
  Loader2
} from 'lucide-react'
import { cn } from "@/lib/utils"

interface CompetitiveProgressIndicatorProps {
  progress: number
  stage: 'initializing' | 'analyzing' | 'processing' | 'generating' | 'finalizing'
  showDetails?: boolean
  className?: string
}

interface ProgressStage {
  id: string
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  minProgress: number
  maxProgress: number
}

const PROGRESS_STAGES: ProgressStage[] = [
  {
    id: 'initializing',
    label: 'Initializing',
    description: 'Setting up competitive analysis parameters',
    icon: Clock,
    color: 'text-gray-500',
    minProgress: 0,
    maxProgress: 10
  },
  {
    id: 'analyzing',
    label: 'Analyzing',
    description: 'Gathering competitive intelligence data',
    icon: Search,
    color: 'text-blue-500',
    minProgress: 10,
    maxProgress: 40
  },
  {
    id: 'processing',
    label: 'Processing',
    description: 'Processing competitive data with Claude AI',
    icon: Brain,
    color: 'text-purple-500',
    minProgress: 40,
    maxProgress: 70
  },
  {
    id: 'generating',
    label: 'Generating',
    description: 'Creating insights and recommendations',
    icon: Zap,
    color: 'text-yellow-500',
    minProgress: 70,
    maxProgress: 90
  },
  {
    id: 'finalizing',
    label: 'Finalizing',
    description: 'Preparing competitive analysis results',
    icon: BarChart3,
    color: 'text-green-500',
    minProgress: 90,
    maxProgress: 100
  }
]

export default function CompetitiveProgressIndicator({
  progress,
  stage,
  showDetails = false,
  className
}: CompetitiveProgressIndicatorProps) {
  const currentStage = PROGRESS_STAGES.find(s => s.id === stage) || PROGRESS_STAGES[0]
  const currentStageIndex = PROGRESS_STAGES.findIndex(s => s.id === stage)

  // Calculate estimated time remaining (mock calculation)
  const getEstimatedTimeRemaining = () => {
    const remainingProgress = 100 - progress
    const estimatedSeconds = Math.ceil((remainingProgress / 100) * 30) // Assume 30 seconds total
    
    if (estimatedSeconds <= 5) return 'Almost done...'
    if (estimatedSeconds <= 15) return `~${estimatedSeconds}s remaining`
    return `~${Math.ceil(estimatedSeconds / 5) * 5}s remaining`
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Main Progress Card */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Current Stage Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-full bg-background", currentStage.color)}>
                  <currentStage.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold">{currentStage.label}</h3>
                  <p className="text-sm text-muted-foreground">
                    {currentStage.description}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold">{progress}%</div>
                <div className="text-xs text-muted-foreground">
                  {getEstimatedTimeRemaining()}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Stage Indicator */}
            <div className="flex items-center justify-center gap-2">
              {PROGRESS_STAGES.map((stageItem, index) => {
                const isCompleted = progress > stageItem.maxProgress
                const isCurrent = stageItem.id === stage
                const isPending = progress < stageItem.minProgress

                return (
                  <div key={stageItem.id} className="flex items-center">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all",
                      isCompleted && "bg-green-500 text-white",
                      isCurrent && "bg-primary text-primary-foreground animate-pulse",
                      isPending && "bg-muted text-muted-foreground"
                    )}>
                      {isCompleted ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : isCurrent ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    
                    {index < PROGRESS_STAGES.length - 1 && (
                      <div className={cn(
                        "w-8 h-0.5 mx-1 transition-all",
                        isCompleted ? "bg-green-500" : "bg-muted"
                      )} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Stage Information */}
      {showDetails && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Analysis Stages</h4>
              
              <div className="space-y-2">
                {PROGRESS_STAGES.map((stageItem, index) => {
                  const isCompleted = progress > stageItem.maxProgress
                  const isCurrent = stageItem.id === stage
                  const isPending = progress < stageItem.minProgress

                  return (
                    <div key={stageItem.id} className={cn(
                      "flex items-center gap-3 p-2 rounded-lg transition-all",
                      isCurrent && "bg-primary/10 border border-primary/20"
                    )}>
                      <div className={cn(
                        "p-1.5 rounded-full",
                        isCompleted && "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400",
                        isCurrent && "bg-primary/20 text-primary",
                        isPending && "bg-muted text-muted-foreground"
                      )}>
                        {isCompleted ? (
                          <CheckCircle className="h-3 w-3" />
                        ) : (
                          <stageItem.icon className="h-3 w-3" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "text-sm font-medium",
                            isCurrent && "text-primary"
                          )}>
                            {stageItem.label}
                          </span>
                          
                          {isCompleted && (
                            <Badge variant="outline" className="text-xs">
                              Complete
                            </Badge>
                          )}
                          
                          {isCurrent && (
                            <Badge variant="default" className="text-xs">
                              In Progress
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-xs text-muted-foreground">
                          {stageItem.description}
                        </p>
                      </div>
                      
                      <div className="text-xs text-muted-foreground">
                        {stageItem.minProgress}%-{stageItem.maxProgress}%
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Info */}
      {showDetails && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Current Stage:</span>
                <div className="text-muted-foreground">{currentStage.label}</div>
              </div>
              <div>
                <span className="font-medium">Progress:</span>
                <div className="text-muted-foreground">{progress}%</div>
              </div>
              <div>
                <span className="font-medium">Stage:</span>
                <div className="text-muted-foreground">
                  {currentStageIndex + 1} of {PROGRESS_STAGES.length}
                </div>
              </div>
              <div>
                <span className="font-medium">Status:</span>
                <div className="text-muted-foreground">
                  {progress === 100 ? 'Complete' : 'Processing'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}