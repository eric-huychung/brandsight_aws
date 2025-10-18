'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle, X, Loader2, User, Building2 } from 'lucide-react'

interface AccessRequestModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: { name: string; brand: string }) => Promise<void>
  isSubmitting?: boolean
  canClose?: boolean
  isLoading?: boolean // New prop for initial loading state
}

export default function AccessRequestModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  isSubmitting = false,
  canClose = false,
  isLoading: externalLoading = false
}: AccessRequestModalProps) {
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [internalLoading, setInternalLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Combined loading state
  const isLoading = externalLoading || internalLoading || isSubmitting

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName('')
      setBrand('')
      setError(null)
      setIsSubmitted(false)
    }
  }, [isOpen])

  const handleSubmit = async () => {
    if (!name.trim() || !brand.trim()) {
      setError('Please fill in both your name and brand')
      return
    }

    setInternalLoading(true)
    setError(null)
    
    try {
      await onSubmit({ name: name.trim(), brand: brand.trim() })
      setIsSubmitted(true)
      
      // Auto-close after success
      setTimeout(() => {
        onClose()
        // Reset form state after modal closes
        setTimeout(() => {
          setIsSubmitted(false)
          setName('')
          setBrand('')
          setError(null)
        }, 300)
      }, 2500)
    } catch (error) {
      setError('Failed to submit request. Please try again.')
    } finally {
      setInternalLoading(false)
    }
  }

  const handleClose = () => {
    if (canClose) {
      onClose()
    }
  }

  // Don't render if not open
  if (!isOpen) return null

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="space-y-6 px-8 pb-8">
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center mb-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
        <div className="h-6 bg-gray-200 rounded animate-pulse mx-auto w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded animate-pulse mx-auto w-1/2"></div>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
          <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded animate-pulse w-28"></div>
          <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>
      <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
    </div>
  )

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 z-50 min-h-screen"
      onClick={canClose ? handleClose : undefined}
    >
      <div 
        className="relative w-full max-w-md mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <Card className="w-full shadow-2xl border-0 animate-in fade-in zoom-in-95 duration-300 ease-out bg-white">
          {/* Close button - only show if canClose is true */}
          {canClose && (
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close modal"
            >
              <X className="h-4 w-4 text-gray-500" />
            </button>
          )}

          {externalLoading ? (
            <>
              <CardHeader className="text-center pt-6 pb-2">
                <CardTitle className="text-xl font-medium text-gray-900">Loading...</CardTitle>
              </CardHeader>
              <LoadingSkeleton />
            </>
          ) : isSubmitted ? (
            <div className="flex flex-col items-center justify-center py-8 px-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Request Submitted!</h3>
              <p className="text-sm text-gray-600 text-center mb-4">
                Your access request has been submitted successfully. Our team will review and grant access soon.
              </p>
              <p className="text-xs text-gray-500 text-center">
                You can continue exploring the demo while we process your request.
              </p>
            </div>
          ) : (
            <>
              <CardHeader className="text-center pt-6 pb-4">
                <CardTitle className="text-xl font-medium text-gray-900">Request Brand Access</CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Get access to your brand's analytics dashboard
                </p>
              </CardHeader>
              <CardContent className="space-y-4 px-6 pb-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Full Name
                    </Label>
                    <Input 
                      id="name" 
                      placeholder="Enter your full name" 
                      required 
                      className="h-10"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        if (error) setError(null)
                      }}
                      disabled={isLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brand" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Brand Name
                    </Label>
                    <Input 
                      id="brand" 
                      placeholder="Enter your brand name" 
                      required 
                      className="h-10"
                      value={brand}
                      onChange={(e) => {
                        setBrand(e.target.value)
                        if (error) setError(null)
                      }}
                      disabled={isLoading}
                    />
                  </div>
                </div>
                
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading || !name.trim() || !brand.trim()}
                  className="w-full h-10 aws-button text-white font-medium"
                  style={{ backgroundColor: '#232f3e' }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Request'
                  )}
                </Button>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-xs text-blue-700">
                    <strong>Demo Available:</strong> Explore our platform with sample data while your request is processed.
                  </p>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}

