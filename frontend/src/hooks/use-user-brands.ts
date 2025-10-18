import { useState, useEffect, useCallback } from 'react'
import { useUser, useAuth } from '@clerk/nextjs'
import { apiClient } from '@/lib/api-client'

export interface UseUserBrandsResult {
  brands: string[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  isEmpty: boolean
}

export function useUserBrands(): UseUserBrandsResult {
  const { user } = useUser()
  const { getToken } = useAuth()
  const [brands, setBrands] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUserBrands = useCallback(async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // Set auth token
      const token = await getToken()
      if (token) {
        apiClient.setAuthToken(token)
      }

      // Fetch user brands
      const response = await apiClient.getUserBrands(user.id)
      
      setBrands(response.brands || [])

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch user brands'
      setError(errorMessage)
      setBrands([])
    } finally {
      setLoading(false)
    }
  }, [user, getToken])

  useEffect(() => {
    fetchUserBrands()
  }, [fetchUserBrands])

  const isEmpty = !loading && !error && brands.length === 0

  return { 
    brands, 
    loading, 
    error, 
    refetch: fetchUserBrands,
    isEmpty
  }
}