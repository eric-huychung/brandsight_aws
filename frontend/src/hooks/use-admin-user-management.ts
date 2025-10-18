import { useState, useCallback } from 'react'
import { useAuth } from '@clerk/nextjs'

interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  role: 'admin' | 'client'
  assignedBrand?: string
  createdAt: string
  lastSignIn?: string
  status: 'active' | 'inactive'
}

interface CreateUserData {
  email: string
  firstName: string
  lastName: string
  role: 'admin' | 'client'
  assignedBrand?: string
}

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export function useAdminUserManagement() {
  const { getToken } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [brands, setBrands] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const token = await getToken()
    
    // Add timeout to prevent long loading states
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout
    
    try {
      const response = await fetch(endpoint, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '', // API key from environment
          ...options.headers,
        },
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`)
      }

      return response.json()
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out - API may be unavailable')
      }
      throw error
    }
  }

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Fetch users from the local proxy endpoint
      const usersResponse = await apiCall('/api/proxy/admin/users')
      setUsers(usersResponse.users || [])

      // Fetch available brands from the local proxy endpoint
      const brandsResponse = await apiCall('/api/proxy/admin/brands')
      setBrands(brandsResponse.brands || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users'
      
      // Check if it's a CORS error
      if (errorMessage.includes('CORS') || errorMessage.includes('Failed to fetch')) {
        setError('CORS Error: Admin API needs to be redeployed with CORS fixes. Using example data for now.')
      } else {
        setError(errorMessage)
      }
      
      // Set mock data for development/fallback
      setUsers([
        {
          id: 'user_1',
          email: 'admin@brandsight.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin',
          createdAt: '2025-01-01T00:00:00Z',
          lastSignIn: '2025-01-20T10:00:00Z',
          status: 'active'
        },
        {
          id: 'user_2',
          email: 'client@brandsight.com',
          firstName: 'Client',
          lastName: 'User',
          role: 'client',
          assignedBrand: 'NIKE',
          createdAt: '2025-01-02T00:00:00Z',
          lastSignIn: '2025-01-19T15:30:00Z',
          status: 'active'
        }
      ])
      setBrands(['NIKE', 'ADIDAS', 'PUMA'])
    } finally {
      setLoading(false)
    }
  }, [])

  const updateUserRole = useCallback(async (userId: string, newRole: 'admin' | 'client') => {
    try {
      await apiCall(`/api/proxy/admin/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      })
      
      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        )
      )
    } catch (error) {
      throw error
    }
  }, [])

  const assignBrandToUser = useCallback(async (userId: string, brand: string | null) => {
    try {
      await apiCall(`/api/proxy/admin/users/${userId}/brand`, {
        method: 'PUT',
        body: JSON.stringify({ assignedBrand: brand })
      })
      
      // Update local state
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === userId ? { ...user, assignedBrand: brand || undefined } : user
        )
      )
    } catch (error) {
      throw error
    }
  }, [])

  const createUser = useCallback(async (userData: CreateUserData) => {
    try {
      const response = await apiCall(`/api/proxy/admin/users`, {
        method: 'POST',
        body: JSON.stringify(userData)
      })
      
      // Add new user to local state
      const newUser: User = {
        id: response.userId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        assignedBrand: userData.assignedBrand,
        createdAt: new Date().toISOString(),
        status: 'active'
      }
      
      setUsers(prevUsers => [...prevUsers, newUser])
      return response
    } catch (error) {
      throw error
    }
  }, [])

  return {
    users,
    brands,
    loading,
    error,
    fetchUsers,
    updateUserRole,
    assignBrandToUser,
    createUser
  }
}