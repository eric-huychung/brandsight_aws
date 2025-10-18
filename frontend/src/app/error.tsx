"use client"

export const dynamic = 'force-dynamic';

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error for debugging (removed console.error for production)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <h1 className="text-4xl font-bold text-red-600 mb-4">Something went wrong!</h1>
      <p className="text-gray-600 mb-8 max-w-md">
        We're sorry, but an unexpected error occurred. Please try again.
      </p>
      <Button
        onClick={
          () => reset()
        }
        className="aws-button"
      >
        Try again
      </Button>
    </div>
  )
}
