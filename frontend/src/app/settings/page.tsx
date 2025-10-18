'use client'

import { useUser } from '@clerk/nextjs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Bell, User, CreditCard } from 'lucide-react'
import { TopNav } from '@/components/top-nav'
import { Footer } from '@/components/footer'

export default function SettingsPage() {
  const { user, isLoaded } = useUser()

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <div className="min-h-screen bg-gray-50 flex-1">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600 mt-2">Manage your account preferences and notifications</p>
          </div>

          <div className="space-y-6">
            {/* Profile Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Profile Settings
                </CardTitle>
                <CardDescription>
                  Your personal information and preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">First Name</Label>
                    <p className="text-gray-900 mt-1">{user?.firstName || 'Not provided'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Last Name</Label>
                    <p className="text-gray-900 mt-1">{user?.lastName || 'Not provided'}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">Email Address</Label>
                  <p className="text-gray-900 mt-1">{user?.primaryEmailAddress?.emailAddress || 'Not provided'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Notification Settings */}
          <Card className="relative">
            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">Coming Soon</p>
                <p className="text-xs text-gray-500">Feature will be implemented in the future</p>
              </div>
            </div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Choose how you want to be notified about brand mentions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-gray-500">Receive email alerts for new brand mentions</p>
                </div>
                <Switch id="email-notifications" defaultChecked disabled />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="weekly-reports">Weekly Reports</Label>
                  <p className="text-sm text-gray-500">Get weekly summary reports</p>
                </div>
                <Switch id="weekly-reports" defaultChecked disabled />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="critical-alerts">Critical Alerts</Label>
                  <p className="text-sm text-gray-500">Immediate notifications for negative mentions</p>
                </div>
                <Switch id="critical-alerts" defaultChecked disabled />
              </div>
            </CardContent>
          </Card>

          {/* Account & Billing */}
          <Card className="relative">
            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">Coming Soon</p>
                <p className="text-xs text-gray-500">Feature will be implemented in the future</p>
              </div>
            </div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Account & Billing
              </CardTitle>
              <CardDescription>
                Manage your subscription and billing information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Current Plan</Label>
                  <p className="text-sm text-gray-500">Your current subscription plan</p>
                </div>
                <Badge variant="secondary">Free Trial</Badge>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Usage This Month</Label>
                  <p className="text-sm text-gray-500">Brand analyses performed</p>
                </div>
                <span className="text-sm font-medium">5 / 10</span>
              </div>
              <Button variant="outline" disabled>Upgrade Plan</Button>
            </CardContent>
          </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}