'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import AdminDashboard from '@/components/admin-dashboard'
import { TopNav } from '@/components/top-nav'
import { Footer } from '@/components/footer'

export default function AdminPage() {
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isCheckingRole, setIsCheckingRole] = useState(true)

  useEffect(() => {
    if (!isLoaded) return

    if (!user) {
      setIsCheckingRole(false)
      return
    }

    // Extract role from Clerk metadata (same as main page)
    const metadata = user.publicMetadata || {}
    const role = metadata.role as string || 'client'
    
    // If not admin, redirect to client dashboard
    if (role !== 'admin') {
      router.push('/dashboard')
      return
    }

    // If admin, authorize access
    setIsAuthorized(true)
    setIsCheckingRole(false)
  }, [isLoaded, user, router])

  // Show loading while checking role
  if (!isLoaded || isCheckingRole || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying admin access...</p>
        </div>
      </div>
    )
  }

  const userId = user?.id || 'default_user'
  
  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1">
        <AdminDashboard userId={userId} />
      </main>
      <Footer />
    </div>
  )
}