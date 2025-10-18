"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, AlertCircle, Database, TrendingUp } from "lucide-react"
import { BrandAnalysisResponse } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface DataConsistencyIndicatorProps {
  analysisData?: BrandAnalysisResponse | null
  dashboardData?: BrandAnalysisResponse | null
  mergedData?: BrandAnalysisResponse | null
  className?: string
}

export default function DataConsistencyIndicator({
  analysisData,
  dashboardData,
  mergedData,
  className
}: DataConsistencyIndicatorProps) {
  const hasAnalysisData = !!analysisData
  const hasDashboardData = !!dashboardData
  const hasMergedData = !!mergedData

  // Determine data status
  const getDataStatus = () => {
    if (hasAnalysisData && hasDashboardData) {
      return {
        status: 'integrated',
        icon: CheckCircle,
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        message: 'Analysis integrated with dashboard data',
        description: 'Complete data consistency across components'
      }
    } else if (hasAnalysisData) {
      return {
        status: 'analysis-only',
        icon: TrendingUp,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        message: 'Analysis data available',
        description: 'Using focused analysis data'
      }
    } else if (hasDashboardData) {
      return {
        status: 'dashboard-only',
        icon: Database,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
        message: 'Dashboard data available',
        description: 'Using comprehensive dashboard data'
      }
    } else {
      return {
        status: 'no-data',
        icon: AlertCircle,
        color: 'text-gray-600',
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        message: 'No data available',
        description: 'Loading or no data found'
      }
    }
  }

  const dataStatus = getDataStatus()
  const Icon = dataStatus.icon

  return (
    <Card className={cn("border", dataStatus.borderColor, className)}>
      <CardContent className={cn("p-3", dataStatus.bgColor)}>
        <div className="flex items-center gap-3">
          <Icon className={cn("w-4 h-4", dataStatus.color)} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className={cn("text-sm font-medium", dataStatus.color)}>
                {dataStatus.message}
              </p>
              <Badge 
                variant="secondary" 
                className={cn(
                  "text-xs",
                  dataStatus.status === 'integrated' && "bg-green-100 text-green-700",
                  dataStatus.status === 'analysis-only' && "bg-blue-100 text-blue-700",
                  dataStatus.status === 'dashboard-only' && "bg-purple-100 text-purple-700",
                  dataStatus.status === 'no-data' && "bg-gray-100 text-gray-700"
                )}
              >
                {dataStatus.status === 'integrated' ? 'Integrated' :
                 dataStatus.status === 'analysis-only' ? 'Analysis' :
                 dataStatus.status === 'dashboard-only' ? 'Dashboard' : 'No Data'}
              </Badge>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {dataStatus.description}
            </p>
          </div>
        </div>
        
        {/* Data source indicators */}
        {(hasAnalysisData || hasDashboardData) && (
          <div className="flex items-center gap-4 mt-2 pt-2 border-t border-gray-200">
            <div className="flex items-center gap-1">
              <div className={cn(
                "w-2 h-2 rounded-full",
                hasAnalysisData ? "bg-blue-500" : "bg-gray-300"
              )} />
              <span className="text-xs text-gray-600">Analysis</span>
            </div>
            <div className="flex items-center gap-1">
              <div className={cn(
                "w-2 h-2 rounded-full",
                hasDashboardData ? "bg-purple-500" : "bg-gray-300"
              )} />
              <span className="text-xs text-gray-600">Dashboard</span>
            </div>
            {hasMergedData && (
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-xs text-gray-600">Merged</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}