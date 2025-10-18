"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldX, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface AccessDeniedProps {
  title?: string
  message?: string
  showBackButton?: boolean
}

export function AccessDenied({ 
  title = "Access Denied",
  message = "You don't have permission to access this page.",
  showBackButton = true
}: AccessDeniedProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <ShieldX className="w-6 h-6 text-red-600" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-900">
            {title}
          </CardTitle>
          <CardDescription className="text-gray-600">
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {showBackButton && (
            <Button asChild className="w-full">
              <Link href="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function BrandAnalysisAccessDenied() {
  return (
    <AccessDenied
      title="Brand Analysis Access Required"
      message="Brand Analysis requires admin access. Contact your administrator for access."
    />
  )
}