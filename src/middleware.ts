import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Get the path
  const path = request.nextUrl.pathname
  
  // Get the authentication token from cookies
  const authToken = request.cookies.get('auth-token')?.value
  const userRole = request.cookies.get('user-role')?.value

  // Define protected routes
  const adminRoutes = path.startsWith('/admin')
  const voterRoutes = path.startsWith('/voter')
  const isProtectedRoute = adminRoutes || voterRoutes

  // Redirect to login if accessing protected route without authentication
  if (isProtectedRoute && !authToken) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // If authenticated, check role-based access
  if (authToken && userRole) {
    // Prevent voters from accessing admin routes
    if (adminRoutes && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url))
    }

    // Prevent admins from accessing voter routes
    if (voterRoutes && userRole !== 'voter') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

// Configure which routes to run middleware on
export const config = {
  matcher: ['/admin/:path*', '/voter/:path*']
}