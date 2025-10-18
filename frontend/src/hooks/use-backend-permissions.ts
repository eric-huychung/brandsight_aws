import { useState, useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'

interface BackendPermissions {
  user_id: string
  email: string
  role: 'admin' | 'client'
  assigned_brand?: string
  can_access_brand_analysis: boolean
  can_access_all_brands: boolean
  needs_access_request: boolean
  has_brand_access: boolean
}

interface UseBackendPermissionsReturn {
  permissions: BackendPermissions | null
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export function useBackendPermissions(): UseBackendPermissionsReturn {
  const { getToken, isSignedIn } = useAuth()
  const [permissions, setPermissions] = useState<BackendPermissions | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)



  const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
    const token = await getToken()
    
    if (!token) {
      throw new Error('Authentication token not available')
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      let errorData
      try {
        errorData = JSON.parse(errorText)
      } catch {
        errorData = { error: errorText || 'Request failed' }
      }
      throw new Error(errorData.error || `HTTP ${response.status}: ${errorText}`)
    }

    const responseText = await response.text()
    
    let data
    try {
      data = JSON.parse(responseText)
    } catch (parseError) {
      throw new Error('Invalid JSON response from server')
    }
    
    return data
  }

  const fetchPermissions = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Check if user is signed in first
      if (!isSignedIn) {
        setError('User not signed in')
        return
      }

      const API_BASE_URL = getApiUrl()
      // Use client analytics service to get user permissions (consistent with dashboard)
      const data = await makeAuthenticatedRequest(
        `${API_BASE_URL}/client-analytics?operation=brands`
      )

      // Convert analytics response to permissions format
      const permissions: BackendPermissions = {
        user_id: data.user_id || 'unknown',
        email: data.email || 'unknown@example.com',
        role: data.user_role || null,
        assigned_brand: data.assigned_brand,
        can_access_brand_analysis: !!data.assigned_brand,
        can_access_all_brands: data.user_role === 'admin',
        needs_access_request: !data.assigned_brand && data.user_role !== 'admin',
        has_brand_access: !!data.assigned_brand || data.user_role === 'admin'
      }
      
      setPermissions(permissions)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch permissions'
      setError(errorMessage)
      setPermissions(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isSignedIn) {
      fetchPermissions()
    } else {
      setPermissions(null)
      setIsLoading(false)
      setError(null)
    }
  }, [isSignedIn])

  return {
    permissions,
    isLoading,
    error,
    refetch: fetchPermissions,
  }
}