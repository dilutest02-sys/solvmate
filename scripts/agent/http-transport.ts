import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);

const DEFAULT_VERCEL_PACKAGE = 'vercel@65.16.0';
const MAX_CURL_BUFFER_BYTES = 2 * 1024 * 1024;
const CURL_TIMEOUT_MS = 60_000;

export type AgentHttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT';

export interface AgentTransportOptions {
  origin: string;
  apiKey: string;
  viaVercel?: boolean;
  bypassSecret?: string;
}

export interface AgentJsonRequest {
  method: AgentHttpMethod;
  path: string;
  body?: unknown;
}

export interface AgentJsonResponse<T> {
  status: number;
  ok: boolean;
  data: T | null;
  rawText: string;
}

export interface VercelCurlInvocationParams {
  origin: string;
  path: string;
  method: AgentHttpMethod;
  requestHeaderFile: string;
  responseHeaderFile: string;
  responseBodyFile: string;
  bodyFile?: string;
  npmExecPath?: string;
  nodeExecPath?: string;
  vercelPackage?: string;
}

export interface VercelCurlInvocation {
  command: string;
  args: string[];
}

export class AgentHttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'AgentHttpError';
  }
}

/** Redacts any known secret values from error text or CLI diagnostics. */
export function redactSecrets(text: string, secrets: readonly string[]): string {
  let output = text;
  for (const secret of secrets) {
    const trimmed = secret.trim();
    if (!trimmed) continue;
    output = output.split(trimmed).join('[REDACTED]');
  }
  return output;
}

/** Validates HTTPS origin and normalizes same-origin relative path to start with `/`. */
export function splitOriginAndPath(rawOrigin: string, rawPath: string): {
  origin: string;
  path: string;
  fullUrl: string;
} {
  const parsedOrigin = new URL(rawOrigin);
  if (parsedOrigin.protocol !== 'https:' || !parsedOrigin.hostname) {
    throw new Error('Agent transport origin must be a valid HTTPS URL.');
  }
  const normalizedOrigin = parsedOrigin.origin;
  const trimmedPath = rawPath.trim();
  const isAbsoluteOrSchemeRelative =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmedPath) || trimmedPath.startsWith('//');
  const candidate = isAbsoluteOrSchemeRelative
    ? trimmedPath
    : trimmedPath.startsWith('/')
      ? trimmedPath
      : `/${trimmedPath}`;
  const fullUrl = new URL(candidate, normalizedOrigin);
  if (fullUrl.origin !== normalizedOrigin) {
    throw new Error('Agent request path must stay on the configured origin.');
  }
  return {
    origin: normalizedOrigin,
    path: `${fullUrl.pathname}${fullUrl.search}`,
    fullUrl: fullUrl.toString(),
  };
}

/**
 * Pure helper constructing the `vercel curl` argv matching `scripts/deployment/vercel-request.ts`.
 * Verified against `vercel@65.16.0`:
 * - Uses `--header @<file>` (mode `0o600` temp file) so Bearer tokens never enter OS argv.
 * - Uses `--data-binary @<file>` so large HTML5 lessons never hit Windows argv limits.
 * - Uses `--dump-header <file>` + `--output <file>` (avoids `--config` which Vercel CLI rejects
 *   and `--write-out` which `vercel curl` does not reliably forward to stdout).
 */
export function buildVercelCurlInvocation(
  params: VercelCurlInvocationParams
): VercelCurlInvocation {
  const target = splitOriginAndPath(params.origin, params.path);
  const npmCli = params.npmExecPath ?? process.env.npm_execpath;
  const vercelPackage = params.vercelPackage ?? DEFAULT_VERCEL_PACKAGE;

  const curlArgs: string[] = [
    '--silent',
    '--show-error',
    '--max-time',
    '45',
    '--request',
    params.method,
    '--header',
    `@${params.requestHeaderFile}`,
  ];

  if (params.bodyFile) {
    curlArgs.push('--data-binary', `@${params.bodyFile}`);
  }

  curlArgs.push('--dump-header', params.responseHeaderFile, '--output', params.responseBodyFile);

  const vercelArgs = [
    'vercel',
    'curl',
    target.path,
    '--deployment',
    target.origin,
    '--yes',
    '--',
    ...curlArgs,
  ];

  if (npmCli) {
    return {
      command: params.nodeExecPath ?? process.execPath,
      args: [npmCli, 'exec', '--offline', '--yes', `--package=${vercelPackage}`, '--', ...vercelArgs],
    };
  }

  return {
    command: 'npx',
    args: ['--yes', `--package=${vercelPackage}`, '--', ...vercelArgs],
  };
}

