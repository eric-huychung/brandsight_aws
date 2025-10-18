'use client'

import { useAuth, useUser } from '@clerk/nextjs'
import { useBackendPermissions } from '@/hooks/use-backend-permissions'
import { useAccessRequest } from '@/hooks/use-access-request'
import { useAccessRequestModal } from '@/hooks/use-access-request-modal'

export function DebugAccessModal() {
  const { getToken, isSignedIn } = useAuth()
  const { user: clerkUser, isLoaded } = useUser()
  const { permissions, isLoading: permissionsLoading, error: permissionsError } = useBackendPermissions()
  const { accessRequest, hasRequest, isLoading: requestLoading, error: requestError } = useAccessRequest()
  const {
    shouldShowModal,
    isModalOpen,
    canCloseModal,
  } = useAccessRequestModal()

  // Get cache data
  const getModalCache = () => {
    try {
      const cached = localStorage.getItem('brandsight-access-request-modal')
      return cached ? JSON.parse(cached) : null
    } catch {
      return null
    }
  }

  const cache = getModalCache()

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <h3 className="text-yellow-900 font-medium mb-3">🐛 Access Modal Debug Info</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <h4 className="font-medium text-yellow-900 mb-2">User Info:</h4>
          <ul className="space-y-1 text-yellow-800">
            <li>• User ID: {clerkUser?.id || 'None'}</li>
            <li>• Is Signed In: {isSignedIn ? 'Yes' : 'No'}</li>
            <li>• Is Loaded: {isLoaded ? 'Yes' : 'No'}</li>
            <li>• Has Token Function: {typeof getToken === 'function' ? 'Yes' : 'No'}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-yellow-900 mb-2">Permissions:</h4>
          <ul className="space-y-1 text-yellow-800">
            <li>• Loading: {permissionsLoading ? 'Yes' : 'No'}</li>
            <li>• Error: {permissionsError || 'None'}</li>
            <li>• Role: {permissions?.role || 'None'}</li>
            <li>• Assigned Brand: {permissions?.assigned_brand || 'None'}</li>
            <li>• Needs Access Request: {permissions?.needs_access_request ? 'Yes' : 'No'}</li>
            <li>• Has Brand Access: {permissions?.has_brand_access ? 'Yes' : 'No'}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-yellow-900 mb-2">Access Request:</h4>
          <ul className="space-y-1 text-yellow-800">
            <li>• Loading: {requestLoading ? 'Yes' : 'No'}</li>
            <li>• Error: {requestError || 'None'}</li>
            <li>• Has Request: {hasRequest ? 'Yes' : 'No'}</li>
            <li>• Status: {accessRequest?.status || 'None'}</li>
            <li>• Name: {accessRequest?.name || 'None'}</li>
            <li>• Brand: {accessRequest?.brand || 'None'}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-yellow-900 mb-2">Modal State:</h4>
          <ul className="space-y-1 text-yellow-800">
            <li>• Should Show: {shouldShowModal ? 'Yes' : 'No'}</li>
            <li>• Is Open: {isModalOpen ? 'Yes' : 'No'}</li>
            <li>• Can Close: {canCloseModal ? 'Yes' : 'No'}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-yellow-900 mb-2">Environment:</h4>
          <ul className="space-y-1 text-yellow-800">
            <li>• API URL: {process.env.NEXT_PUBLIC_API_URL || 'Not set'}</li>
            <li>• API Key: {process.env.NEXT_PUBLIC_API_KEY ? 'Set' : 'Not set'}</li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-yellow-900 mb-2">Cache Data:</h4>
          <pre className="text-xs text-yellow-700 bg-yellow-100 p-2 rounded overflow-auto max-h-20">
            {cache ? JSON.stringify(cache, null, 2) : 'No cache data'}
          </pre>
        </div>
      </div>
      
      <div className="mt-4 flex gap-2">
        <button
          onClick={async () => {
            try {
              const token = await getToken()
              alert(`Token: ${token ? 'Retrieved successfully' : 'null'}`)
            } catch (error) {
              alert(`Token error: ${error}`)
            }
          }}
          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
        >
          Test Token
        </button>
        <button
          onClick={() => {
            localStorage.removeItem('brandsight-access-request-modal')
            window.location.reload()
          }}
          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
        >
          Clear Cache & Reload
        </button>
      </div>
    </div>
  )
}