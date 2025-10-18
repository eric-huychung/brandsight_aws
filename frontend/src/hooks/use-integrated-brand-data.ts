import { useState, useEffect } from 'react'
import { BrandAnalysisResponse, apiClient } from '@/lib/api-client'
import { mergeAnalysisWithDashboardData } from '@/lib/competitive-data-transformer'
import { useAuth } from '@clerk/nextjs'

interface UseIntegratedBrandDataOptions {
  brandName: string
  focusTopic?: string
  month?: string
  includeDashboardData?: boolean
}

interface UseIntegratedBrandDataResult {
  analysisData: BrandAnalysisResponse | null
  dashboardData: BrandAnalysisResponse | null
  mergedData: BrandAnalysisResponse | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

/**
 * Hook to manage integrated brand data between analysis and dashboard
 * Ensures consistent data formatting and provides merged data for components
 */
export function useIntegratedBrandData({
  brandName,
  focusTopic,
  month,
  includeDashboardData = true
}: UseIntegratedBrandDataOptions): UseIntegratedBrandDataResult {
  const { getToken } = useAuth()
  const [analysisData, setAnalysisData] = useState<BrandAnalysisResponse | null>(null)
  const [dashboardData, setDashboardData] = useState<BrandAnalysisResponse | null>(null)
  const [mergedData, setMergedData] = useState<BrandAnalysisResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    if (!brandName) return

    setLoading(true)
    setError(null)

    try {
      // Set auth token
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      let analysis: BrandAnalysisResponse | null = null
      let dashboard: BrandAnalysisResponse | null = null

      // Fetch analysis data if focus topic is provided
      if (focusTopic) {
        try {
          analysis = await apiClient.getBrandAnalysis(brandName, focusTopic)
          setAnalysisData(analysis)
        } catch (err) {
          // Failed to fetch analysis data
        }
      }

      // Fetch dashboard data if requested
      if (includeDashboardData) {
        try {
          const currentMonth = month || new Date().toISOString().slice(0, 7)
          dashboard = await apiClient.getDashboardData(brandName, currentMonth)
          setDashboardData(dashboard)
        } catch (err) {
          // Failed to fetch dashboard data
        }
      }

      // Merge data for consistency
      if (analysis || dashboard) {
        const merged = analysis 
          ? mergeAnalysisWithDashboardData(analysis, dashboard || undefined)
          : dashboard
        setMergedData(merged)
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch brand data'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [brandName, focusTopic, month, includeDashboardData])

  return {
    analysisData,
    dashboardData,
    mergedData,
    loading,
    error,
    refetch: fetchData
  }
}