import { NextRequest, NextResponse } from 'next/server'

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string; brand: string } }
) {
  try {
    const { userId, brand } = params
    
    const API_BASE_URL = getApiUrl()
    const response = await fetch(`${API_BASE_URL}/admin/assignments/${userId}/${brand}`, {
      method: 'DELETE',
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
      { error: 'Failed to delete brand assignment' },
      { status: 500 }
    )
  }
}
