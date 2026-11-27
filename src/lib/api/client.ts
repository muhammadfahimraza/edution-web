const DIRECT_API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ??
  'http://localhost:3005/api/v1';

/** Authenticated browser calls go through the same-origin proxy (httpOnly cookies). */
const PROXY_BASE = '/api/backend';

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  /** Extra request headers (e.g. Idempotency-Key) */
  headers?: Record<string, string>;
  /** Skip attaching the stored access token / use direct backend URL */
  skipAuth?: boolean;
  /** Internal: avoid infinite refresh loops */
  _retry?: boolean;
};

type TokenStore = {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clear: () => void | Promise<void>;
};

let tokenStore: TokenStore | null = null;

export function configureApiAuth(store: TokenStore) {
  tokenStore = store;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  if (options.body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const useProxy = !options.skipAuth;
  const base = useProxy ? PROXY_BASE : DIRECT_API_BASE;

  // Direct (skipAuth) calls may still pass an explicit token (rare).
  if (!useProxy) {
    const token = options.token ?? null;
    if (token && token !== 'cookie') {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${base}${path}`, {
    method: options.method ?? (options.body ? 'POST' : 'GET'),
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
    credentials: useProxy ? 'same-origin' : 'omit',
  });

  if (response.status === 401 && useProxy && !options._retry && tokenStore) {
    // Proxy already attempts refresh; a second 401 means session is dead.
    await tokenStore.clear();
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = data?.error ?? {};
    throw new ApiError(
      response.status,
      err.message ?? 'Request failed',
      err.code,
      err.details,
    );
  }

  return data as T;
}
