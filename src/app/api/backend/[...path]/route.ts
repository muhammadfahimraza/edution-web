import { NextRequest, NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  clearAuthCookies,
  cookieOptions,
  getBackendApiBase,
  readAccessCookie,
  readRefreshCookie,
  setAuthCookies,
  readSessionCookie,
  ROLE_COOKIE,
} from '@/lib/auth-cookies';
import { cookies } from 'next/headers';

type RouteContext = { params: Promise<{ path: string[] }> };

async function refreshTokens(): Promise<string | null> {
  const refreshToken = await readRefreshCookie();
  if (!refreshToken) return null;

  const response = await fetch(`${getBackendApiBase()}/auth/refresh`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    await clearAuthCookies();
    return null;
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

  return data.accessToken;
}

async function proxy(
  request: NextRequest,
  pathParts: string[],
  retry = false,
  cachedBody?: ArrayBuffer,
  accessOverride?: string | null,
): Promise<Response> {
  const apiBase = getBackendApiBase();
  const path = `/${pathParts.join('/')}`;
  const url = new URL(request.url);
  const target = `${apiBase}${path}${url.search}`;

  const headers: Record<string, string> = {
    Accept: request.headers.get('accept') ?? 'application/json',
  };

  const contentType = request.headers.get('content-type');
  if (contentType) {
    headers['Content-Type'] = contentType;
  }

  const idempotencyKey = request.headers.get('idempotency-key');
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  const access =
    accessOverride === undefined ? await readAccessCookie() : accessOverride;
  if (access) {
    headers.Authorization = `Bearer ${access}`;
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const body = hasBody
    ? (cachedBody ?? (await request.arrayBuffer()))
    : undefined;

  if (pathParts.join('/') === 'auth/logout') {
    const refreshToken = await readRefreshCookie();
    let payload: Record<string, unknown> = {};
    if (hasBody && body && body.byteLength > 0) {
      try {
        payload = JSON.parse(new TextDecoder().decode(body)) as Record<string, unknown>;
      } catch {
        payload = {};
      }
    }
    if (refreshToken && !payload.refreshToken) {
      payload.refreshToken = refreshToken;
    }
    const upstream = await fetch(`${apiBase}/auth/logout`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
      },
      body: JSON.stringify(payload),
    });
    await clearAuthCookies();
    return new NextResponse(null, { status: upstream.status === 204 ? 204 : upstream.status });
  }

  let outgoingBody: ArrayBuffer | string | undefined = body;
  if (pathParts.join('/') === 'auth/staff/change-password' && body && body.byteLength > 0) {
    // Tell the API which refresh token belongs to this browser so it is not revoked.
    try {
      const payload = JSON.parse(new TextDecoder().decode(body)) as Record<string, unknown>;
      const refreshToken = await readRefreshCookie();
      if (refreshToken && !payload.refreshToken) {
        payload.refreshToken = refreshToken;
      }
      outgoingBody = JSON.stringify(payload);
    } catch {
      outgoingBody = body;
    }
  }

  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: outgoingBody,
  });

  if (upstream.status === 401 && !retry && (await readRefreshCookie())) {
    const nextAccess = await refreshTokens();
    if (nextAccess) {
      // Pass the new access token explicitly — cookie jar may still reflect the request.
      return proxy(request, pathParts, true, body, nextAccess);
    }
  }

  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get('content-type');
  if (upstreamType) {
    responseHeaders.set('content-type', upstreamType);
  }

  if (upstream.ok && access) {
    const jar = await cookies();
    jar.set(ACCESS_COOKIE, access, cookieOptions(60 * 15));
  }

  if (upstream.status === 204) {
    return new NextResponse(null, { status: 204, headers: responseHeaders });
  }

  const buf = await upstream.arrayBuffer();
  return new NextResponse(buf, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}
