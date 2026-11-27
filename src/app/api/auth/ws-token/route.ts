import { NextResponse } from 'next/server';
import { readAccessCookie, readRefreshCookie, setAuthCookies, ROLE_COOKIE, readSessionCookie } from '@/lib/auth-cookies';
import { getBackendApiBase } from '@/lib/auth-cookies';
import { cookies } from 'next/headers';

/**
 * Returns a short-lived access JWT for browser WebSocket auth.
 * Access token stays httpOnly for REST; this endpoint is same-origin only.
 */
export async function GET() {
  let accessToken = await readAccessCookie();

  if (!accessToken) {
    const refreshToken = await readRefreshCookie();
    if (!refreshToken) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const response = await fetch(`${getBackendApiBase()}/auth/refresh`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const data = (await response.json()) as {
      accessToken: string;
      refreshToken: string;
    };
    const jar = await cookies();
    const role = jar.get(ROLE_COOKIE)?.value ?? 'staff';
    const sessionJson = (await readSessionCookie()) ?? '{}';
    await setAuthCookies({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      role,
      sessionJson,
    });
    accessToken = data.accessToken;
  }

  const apiBase =
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ??
    'http://localhost:3005/api/v1';
  const socketUrl = apiBase.replace(/\/api\/v1$/, '') || 'http://localhost:3005';

  return NextResponse.json({
    token: accessToken,
    socketUrl,
  });
}
