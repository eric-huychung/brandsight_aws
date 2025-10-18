"use client"

import { AlertTriangle } from "lucide-react"

export default function DemoNotice() {
  const isDemo = !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || 
                 process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === 'pk_test_demo'

  if (!isDemo) return null

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
      <div className="flex">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-yellow-400" />
        </div>
        <div className="ml-3">
          <p className="text-sm text-yellow-700">
            <strong>Demo Mode:</strong> Configure Clerk authentication keys in .env.local to enable full functionality.
            <br />
            <span className="text-xs">
              Get your keys from{' '}
              <a 
                href="https://dashboard.clerk.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-yellow-800"
              >
                Clerk Dashboard
              </a>
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}