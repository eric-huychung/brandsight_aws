import { ReactNode } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  actionButton?: ReactNode
  className?: string
}

export function EmptyState({ 
  icon, 
  title, 
  description, 
  actionButton,
  className = ""
}: EmptyStateProps) {
  return (
    <Card className={`border-gray-200 ${className}`}>
      <CardContent className="p-8 text-center">
        {icon && (
          <div className="mb-4 flex justify-center">
            {icon}
          </div>
        )}
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">{description}</p>
        {actionButton}
      </CardContent>
    </Card>
  )
}

export function NoBrandsState({ onAddBrand }: { onAddBrand: () => void }) {
  return (
    <EmptyState
      icon={<div className="text-4xl">🏢</div>}
      title="No brands configured"
      description="Get started by adding your first brand to monitor. You'll be able to track mentions, analyze sentiment, and generate reports."
      actionButton={
        <Button onClick={onAddBrand} className="aws-button">
          Add Your First Brand
        </Button>
      }
    />
  )
}

export function NoDataState({ brandName, onAnalyze }: { brandName: string; onAnalyze: () => void }) {
  return (
    <EmptyState
      icon={<div className="text-4xl">📊</div>}
      title={`No data available for ${brandName}`}
      description="We haven't collected any data for this brand yet. Start an analysis to begin tracking mentions and sentiment."
      actionButton={
        <Button onClick={onAnalyze} className="aws-button">
          Start Analysis
        </Button>
      }
    />
  )
}