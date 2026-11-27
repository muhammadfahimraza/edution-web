import {
  dehydrate,
  hydrate,
  type DehydratedState,
  type QueryClient,
} from '@tanstack/react-query';
import { getStoredSession } from '@/lib/auth-session';

/**
 * Keeps the last successful API data in this browser tab (sessionStorage) so a
 * reload shows data immediately and refreshes it in the background, instead of
 * blank-then-filling. Tied to the signed-in user; cleared on login and logout.
 */
const STORAGE_KEY = 'edution-web:query-cache:v1';
const MAX_AGE_MS = 6 * 60 * 60 * 1000;
const MAX_BYTES = 2_000_000;
const SAVE_DEBOUNCE_MS = 2000;

type Stored = { subject: string; savedAt: number; state: DehydratedState };

function currentSubject(): string | null {
  const session = getStoredSession();
  if (!session) return null;
  return session.typ === 'staff' ? session.staff.id : session.admin.id;
}

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function restoreQueryCache(client: QueryClient): void {
  const store = storage();
  if (!store) return;
  try {
    const subject = currentSubject();
    const raw = store.getItem(STORAGE_KEY);
    if (!subject || !raw) return;
    const stored = JSON.parse(raw) as Stored;
    if (stored.subject !== subject || Date.now() - stored.savedAt > MAX_AGE_MS) {
      store.removeItem(STORAGE_KEY);
      return;
    }
    hydrate(client, stored.state);
  } catch {
    store.removeItem(STORAGE_KEY);
  }
}

export function clearPersistedQueryCache(): void {
  try {
    storage()?.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function save(client: QueryClient): void {
  const store = storage();
  const subject = currentSubject();
  if (!store || !subject) return;
  try {
    const state = dehydrate(client, {
      shouldDehydrateQuery: q =>
        q.state.status === 'success' &&
        q.queryKey[0] === 'edution' &&
        q.queryKey[1] !== 'auth',
    });
    const payload = JSON.stringify({ subject, savedAt: Date.now(), state } satisfies Stored);
    if (payload.length <= MAX_BYTES) store.setItem(STORAGE_KEY, payload);
  } catch {
    // best effort (quota, private mode)
  }
}

export function startPersistingQueryCache(client: QueryClient): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const unsubscribe = client.getQueryCache().subscribe(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => save(client), SAVE_DEBOUNCE_MS);
  });
  const onHide = () => {
    if (document.visibilityState === 'hidden') save(client);
  };
  document.addEventListener('visibilitychange', onHide);
  return () => {
    if (timer) clearTimeout(timer);
    unsubscribe();
    document.removeEventListener('visibilitychange', onHide);
  };
}
