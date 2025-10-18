"use client"

export const dynamic = 'force-dynamic';

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import LandingPage from "@/components/landing-page"
import MobileLandingPage from "@/components/mobile-landing-page"
import AnalyticsDashboard from "@/components/analytics-dashboard"
import DemoNotice from "@/components/demo-notice"
import AuthWrapper from "@/components/auth-wrapper"
import { useUser } from '@clerk/nextjs'
import { TopNav } from '@/components/top-nav'
import { Footer } from '@/components/footer'
import { useIsMobile } from '@/hooks/use-device-detection'

function OverviewContent() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  
  useEffect(() => {
    if (!isLoaded || !user) return
    
    // Extract role from Clerk metadata
    const metadata = user.publicMetadata || {}
    const role = metadata.role as string || 'client'
    
    // If admin, redirect to admin dashboard
    if (role === 'admin') {
      router.push('/admin')
      return
    }
    
    // If not admin, redirect to client dashboard
    router.push('/dashboard')
  }, [isLoaded, user, router])
  
  if (!isLoaded) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }
  
  // Show loading while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting to dashboard...</p>
      </div>
    </div>
  )
}

export default function Home() {
  const { isMobile, isLoaded } = useIsMobile()

  // Show loading while detecting device
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Detecting device...</p>
        </div>
      </div>
    )
  }

  // If mobile device, show mobile landing page
  if (isMobile) {
    return <MobileLandingPage />
  }

  // If desktop device, show normal content
  return (
    <div className="min-h-screen bg-gray-50">
      <DemoNotice />
      <AuthWrapper 
        fallback={<LandingPage />}
      >
        <OverviewContent />
      </AuthWrapper>
    </div>
  )
}