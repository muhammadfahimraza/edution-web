import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { ACCESS_COOKIE, ROLE_COOKIE } from '@/lib/auth-cookies';
import type { StaffPortalRole } from '@/lib/schoolPortal';
import { staffPortalPath } from '@/lib/schoolPortal';

async function verifyAccess(token: string) {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      issuer: 'edution-api',
    });
    return payload;
  } catch {
    return null;
  }
}

function staffRoleToPortal(role: string): StaffPortalRole {
  if (role === 'principal') return 'principal';
  if (role === 'teacher') return 'teacher';
  if (role === 'field') return 'field';
  return 'admin';
}

function parseSchoolPath(pathname: string): {
  slug: string;
  portal: StaffPortalRole | 'profile' | null;
} | null {
  const match = pathname.match(
    /^\/s\/([^/]+)(?:\/(admin|principal|teacher|field|profile))?(?:\/|$)/,
  );
  if (!match) return null;
  return {
    slug: match[1],
    portal: (match[2] as StaffPortalRole | 'profile' | undefined) ?? null,
  };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const roleCookie = request.cookies.get(ROLE_COOKIE)?.value;

  const isAdminArea = pathname.startsWith('/admin') && !pathname.startsWith('/admin/login');
  const isSchoolArea = pathname.startsWith('/s/');

  if (!isAdminArea && !isSchoolArea) {
    return NextResponse.next();
  }

  if (!access) {
    const url = request.nextUrl.clone();
    url.pathname = isAdminArea ? '/admin/login' : '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  const payload = await verifyAccess(access);
  if (!payload) {
    const url = request.nextUrl.clone();
    url.pathname = isAdminArea ? '/admin/login' : '/login';
    url.searchParams.set('next', pathname);
    const res = NextResponse.redirect(url);
    res.cookies.set(ACCESS_COOKIE, '', { path: '/', maxAge: 0 });
    res.cookies.set(ROLE_COOKIE, '', { path: '/', maxAge: 0 });
    return res;
  }

  const typ = String(payload.typ ?? '');
  const role = String(payload.role ?? roleCookie ?? '');

  if (isAdminArea && typ !== 'platform_admin' && role !== 'platform_admin') {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    return NextResponse.redirect(url);
  }

  if (isSchoolArea) {
    if (typ !== 'staff' && typ !== 'platform_admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }

    const parsed = parseSchoolPath(pathname);
    if (parsed && typ === 'staff') {
      const tokenSlug = String(payload.schoolSlug ?? '');
      if (!tokenSlug || tokenSlug !== parsed.slug) {
        const url = request.nextUrl.clone();
        url.pathname = tokenSlug
          ? staffPortalPath(tokenSlug, staffRoleToPortal(role))
          : '/login';
        return NextResponse.redirect(url);
      }

      // Keep staff inside their role portal (profile is shared).
      if (
        parsed.portal &&
        parsed.portal !== 'profile' &&
        parsed.portal !== staffRoleToPortal(role)
      ) {
        const url = request.nextUrl.clone();
        url.pathname = staffPortalPath(parsed.slug, staffRoleToPortal(role));
        return NextResponse.redirect(url);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/s/:path*'],
};
