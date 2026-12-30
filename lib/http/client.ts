import { resolveApiUrl } from '@/lib/clerk-config';
import type { IdentityErrorBody } from '@/lib/identity/contracts';
import { IdentityApiError } from '@/lib/identity/errors';

export { IdentityApiError };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseError(payload: unknown): {
  code: IdentityErrorBody['error']['code'];
  message: string;
  requestId: string | null;
} {
  if (isRecord(payload) && isRecord(payload.error)) {
    const code = payload.error.code;
    const message = payload.error.message;
    return {
      code:
        typeof code === 'string'
          ? (code as IdentityErrorBody['error']['code'])
          : 'internal_error',
      message: typeof message === 'string' ? message : 'Something went wrong. Try again.',
      requestId: typeof payload.requestId === 'string' ? payload.requestId : null,
    };
  }
  return {
    code: 'internal_error',
    message: 'Something went wrong. Try again.',
    requestId: null,
  };
}

export async function requestAuthenticatedJson<T>(
  path: string,
  token: string,
  init: { method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; signal?: AbortSignal }
): Promise<T> {
  const headers: Record<string, string> = {
    authorization: `Bearer ${token}`,
  };
  if (init.body !== undefined) {
    headers['content-type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(path), {
      method: init.method,
      headers,
      signal: init.signal,
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    });
  } catch {
    throw new IdentityApiError(
      0,
      'internal_error',
      'Could not reach Solvmate. Check your connection and try again.',
      null
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = parseError(payload);
    throw new IdentityApiError(response.status, error.code, error.message, error.requestId);
  }

  return payload as T;
}
