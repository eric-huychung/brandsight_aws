import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { useBackendPermissions } from './use-backend-permissions'
import { useAccessRequest } from './use-access-request'

interface UseAccessRequestModalReturn {
  shouldShowModal: boolean
  isModalOpen: boolean
  openModal: () => void
  closeModal: () => void
  submitAndClose: (data: { name: string; brand: string }) => Promise<void>
  isSubmitting: boolean
  canCloseModal: boolean
}

const MODAL_CACHE_KEY = 'brandsight-access-request-modal'
const SESSION_KEY = 'brandsight-session-id'

interface ModalCache {
  userId: string
  hasSubmittedRequest: boolean
  lastSubmissionTime: number
  submissionCount: number
}

export function useAccessRequestModal(userId?: string): UseAccessRequestModalReturn {
  // Get auth token function from Clerk
  const { getToken } = useAuth()
  // Get user object from Clerk
  const { user } = useUser()
  const { permissions, isLoading: permissionsLoading } = useBackendPermissions()
  const { accessRequest, hasRequest, submitRequest } = useAccessRequest()
  
  // Use provided userId or fall back to Clerk user ID
  const effectiveUserId = userId || user?.id
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [cacheUpdateTrigger, setCacheUpdateTrigger] = useState(0)
  const hasTriedToOpen = useRef(false)

  // Clear cache on fresh page loads (hard reset detection)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('clearCache') === 'true') {
      localStorage.removeItem(MODAL_CACHE_KEY)
      sessionStorage.removeItem(SESSION_KEY)
      urlParams.delete('clearCache')
      const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '')
      window.history.replaceState({}, '', newUrl)
      return
    }
    
    const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (navigationEntries.length > 0) {
      const navEntry = navigationEntries[0]
      if (navEntry.type === 'reload') {
        const cached = localStorage.getItem(MODAL_CACHE_KEY)
        const parsedCache = cached ? JSON.parse(cached) : null
        
        if (!parsedCache || !parsedCache.hasSubmittedRequest) {
          localStorage.removeItem(MODAL_CACHE_KEY)
          sessionStorage.removeItem(SESSION_KEY)
        }
      }
    }
  }, [])

  const getModalCache = useCallback((): ModalCache | null => {
    try {
      const storedSessionId = sessionStorage.getItem(SESSION_KEY)
      const currentTime = Date.now()
      
      if (!storedSessionId) {
        sessionStorage.setItem(SESSION_KEY, currentTime.toString())
        const cached = localStorage.getItem(MODAL_CACHE_KEY)
        const parsedCache = cached ? JSON.parse(cached) : null
        
        if (!parsedCache || !parsedCache.hasSubmittedRequest) {
          localStorage.removeItem(MODAL_CACHE_KEY)
          return null
        }
        
        return parsedCache
      }
      
      const cached = localStorage.getItem(MODAL_CACHE_KEY)
      return cached ? JSON.parse(cached) : null
    } catch (error) {
      localStorage.removeItem(MODAL_CACHE_KEY)
      sessionStorage.removeItem(SESSION_KEY)
      return null
    }
  }, [])

  const setModalCache = useCallback((data: Partial<ModalCache>) => {
    try {
      const existing = getModalCache() || { 
        userId: '', 
        hasSubmittedRequest: false,
        submissionCount: 0,
        lastSubmissionTime: 0
      }
      const updated = { ...existing, ...data }
      localStorage.setItem(MODAL_CACHE_KEY, JSON.stringify(updated))
      
      // Trigger re-evaluation of shouldShowModal
      setCacheUpdateTrigger(prev => prev + 1)
    } catch (error) {
      // Failed to cache modal state
    }
  }, [getModalCache])

  // Memoized shouldShowModal to prevent excessive re-calculations
  const shouldShowModal = useMemo(() => {

    if (permissionsLoading || !permissions || !permissions.needs_access_request || !effectiveUserId) {
      return false
    }

    if (hasRequest && accessRequest?.status === 'approved') {
      return false
    }

    // Don't show modal if it's currently open (prevents reopening after submission)
    if (isModalOpen) {
      return false
    }

    // Get cache directly without dependency on getModalCache function
    try {
      const cached = localStorage.getItem(MODAL_CACHE_KEY)
      const parsedCache = cached ? JSON.parse(cached) : null
      
      if (parsedCache && parsedCache.userId === effectiveUserId && parsedCache.hasSubmittedRequest) {
        const timeSinceLastSubmission = Date.now() - parsedCache.lastSubmissionTime
        const twoHours = 2 * 60 * 60 * 1000
        
        if (timeSinceLastSubmission < twoHours) {
          return false
        }
      }
    } catch (error) {
      // Cache check error
    }

    return true
  }, [permissionsLoading, permissions?.needs_access_request, effectiveUserId, hasRequest, accessRequest?.status, isModalOpen, cacheUpdateTrigger])

  const canCloseModal = useMemo(() => {
    try {
      const cached = localStorage.getItem(MODAL_CACHE_KEY)
      const parsedCache = cached ? JSON.parse(cached) : null
      
      if (parsedCache && parsedCache.userId === effectiveUserId) {
        return parsedCache.hasSubmittedRequest && parsedCache.submissionCount > 0
      }
    } catch (error) {
      // canCloseModal cache error
    }
    return false
  }, [effectiveUserId, cacheUpdateTrigger])

  const openModal = useCallback(() => {
    setIsModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
    hasTriedToOpen.current = false
    // Force a small delay to prevent immediate reopening
    setTimeout(() => {
      hasTriedToOpen.current = false
    }, 100)
  }, [])

  const submitAndClose = useCallback(async (data: { name: string; brand: string }) => {
    try {
      setIsSubmitting(true)
      // Wait for backend submission to complete
      await submitRequest(data)
      
      // Only update cache and close modal if backend submission succeeded
      if (effectiveUserId) {
        const cached = getModalCache()
        const currentCount = cached?.submissionCount || 0
        
        const newCacheData = {
          userId: effectiveUserId,
          hasSubmittedRequest: true,
          submissionCount: currentCount + 1,
          lastSubmissionTime: Date.now()
        }
        
        setModalCache(newCacheData)
        
        // Verify cache was updated
      }
      
    } catch (error) {
      // Failed to submit access request
      // Don't close modal or update cache on error - let user try again
      throw error
    } finally {
      setIsSubmitting(false)
    }
  }, [effectiveUserId, submitRequest, getModalCache, setModalCache])

  // Auto-show modal when conditions are met (optimized)
  useEffect(() => {
    // Don't auto-open if modal was just closed from submission
    if (hasTriedToOpen.current) {
      return
    }
    
    if (shouldShowModal && !isModalOpen) {
      // Add extra check to prevent reopening after recent submission
      try {
        const cached = localStorage.getItem(MODAL_CACHE_KEY)
        const parsedCache = cached ? JSON.parse(cached) : null
        
        if (parsedCache && parsedCache.userId === effectiveUserId && parsedCache.hasSubmittedRequest) {
          const timeSinceLastSubmission = Date.now() - parsedCache.lastSubmissionTime
          const oneMinute = 60 * 1000 // 1 minute for immediate prevention
          
          if (timeSinceLastSubmission < oneMinute) {
            hasTriedToOpen.current = true // Prevent further attempts
            return
          }
        }
      } catch (error) {
        // Cache check failed
      }
      
      // Opening modal - conditions met
      hasTriedToOpen.current = true
      openModal()
    }
  }, [shouldShowModal, isModalOpen, openModal, effectiveUserId])

  // Memoize the return object to prevent unnecessary re-renders
  return useMemo(() => ({
    shouldShowModal,
    isModalOpen,
    openModal,
    closeModal,
    submitAndClose,
    isSubmitting,
    canCloseModal,
  }), [shouldShowModal, isModalOpen, openModal, closeModal, submitAndClose, isSubmitting, canCloseModal])
}