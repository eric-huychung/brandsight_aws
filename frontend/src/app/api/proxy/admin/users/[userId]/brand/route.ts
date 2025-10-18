import { NextRequest, NextResponse } from 'next/server'

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const API_BASE_URL = getApiUrl()
    const body = await request.json()
    
    const response = await fetch(`${API_BASE_URL}/admin/users/${params.userId}/brand`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      throw new Error(`Backend API error: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to assign brand to user' },
      { status: 500 }
    )
  }
}
