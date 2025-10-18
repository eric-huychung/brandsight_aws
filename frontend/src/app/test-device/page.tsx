"use client"

import { useDeviceDetection } from '@/hooks/use-device-detection'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Monitor, Smartphone, Tablet, RotateCcw } from 'lucide-react'

export default function TestDevicePage() {
  const deviceInfo = useDeviceDetection()

  const getDeviceIcon = () => {
    if (deviceInfo.isTablet) return <Tablet className="h-6 w-6" />
    if (deviceInfo.isMobile) return <Smartphone className="h-6 w-6" />
    return <Monitor className="h-6 w-6" />
  }

  const getDeviceType = () => {
    if (deviceInfo.isTablet) return "Tablet"
    if (deviceInfo.isMobile) return "Mobile"
    return "Desktop"
  }

  const getDeviceColor = () => {
    if (deviceInfo.isTablet) return "bg-orange-100 text-orange-800"
    if (deviceInfo.isMobile) return "bg-red-100 text-red-800"
    return "bg-green-100 text-green-800"
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Device Detection Test</h1>
          <p className="text-gray-600">This page shows what device type BrandSight detects</p>
        </div>

        {!deviceInfo.isLoaded ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Detecting device...</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Device Type Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  {getDeviceIcon()}
                  <span>Device Type</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <Badge className={getDeviceColor()}>
                    {getDeviceType()}
                  </Badge>
                  <span className="text-gray-600">
                    BrandSight will show {deviceInfo.isMobile ? 'mobile landing page' : 'full desktop experience'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Screen Information */}
            <Card>
              <CardHeader>
                <CardTitle>Screen Information</CardTitle>
                <CardDescription>Current screen dimensions and orientation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Dimensions</p>
                    <p className="font-mono text-lg">
                      {deviceInfo.screenWidth} × {deviceInfo.screenHeight}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Orientation</p>
                    <Badge variant={deviceInfo.isLandscape ? "default" : "secondary"}>
                      {deviceInfo.isLandscape ? "Landscape" : "Portrait"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* User Agent */}
            <Card>
              <CardHeader>
                <CardTitle>User Agent</CardTitle>
                <CardDescription>Browser and device information</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-mono text-sm bg-gray-100 p-3 rounded break-all">
                  {deviceInfo.userAgent}
                </p>
              </CardContent>
            </Card>

            {/* Detection Logic */}
            <Card>
              <CardHeader>
                <CardTitle>Detection Details</CardTitle>
                <CardDescription>How BrandSight determined your device type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Screen Width &lt; 1024px:</span>
                    <Badge variant={deviceInfo.screenWidth < 1024 ? "destructive" : "secondary"}>
                      {deviceInfo.screenWidth < 1024 ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Screen Width &lt; 480px:</span>
                    <Badge variant={deviceInfo.screenWidth < 480 ? "destructive" : "secondary"}>
                      {deviceInfo.screenWidth < 480 ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Screen Width ≥ 1200px:</span>
                    <Badge variant={deviceInfo.screenWidth >= 1200 ? "default" : "secondary"}>
                      {deviceInfo.screenWidth >= 1200 ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Refresh Detection</span>
              </button>
              
              <button
                onClick={() => window.history.back()}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Go Back
              </button>
            </div>

            {/* Info Box */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <p className="text-blue-800 text-sm">
                  <strong>Note:</strong> This page helps you understand how BrandSight detects your device. 
                  If you're on mobile, you'll see the mobile landing page. If you're on desktop, 
                  you'll see the full application. Try resizing your browser window to see the detection change in real-time.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
