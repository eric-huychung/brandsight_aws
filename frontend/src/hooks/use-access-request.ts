import { useState, useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'

interface AccessRequest {
  user_id: string
  name: string
  brand: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

interface AccessRequestResponse {
  request: AccessRequest | null
  has_request: boolean
}

interface UseAccessRequestReturn {
  accessRequest: AccessRequest | null
  hasRequest: boolean
  isLoading: boolean
  error: string | null
  submitRequest: (data: { name: string; brand: string }) => Promise<void>
  checkRequest: () => Promise<void>
}

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export function useAccessRequest(): UseAccessRequestReturn {
  const { getToken } = useAuth()
  const [accessRequest, setAccessRequest] = useState<AccessRequest | null>(null)
  const [hasRequest, setHasRequest] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
    const token = await getToken()
    
    if (!token) {
      throw new Error('Authentication required')
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(errorData.error || `HTTP ${response.status}`)
    }

    return response.json()
  }

  const checkRequest = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const data: AccessRequestResponse = await makeAuthenticatedRequest(
        `${getApiUrl()}/access-request`
      )

      setAccessRequest(data.request)
      setHasRequest(data.has_request)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to check access request'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const submitRequest = async (data: { name: string; brand: string }) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await makeAuthenticatedRequest(
        `${getApiUrl()}/access-request`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      )

      setAccessRequest(response.request)
      setHasRequest(true)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit access request'
      setError(errorMessage)
      throw err // Re-throw so the component can handle it
    } finally {
      setIsLoading(false)
    }
  }

  // Check for existing request on mount
  useEffect(() => {
    checkRequest()
  }, [])

  return {
    accessRequest,
    hasRequest,
    isLoading,
    error,
    submitRequest,
    checkRequest,
  }
}