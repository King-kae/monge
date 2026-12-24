import { useAuthStore } from '@/stores/auth.store';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Options = Omit<RequestInit, 'body'> & {
  body?: unknown;
  /** Attach the logged-in user's token (default true). */
  auth?: boolean;
  query?: Record<string, string | number | undefined>;
};

export async function request<T>(
  path: string,
  { body, auth = true, query, headers, ...rest }: Options = {},
): Promise<T> {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== '') params.set(k, String(v));
  });
  const qs = params.toString();

  const token = auth ? useAuthStore.getState().token : null;
  const res = await fetch(`${BASE_URL}${path}${qs ? `?${qs}` : ''}`, {
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // expired or invalid token: drop the session
    if (res.status === 401 && token) useAuthStore.getState().logout();
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : (data?.message ?? 'Something went wrong');
    throw new ApiError(res.status, message);
  }
  return data as T;
}

export const http = {
  get: <T>(path: string, o?: Options) => request<T>(path, { ...o, method: 'GET' }),
  post: <T>(path: string, body?: unknown, o?: Options) =>
    request<T>(path, { ...o, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, o?: Options) =>
    request<T>(path, { ...o, method: 'PATCH', body }),
  delete: <T>(path: string, o?: Options) => request<T>(path, { ...o, method: 'DELETE' }),
};