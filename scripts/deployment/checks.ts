import assert from 'node:assert/strict';

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export type SmokeTransport = (url: URL, method: string) => Promise<Response>;

export async function runDeploymentSmoke(origin: string, transport?: SmokeTransport): Promise<void> {
  const target = new URL(origin);
  assert.ok(!target.username && !target.password && target.pathname === '/' && !target.search && !target.hash,
    'Use a bare deployment origin without credentials, a path or query.');
  assert.ok(target.protocol === 'https:' ||
    (target.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(target.hostname)),
  'Use HTTPS for remote deployments. HTTP is only allowed for loopback checks.');

  async function request(path: string, method = 'GET'): Promise<Response> {
    if (transport) return transport(new URL(path, target), method);
    return fetch(new URL(path, target), {
      method,
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
      // No cookies, Clerk token or student input: protected probes cannot mutate data.
      headers: { accept: 'application/json' },
    });
  }

  async function apiBody(response: Response): Promise<Record<string, unknown>> {
    assert.ok(response.headers.get('content-type')?.includes('application/json'),
      'API did not return JSON; check routing and Vercel deployment protection.');
    assert.equal(response.headers.get('cache-control'), 'no-store', 'API responses must not be cached.');
    const body: unknown = await response.json();
    assert.ok(record(body), 'API response must be an object.');
    assert.equal(typeof body.requestId, 'string', 'Missing request ID.');
    assert.match(String(body.requestId), /^[0-9a-f-]{36}$/);
    assert.equal(response.headers.get('x-request-id'), body.requestId, 'Request ID header/body mismatch.');
    return body;
  }

  const health = await request('/api/health');
  assert.equal(health.status, 200, 'Health route did not return 200.');
  const body = await apiBody(health);
  assert.equal(body.status, 'ok', 'Health did not report liveness.');
  assert.equal(body.service, 'solvmate-api', 'Wrong service reached.');
  assert.deepEqual(Object.keys(body).sort(), ['requestId', 'service', 'status']);
  console.log('PASS exported health API, request ID and no-store headers');

  for (const [path, method] of [
    ['/api/auth/me', 'GET'],
    ['/api/onboarding', 'POST'],
    ['/api/students/__unauthenticated_smoke_probe__/activate', 'POST'],
  ]) {
    const response = await request(path, method);
    assert.ok([401, 503].includes(response.status), 'Protected API must reject anonymous requests safely.');
    const errorBody = await apiBody(response);
    assert.ok(record(errorBody.error), 'Missing safe API error.');
    assert.equal(errorBody.error.code, response.status === 401 ? 'unauthenticated' : 'not_configured');
    console.log(`PASS ${method} ${path}: anonymous access rejected (${response.status})`);
  }

  const unsupported = await request('/api/auth/me', 'POST');
  assert.equal(unsupported.status, 405, 'Expo must reject unsupported API methods.');
  console.log('PASS unsupported method returns 405');

  const page = await request('/');
  assert.equal(page.status, 200, 'Exported root page unavailable.');
  assert.ok(page.headers.get('content-type')?.includes('text/html'), 'Root must serve HTML.');
  const html = await page.text();
  const script = html.match(/<script[^>]+src="([^"]+)"/i)?.[1];
  assert.ok(script, 'Exported page must reference a client script.');
  const assetUrl = new URL(script, target);
  assert.equal(assetUrl.origin, target.origin, 'Smoke asset probe must stay on this deployment.');
  const asset = await request(assetUrl.pathname + assetUrl.search);
  assert.equal(asset.status, 200, 'Exported client script unavailable.');
  assert.ok(/javascript/.test(asset.headers.get('content-type') ?? ''),
    'Client script request reached HTML fallback instead of a static asset.');
  await asset.arrayBuffer();
  console.log('PASS exported HTML and static JavaScript asset');
}
