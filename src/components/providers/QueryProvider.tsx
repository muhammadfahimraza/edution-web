'use client';

import { useState, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { configureApiAuth } from '@/lib/api/client';
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  hydrateAuthSessionFromCookie,
  setTokens,
} from '@/lib/auth-session';
import { makeQueryClient } from '@/lib/query/query-client';
import { restoreQueryCache, startPersistingQueryCache } from '@/lib/query/persist';

configureApiAuth({
  getAccessToken,
  getRefreshToken,
  setTokens,
  clear: clearAuthSession,
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stopPersisting: (() => void) | null = null;
    void (async () => {
      await hydrateAuthSessionFromCookie();
      // Children render only after this, so restoring here cannot cause a
      // server/client markup mismatch.
      restoreQueryCache(queryClient);
      if (!cancelled) {
        stopPersisting = startPersistingQueryCache(queryClient);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
      stopPersisting?.();
    };
  }, [queryClient]);

  if (!ready) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' ? (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      ) : null}
    </QueryClientProvider>
  );
}
