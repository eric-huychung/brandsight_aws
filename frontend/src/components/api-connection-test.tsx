'use client'

import { useState } from 'react'
import { apiClient } from '@/lib/api-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Loader2, AlertTriangle } from "lucide-react"

interface TestResult {
  name: string
  status: 'pending' | 'success' | 'error'
  message: string
  details?: any
}

export default function ApiConnectionTest() {
  const [tests, setTests] = useState<TestResult[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const updateTest = (name: string, status: TestResult['status'], message: string, details?: any) => {
    setTests(prev => {
      const existing = prev.find(t => t.name === name)
      if (existing) {
        existing.status = status
        existing.message = message
        existing.details = details
        return [...prev]
      } else {
        return [...prev, { name, status, message, details }]
      }
    })
  }

  const runTests = async () => {
    setIsRunning(true)
    setTests([])

    // Test 1: Environment Variables
    updateTest('Environment Variables', 'pending', 'Checking configuration...')
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    const apiKey = process.env.NEXT_PUBLIC_API_KEY
    const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

    if (!apiUrl) {
      updateTest('Environment Variables', 'error', 'NEXT_PUBLIC_API_URL is not set')
    } else if (!apiKey) {
      updateTest('Environment Variables', 'error', 'NEXT_PUBLIC_API_KEY is not set')
    } else if (!clerkKey) {
      updateTest('Environment Variables', 'error', 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set')
    } else {
      updateTest('Environment Variables', 'success', 'All environment variables are set', {
        apiUrl: apiUrl.substring(0, 50) + '...',
        hasApiKey: !!apiKey,
        hasClerkKey: !!clerkKey
      })
    }

    // Test 2: API URL Validation
    updateTest('API URL Validation', 'pending', 'Validating API URL format...')
    
    try {
      if (apiUrl) {
        new URL(apiUrl)
        updateTest('API URL Validation', 'success', 'API URL format is valid')
      } else {
        updateTest('API URL Validation', 'error', 'API URL is not set')
      }
    } catch {
      updateTest('API URL Validation', 'error', 'API URL format is invalid')
    }

    // Test 3: Basic Connectivity
    updateTest('Basic Connectivity', 'pending', 'Testing basic API connection...')
    
    try {
      const response = await fetch(apiUrl + '/health', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey && { 'x-api-key': apiKey })
        }
      })

      if (response.ok) {
        const data = await response.json()
        updateTest('Basic Connectivity', 'success', 'API is reachable', data)
      } else {
        updateTest('Basic Connectivity', 'error', `HTTP ${response.status}: ${response.statusText}`)
      }
    } catch (error) {
      updateTest('Basic Connectivity', 'error', `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }

    // Test 4: CORS Configuration
    updateTest('CORS Configuration', 'pending', 'Testing CORS headers...')
    
    try {
      const response = await fetch(apiUrl + '/health', {
        method: 'OPTIONS',
        headers: {
          'Origin': window.location.origin,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type,Authorization,x-api-key'
        }
      })

      const corsHeaders = {
        'Access-Control-Allow-Origin': response.headers.get('Access-Control-Allow-Origin'),
        'Access-Control-Allow-Methods': response.headers.get('Access-Control-Allow-Methods'),
        'Access-Control-Allow-Headers': response.headers.get('Access-Control-Allow-Headers')
      }

      if (corsHeaders['Access-Control-Allow-Origin']) {
        updateTest('CORS Configuration', 'success', 'CORS is properly configured', corsHeaders)
      } else {
        updateTest('CORS Configuration', 'error', 'CORS headers are missing')
      }
    } catch (error) {
      updateTest('CORS Configuration', 'error', `CORS test failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }

    // Test 5: Enhanced Analysis Endpoint
    updateTest('Enhanced Analysis Endpoint', 'pending', 'Testing enhanced analysis endpoint...')
    
    try {
      // This should fail with validation error since we're not providing valid data
      // But it should reach the endpoint
      const response = await fetch(apiUrl + '/enhanced-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey && { 'x-api-key': apiKey })
        },
        body: JSON.stringify({}) // Empty body to trigger validation
      })

      if (response.status === 400) {
        // This is expected - validation error means endpoint is working
        const errorData = await response.json()
        updateTest('Enhanced Analysis Endpoint', 'success', 'Endpoint is accessible (validation error expected)', errorData)
      } else if (response.status === 401 || response.status === 403) {
        updateTest('Enhanced Analysis Endpoint', 'error', 'Authentication/Authorization failed')
      } else {
        updateTest('Enhanced Analysis Endpoint', 'success', `Endpoint responded with status ${response.status}`)
      }
    } catch (error) {
      updateTest('Enhanced Analysis Endpoint', 'error', `Endpoint test failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }

    setIsRunning(false)
  }

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />
    }
  }

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Running</Badge>
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">Pass</Badge>
      case 'error':
        return <Badge variant="destructive">Fail</Badge>
    }
  }

  const allTestsPassed = tests.length > 0 && tests.every(test => test.status === 'success')
  const hasErrors = tests.some(test => test.status === 'error')

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          API Connection Test
        </CardTitle>
        <CardDescription>
          Test your Vercel frontend connection to AWS API Gateway
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Button 
            onClick={runTests} 
            disabled={isRunning}
            className="flex items-center gap-2"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running Tests...
              </>
            ) : (
              'Run Connection Tests'
            )}
          </Button>
          
          {tests.length > 0 && (
            <div className="flex items-center gap-2">
              {allTestsPassed && (
                <Badge variant="default" className="bg-green-100 text-green-800">
                  All Tests Passed
                </Badge>
              )}
              {hasErrors && (
                <Badge variant="destructive">
                  {tests.filter(t => t.status === 'error').length} Test(s) Failed
                </Badge>
              )}
            </div>
          )}
        </div>

        {tests.length > 0 && (
          <div className="space-y-3">
            {tests.map((test, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(test.status)}
                    <span className="font-medium">{test.name}</span>
                  </div>
                  {getStatusBadge(test.status)}
                </div>
                
                <p className="text-sm text-gray-600 mb-2">{test.message}</p>
                
                {test.details && (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-blue-600 hover:text-blue-800">
                      View Details
                    </summary>
                    <pre className="mt-2 p-2 bg-gray-100 rounded overflow-x-auto">
                      {JSON.stringify(test.details, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}

        {hasErrors && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <h4 className="font-medium text-red-800 mb-2">Troubleshooting Tips:</h4>
            <ul className="text-sm text-red-700 space-y-1">
              <li>• Check that all environment variables are set in Vercel</li>
              <li>• Verify your API Gateway URL is correct</li>
              <li>• Ensure CORS is configured for your Vercel domain</li>
              <li>• Check that your API key is valid and has proper permissions</li>
              <li>• Review the VERCEL_API_GATEWAY_SETUP.md guide</li>
            </ul>
          </div>
        )}

        {allTestsPassed && (
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h4 className="font-medium text-green-800 mb-2">✅ Connection Successful!</h4>
            <p className="text-sm text-green-700">
              Your Vercel frontend is properly connected to your AWS API Gateway. 
              You can now use the enhanced brand analysis features.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}