import { randomUUID } from 'node:crypto';
import type { ApiErrorBody } from '@/lib/http/contracts';

export const MAX_JSON_BODY_BYTES = 16 * 1024;

/** Only use fixed, client-safe messages; never pass provider errors or user input. */
export class ApiError<Code extends string = string> extends Error {
  constructor(
    readonly status: number,
    readonly code: Code,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiRouteContext {
  requestId: string;
  params: Record<string, string>;
}

type ApiRouteHandler = (request: Request, context: ApiRouteContext) => Promise<Response>;

export function jsonResponse<T>(body: T, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function safePath(request: Request): string {
  try {
    return new URL(request.url).pathname;
  } catch {
    return 'unknown';
  }
}

function logServerError(
  request: Request,
  requestId: string,
  status: number,
  code: string,
  error: unknown
): void {
  const errorName = error instanceof Error ? error.name : 'unknown';
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'api.unhandled_error',
      requestId,
      method: request.method,
      path: safePath(request),
      status,
      code,
      errorName,
    })
  );
}

export function withApiRoute(handler: ApiRouteHandler) {
  return async (request: Request, params: Record<string, string> = {}): Promise<Response> => {
    const requestId = randomUUID();
    let response: Response;
    try {
      response = await handler(request, { requestId, params });
    } catch (error) {
      let failure: ApiError;
      if (error instanceof ApiError) {
        failure = error;
        if (failure.status >= 500) {
          logServerError(request, requestId, failure.status, failure.code, error);
        }
      } else {
        logServerError(request, requestId, 500, 'internal_error', error);
        failure = new ApiError(500, 'internal_error', 'Something went wrong. Try again.');
      }
      const body: ApiErrorBody = {
        requestId,
        error: { code: failure.code, message: failure.message },
      };
      response = jsonResponse(body, failure.status);
    }
    const headers = new Headers(response.headers);
    headers.set('x-request-id', requestId);
    headers.set('cache-control', 'no-store');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}

function invalidJson(): ApiError {
  return new ApiError(400, 'validation_failed', 'Send a valid JSON object.');
}

/** Limit actual streamed bytes; Content-Length alone is not a trustworthy bound. */
export async function readJsonObject(
  request: Request,
  maxBytes: number = MAX_JSON_BODY_BYTES
): Promise<Record<string, unknown>> {
  const mediaType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') {
    throw new ApiError(415, 'unsupported_media_type', 'Send an application/json body.');
  }
  const declaredLength = request.headers.get('content-length');
  if (declaredLength !== null) {
    if (!/^\d+$/.test(declaredLength)) throw invalidJson();
    if (Number(declaredLength) > maxBytes) {
      throw new ApiError(413, 'request_too_large', 'The request body is too large.');
    }
  }
  if (!request.body) throw invalidJson();

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => undefined);
        throw new ApiError(413, 'request_too_large', 'The request body is too large.');
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    text += decoder.decode();
    const payload: unknown = JSON.parse(text);
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
      throw invalidJson();
    }
    return payload as Record<string, unknown>;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw invalidJson();
  } finally {
    reader.releaseLock();
  }
}
