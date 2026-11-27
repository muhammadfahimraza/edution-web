import { NextResponse } from 'next/server';
import {
  clearAuthCookies,
  readSessionCookie,
  setAuthCookies,
} from '@/lib/auth-cookies';

export async function GET() {
  const raw = await readSessionCookie();
  if (!raw) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  try {
    return NextResponse.json({ authenticated: true, session: JSON.parse(raw) });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    accessToken?: string;
    refreshToken?: string;
    role?: string;
    session?: unknown;
  };

  if (!body.accessToken || !body.refreshToken || !body.role || !body.session) {
    return NextResponse.json({ error: 'Missing session fields' }, { status: 400 });
  }

  await setAuthCookies({
    accessToken: body.accessToken,
    refreshToken: body.refreshToken,
    role: body.role,
    sessionJson: JSON.stringify(body.session),
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearAuthCookies();
  return new NextResponse(null, { status: 204 });
}
