import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface EmptyStateProps {
  icon?: string
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  variant?: 'default' | 'welcome' | 'error'
}

export function EmptyState({ 
  icon = "📊", 
  title, 
  description, 
  actionLabel, 
  onAction,
  variant = 'default'
}: EmptyStateProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'welcome':
        return {
          container: "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200",
          icon: "text-4xl mb-4",
          title: "text-blue-900 font-semibold text-xl mb-3",
          description: "text-blue-800",
          button: "bg-blue-600 hover:bg-blue-700 text-white"
        }
      case 'error':
        return {
          container: "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200",
          icon: "text-4xl mb-4",
          title: "text-amber-900 font-semibold text-xl mb-3", 
          description: "text-amber-800",
          button: "bg-amber-600 hover:bg-amber-700 text-white"
        }
      default:
        return {
          container: "bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200",
          icon: "text-4xl mb-4",
          title: "text-gray-900 font-semibold text-xl mb-3",
          description: "text-gray-700",
          button: "bg-gray-600 hover:bg-gray-700 text-white"
        }
    }
  }

  const styles = getVariantStyles()

  return (
    <Card className={`border ${styles.container}`}>
      <CardContent className="flex flex-col items-center justify-center text-center p-12">
        <div className={styles.icon}>{icon}</div>
        <h3 className={styles.title}>{title}</h3>
        <p className={`${styles.description} max-w-md mb-6`}>
          {description}
        </p>
        {actionLabel && onAction && (
          <Button 
            onClick={onAction}
            className={styles.button}
          >
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}