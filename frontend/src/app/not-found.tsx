"use client"

export const dynamic = 'force-dynamic';

import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <h1 className="text-6xl font-bold text-aws-primary mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">Page Not Found</h2>
      <p className="text-gray-600 mb-8 max-w-md">
        Sorry, we couldn’t find the page you’re looking for. It might have been moved, deleted, or maybe you just mistyped the URL.
      </p>
      <Link href="/">
        <Button className="aws-button">
          Go back home
        </Button>
      </Link>
    </div>
  )
}
