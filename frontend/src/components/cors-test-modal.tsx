'use client'

import { useState } from 'react'
import { useAuth } from '@clerk/nextjs'

export function CorsTestModal() {
  const { getToken } = useAuth()
  const [testResult, setTestResult] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const testDirectAPI = async () => {
    setIsLoading(true)
    setTestResult('Testing...')
    
    try {
      const token = await getToken()
      if (!token) {
        setTestResult('❌ No token available')
        return
      }

      // Try to make the API call
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/permissions`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setTestResult(`✅ API Success: ${JSON.stringify(data, null, 2)}`)
      } else {
        setTestResult(`❌ API Error: ${response.status} - ${response.statusText}`)
      }
    } catch (error) {
      setTestResult(`❌ Network Error: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  const testCorsWorkaround = async () => {
    setIsLoading(true)
    setTestResult('Testing CORS workaround...')
    
    try {
      const token = await getToken()
      if (!token) {
        setTestResult('❌ No token available')
        return
      }

      // Try with mode: 'no-cors' (this won't return data but will test connectivity)
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/permissions`, {
        method: 'GET',
        mode: 'no-cors',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      setTestResult(`✅ CORS Workaround: Response type: ${response.type}, Status: ${response.status || 'opaque'}`)
    } catch (error) {
      setTestResult(`❌ CORS Workaround Error: ${error}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
      <h3 className="text-orange-900 font-medium mb-3">🔧 CORS Testing</h3>
      
      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            onClick={testDirectAPI}
            disabled={isLoading}
            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            Test Direct API
          </button>
          <button
            onClick={testCorsWorkaround}
            disabled={isLoading}
            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:opacity-50"
          >
            Test CORS Workaround
          </button>
        </div>
        
        {testResult && (
          <div className="bg-white p-3 rounded border">
            <pre className="text-xs whitespace-pre-wrap">{testResult}</pre>
          </div>
        )}
      </div>
    </div>
  )
}