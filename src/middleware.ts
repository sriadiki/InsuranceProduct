// Authentication and authorization middleware

import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/agents',
  '/carriers',
  '/leads',
  '/quote-requests',
  '/seo',
  '/settings',
];

// Routes that require admin role (broker_admin or super_admin)
const adminRoutes = [
  '/agents/onboarding',
  '/seo',
];

// Routes that require super_admin role only
const superAdminRoutes = [
  '/admin',
];

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  // Refresh session if expired
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { pathname } = req.nextUrl;

  // Check if route requires authentication
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // If protected route and no session, redirect to login
  if (isProtectedRoute && !session) {
    const redirectUrl = new URL('/login', req.url);
    redirectUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // If authenticated, check role-based access
  if (session && isProtectedRoute) {
    // Get user role from database
    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single();

    const userRole = user?.role;

    // Check super admin routes
    const isSuperAdminRoute = superAdminRoutes.some((route) =>
      pathname.startsWith(route)
    );
    if (isSuperAdminRoute && userRole !== 'super_admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // Check admin routes
    const isAdminRoute = adminRoutes.some((route) =>
      pathname.startsWith(route)
    );
    if (
      isAdminRoute &&
      userRole !== 'super_admin' &&
      userRole !== 'broker_admin'
    ) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }

  // If on auth page and already logged in, redirect to dashboard
  if (session && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
};
