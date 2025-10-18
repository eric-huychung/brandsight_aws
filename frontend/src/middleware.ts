import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  // Add security headers
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin')
  
  // Handle role-based routing for authenticated users
  const pathname = request.nextUrl.pathname
  
  // For the main page, let client-side handle routing
  // This avoids SSR issues with Clerk authentication
  if (pathname === '/') {
    return response
  }
  
  // For admin page, let client-side handle authentication
  if (pathname === '/admin') {
    return response
  }
  
  // For dashboard page, let client-side handle authentication
  if (pathname === '/dashboard') {
    return response
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}