/** Parses the final HTTP status code from a curl `--dump-header` file. */
export function parseHttpStatusFromHeaders(headerText: string): number {
  const blocks = headerText
    .trim()
    .split(/\r?\n\r?\n/)
    .filter((block) => /^HTTP\//.test(block));
  const lastBlock = blocks.at(-1);
  if (!lastBlock) {
    throw new Error('vercel curl response is missing HTTP status headers.');
  }
  const statusLine = lastBlock.split(/\r?\n/, 1)[0] ?? '';
  const match = statusLine.match(/^HTTP\/\S+\s+(\d{3})/);
  const status = match ? Number(match[1]) : NaN;
  if (!Number.isInteger(status) || status < 100 || status > 599) {
    throw new Error(`Invalid HTTP status line from vercel curl: "${statusLine}".`);
  }
  return status;
}

function extractSafeErrorMessage(
  status: number,
  parsed: unknown,
  rawText: string,
  secrets: readonly string[]
): string {
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;
    const errObj =
      obj.error && typeof obj.error === 'object' && !Array.isArray(obj.error)
        ? (obj.error as Record<string, unknown>)
        : null;
    if (typeof errObj?.message === 'string' && errObj.message.trim()) {
      return redactSecrets(errObj.message.trim(), secrets);
    }
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return redactSecrets(obj.message.trim(), secrets);
    }
  }
  const snippet = rawText.trim().slice(0, 160);
  if (snippet && !snippet.startsWith('<')) {
    return redactSecrets(snippet, secrets);
  }
  return `HTTP ${status}`;
}

function tryParseJson<T>(rawText: string): T | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

export async function requestAgentJsonResponse<T>(
  options: AgentTransportOptions,
  req: AgentJsonRequest
): Promise<AgentJsonResponse<T>> {
  const secrets = [options.apiKey, options.bypassSecret ?? ''].filter(Boolean);
  const target = splitOriginAndPath(options.origin, req.path);

  if (options.viaVercel) {
    const prefix = path.join(os.tmpdir(), `solvmate-agent-${randomUUID()}`);
    const requestHeaderFile = `${prefix}.reqhdr`;
    const responseHeaderFile = `${prefix}.reshdr`;
    const responseBodyFile = `${prefix}.resbody`;
    const bodyFile = req.body !== undefined ? `${prefix}.json` : undefined;
    try {
      const headerLines = [
        'Accept: application/json',
        `Authorization: Bearer ${options.apiKey.replaceAll('\r', '').replaceAll('\n', '')}`,
      ];
      if (bodyFile) {
        headerLines.push('Content-Type: application/json');
      }
      await writeFile(requestHeaderFile, `${headerLines.join('\n')}\n`, { mode: 0o600 });
      if (bodyFile) {
        await writeFile(bodyFile, JSON.stringify(req.body), { mode: 0o600 });
      }

      const invocation = buildVercelCurlInvocation({
        origin: target.origin,
        path: target.path,
        method: req.method,
        requestHeaderFile,
        responseHeaderFile,
        responseBodyFile,
        bodyFile,
      });

      await execute(invocation.command, invocation.args, {
        timeout: CURL_TIMEOUT_MS,
        maxBuffer: MAX_CURL_BUFFER_BYTES,
        windowsHide: true,
      });

      const headerText = await readFile(responseHeaderFile, 'utf8');
      const status = parseHttpStatusFromHeaders(headerText);
      const bodyText = await readFile(responseBodyFile, 'utf8');
      const data = tryParseJson<T>(bodyText);
      return {
        status,
        ok: status >= 200 && status < 300,
        data,
        rawText: bodyText,
      };
    } catch (caught) {
      const detail = caught instanceof Error ? caught.message : String(caught);
      throw new Error(
        `Protected Vercel request failed: ${redactSecrets(detail, secrets)}`
      );
    } finally {
      const cleanup = [
        unlink(requestHeaderFile),
        unlink(responseHeaderFile),
        unlink(responseBodyFile),
      ];
      if (bodyFile) cleanup.push(unlink(bodyFile));
      await Promise.allSettled(cleanup);
    }
  }

  const bypassSecret = options.bypassSecret?.trim() ?? '';
  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `Bearer ${options.apiKey}`,
    ...(bypassSecret ? { 'x-vercel-protection-bypass': bypassSecret } : {}),
    ...(req.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
  };

  let response: Response;
  try {
    response = await fetch(target.fullUrl, {
      method: req.method,
      headers,
      ...(req.body !== undefined ? { body: JSON.stringify(req.body) } : {}),
    });
  } catch (caught) {
    const detail = caught instanceof Error ? caught.message : String(caught);
    throw new Error(`Agent request failed: ${redactSecrets(detail, secrets)}`);
  }

  const rawText = await response.text();
  const data = tryParseJson<T>(rawText);
  return {
    status: response.status,
    ok: response.ok,
    data,
    rawText,
  };
}

export async function requestAgentJson<T>(
  options: AgentTransportOptions,
  req: AgentJsonRequest
): Promise<T> {
  const secrets = [options.apiKey, options.bypassSecret ?? ''].filter(Boolean);
  const response = await requestAgentJsonResponse<T>(options, req);
  if (!response.ok) {
    const message = extractSafeErrorMessage(response.status, response.data, response.rawText, secrets);
    throw new AgentHttpError(response.status, `Request failed (${response.status}): ${message}`);
  }
  return response.data as T;
}
