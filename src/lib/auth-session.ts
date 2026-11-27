import type { StaffRoleApi } from './api/auth';
import type { StaffPortalRole } from './schoolPortal';

export type StoredSession =
  | {
      typ: 'platform_admin';
      admin: {
        id: string;
        email: string;
        displayName: string | null;
        role: 'platform_admin';
      };
    }
  | {
      typ: 'staff';
      staff: {
        id: string;
        email: string;
        displayName: string | null;
        role: StaffRoleApi;
        schoolId: string;
        schoolSlug: string;
        schoolName: string;
      };
    };

/** In-memory flag so client hooks know a session cookie was established this tab. */
let sessionActive = false;
let cachedSession: StoredSession | null = null;

/** Must match STORAGE_KEY in lib/query/persist.ts (not imported: avoids a cycle). */
const QUERY_CACHE_KEY = 'edution-web:query-cache:v1';

function dropPersistedQueryCache() {
  try {
    window.sessionStorage.removeItem(QUERY_CACHE_KEY);
  } catch {
    // ignore
  }
}

export function mapStaffRoleToPortal(role: StaffRoleApi): StaffPortalRole {
  if (role === 'school_admin') return 'admin';
  if (role === 'principal') return 'principal';
  if (role === 'teacher') return 'teacher';
  return 'field';
}

export async function saveAuthSession(input: {
  accessToken: string;
  refreshToken: string;
  session: StoredSession;
}) {
  if (typeof window === 'undefined') return;

  const role =
    input.session.typ === 'platform_admin'
      ? 'platform_admin'
      : input.session.staff.role;

  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      accessToken: input.accessToken,
      refreshToken: input.refreshToken,
      role,
      session: input.session,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to establish secure session cookie');
  }

  // A new login must never see the previous user's cached data.
  dropPersistedQueryCache();
  sessionActive = true;
  cachedSession = input.session;
}

export async function clearAuthSession() {
  if (typeof window === 'undefined') return;
  sessionActive = false;
  cachedSession = null;
  dropPersistedQueryCache();
  await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => undefined);
}

export function setTokens(_accessToken: string, _refreshToken: string) {
  // Tokens live in httpOnly cookies via /api/auth/session and the backend proxy.
}

export function getAccessToken(): string | null {
  // Access token is httpOnly — presence is tracked in-memory after login / hydrate.
  return sessionActive ? 'cookie' : null;
}

export function getRefreshToken(): string | null {
  return sessionActive ? 'cookie' : null;
}

export function getStoredSession(): StoredSession | null {
  return cachedSession;
}

export function markSessionActive(session?: StoredSession | null) {
  sessionActive = true;
  if (session) {
    cachedSession = session;
  }
}

export async function hydrateAuthSessionFromCookie() {
  if (typeof window === 'undefined') return null;
  try {
    const response = await fetch('/api/auth/session', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      sessionActive = false;
      cachedSession = null;
      return null;
    }
    const data = (await response.json()) as {
      authenticated: boolean;
      session?: StoredSession;
    };
    if (!data.authenticated || !data.session) {
      sessionActive = false;
      cachedSession = null;
      return null;
    }
    sessionActive = true;
    cachedSession = data.session;
    return data.session;
  } catch {
    sessionActive = false;
    cachedSession = null;
    return null;
  }
}
