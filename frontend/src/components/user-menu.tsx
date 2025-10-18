"use client"

import { useEffect, useState } from "react"
import { UserButton } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { User } from "lucide-react"

// Check if we have valid Clerk keys
const hasValidClerkKeys = () => {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  return publishableKey && 
         publishableKey !== 'pk_test_demo' && 
         publishableKey.startsWith('pk_')
}

export default function UserMenu() {
  const [isClient, setIsClient] = useState(false)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    setIsClient(true)
    setIsDemo(!hasValidClerkKeys())
  }, [])

  if (!isClient) {
    return null
  }

  if (isDemo) {
    return (
      <Button variant="ghost" size="sm">
        <User className="w-5 h-5" />
      </Button>
    )
  }

  return <UserButton afterSignOutUrl="/" />
}