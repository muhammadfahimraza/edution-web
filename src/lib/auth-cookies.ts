import { cookies } from 'next/headers';

export const ACCESS_COOKIE = 'edution_access';
export const REFRESH_COOKIE = 'edution_refresh';
export const ROLE_COOKIE = 'edution_role';
export const SESSION_COOKIE = 'edution_session';

const isProd = process.env.NODE_ENV === 'production';

export function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true as const,
    secure: isProd,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export async function setAuthCookies(input: {
  accessToken: string;
  refreshToken: string;
  role: string;
  sessionJson: string;
}) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, input.accessToken, cookieOptions(60 * 15));
  jar.set(REFRESH_COOKIE, input.refreshToken, cookieOptions(60 * 60 * 24 * 30));
  jar.set(ROLE_COOKIE, input.role, cookieOptions(60 * 60 * 24 * 30));
  jar.set(SESSION_COOKIE, input.sessionJson, cookieOptions(60 * 60 * 24 * 30));
}

export async function clearAuthCookies() {
  const jar = await cookies();
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, ROLE_COOKIE, SESSION_COOKIE]) {
    jar.set(name, '', { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', maxAge: 0 });
  }
}

export async function readAccessCookie() {
  return (await cookies()).get(ACCESS_COOKIE)?.value ?? null;
}

export async function readRefreshCookie() {
  return (await cookies()).get(REFRESH_COOKIE)?.value ?? null;
}

export async function readSessionCookie() {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

export function getBackendApiBase() {
  return (
    process.env.API_INTERNAL_BASE_URL?.replace(/\/$/, '') ??
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ??
    'http://localhost:3005/api/v1'
  );
}
