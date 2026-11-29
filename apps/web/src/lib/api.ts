export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields?: Array<{ path: string; message: string }>;

  constructor(
    code: string,
    status: number,
    message: string,
    fields?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

async function rawFetch<T>(path: string, init: RequestInit = {}, retryRefresh = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && retryRefresh && !path.startsWith('/auth/')) {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (refreshRes.ok) {
      return rawFetch<T>(path, init, false);
    }
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err = data?.error;
    throw new ApiClientError(
      err?.code ?? 'INTERNAL',
      res.status,
      err?.message ?? 'Request failed',
      err?.fields
    );
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => rawFetch<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    rawFetch<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown) =>
    rawFetch<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    rawFetch<T>(path, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(path: string) => rawFetch<T>(path, { method: 'DELETE' }),
};
