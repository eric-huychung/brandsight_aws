import { useUser, useAuth } from '@clerk/nextjs'
import { useState, useEffect } from 'react'
import { createPermissionChecker, toUserPermissions, UserPermissions, UserRole } from '@/lib/permissions'
import { apiClient } from '@/lib/api-client'

export type { UserPermissions }

interface BackendPermissions {
  user_id: string
  email: string
  role: UserRole
  assigned_brand?: string
  is_admin: boolean
  is_client: boolean
  can_access_brand_analysis: boolean
  can_access_all_brands: boolean
  needs_access_request: boolean
  has_brand_access: boolean
}

export function usePermissions(): UserPermissions {
  const { user, isLoaded } = useUser()
  const { getToken } = useAuth()
  const [backendPermissions, setBackendPermissions] = useState<BackendPermissions | null>(null)
  const [permissionsLoading, setPermissionsLoading] = useState(false)
  const [permissionsError, setPermissionsError] = useState<string | null>(null)

  // Fetch permissions from backend when user is loaded
  useEffect(() => {
    const fetchPermissions = async () => {
      if (!isLoaded || !user) {
        setBackendPermissions(null)
        return
      }

      try {
        setPermissionsLoading(true)
        setPermissionsError(null)

        const token = await getToken()
        if (!token) {
          throw new Error('No authentication token available')
        }

        // Use API client which handles API keys and CORS properly
        const data = await apiClient.getUserPermissions()
        setBackendPermissions(data.permissions)
        
      } catch (error) {
        setPermissionsError(error instanceof Error ? error.message : 'Failed to fetch permissions')
        
        // Fallback to Clerk metadata if backend call fails
        const metadata = user.publicMetadata || {}
        const role = (metadata.role as UserRole) || 'client'
        const assignedBrand = metadata.assignedBrand as string | undefined
        
        setBackendPermissions({
          user_id: user.id,
          email: user.primaryEmailAddress?.emailAddress || '',
          role,
          assigned_brand: assignedBrand,
          is_admin: role === 'admin',
          is_client: role === 'client',
          can_access_brand_analysis: role === 'admin',
          can_access_all_brands: role === 'admin',
          needs_access_request: role === 'client' && !assignedBrand,
          has_brand_access: role === 'admin' || !!assignedBrand
        })
      } finally {
        setPermissionsLoading(false)
      }
    }

    fetchPermissions()
  }, [user, isLoaded, getToken])

  // Return permissions based on current state
  if (!isLoaded || permissionsLoading) {
    const loadingChecker = createPermissionChecker('client')
    return toUserPermissions(loadingChecker, true)
  }

  if (!user) {
    const defaultChecker = createPermissionChecker('client')
    return toUserPermissions(defaultChecker, false)
  }

  if (backendPermissions) {
    // Use backend permissions (includes DynamoDB brand assignments)
    const checker = createPermissionChecker(
      backendPermissions.role,
      backendPermissions.assigned_brand
    )
    return toUserPermissions(checker, false)
  }

  // Fallback to Clerk metadata if backend permissions not available
  const metadata = user.publicMetadata || {}
  const role = (metadata.role as UserRole) || 'client'
  const assignedBrand = metadata.assignedBrand as string | undefined
  const checker = createPermissionChecker(role, assignedBrand)
  
  return toUserPermissions(checker, false)
}