import { NextRequest, NextResponse } from 'next/server'

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export async function GET(
  request: NextRequest,
  { params }: { params: { brand: string } }
) {
  try {
    const { brand } = params
    const { searchParams } = new URL(request.url)
    const lastKey = searchParams.get('lastKey')
    
    const API_BASE_URL = getApiUrl()
    let url = `${API_BASE_URL}/admin/brands/${brand}/users`
    if (lastKey) {
      url += `?lastKey=${encodeURIComponent(lastKey)}`
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Backend API error: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch brand users' },
      { status: 500 }
    )
  }
}
