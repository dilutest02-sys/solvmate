import assert from 'node:assert/strict';
import { resolveApiOrigin } from '../api-origin';

let checks = 0;
function test(name: string, run: () => void): void {
  run(); checks += 1; console.log(`PASS ${name}`);
}

test('web including SSR remains same-origin even with a native API origin configured', () => {
  assert.equal(resolveApiOrigin({ platform: 'web', development: false, configuredOrigin: 'https://native.test' }), '');
});
test('native production accepts and normalizes a bare HTTPS origin', () => {
  assert.equal(resolveApiOrigin({ platform: 'native', development: false, configuredOrigin: ' https://api.test/ ' }), 'https://api.test');
});
test('native development resolves the Expo host or an explicit dev origin', () => {
  assert.equal(resolveApiOrigin({ platform: 'native', development: true, devServerHost: '192.168.1.5:8081/index' }), 'http://192.168.1.5:8081');
  assert.equal(resolveApiOrigin({ platform: 'native', development: true, configuredOrigin: 'http://localhost:8082' }), 'http://localhost:8082');
});
test('native production never falls back to a development host or a relative URL', () => {
  assert.throws(() => resolveApiOrigin({ platform: 'native', development: false, devServerHost: 'localhost:8081' }));
});
test('paths, credentials, query strings, fragments and insecure production origins are rejected', () => {
  for (const configuredOrigin of [
    'http://api.test', 'ftp://api.test', '/api', 'not-a-url',
    'https://user:password@api.test', 'https://api.test/api',
    'https://api.test?token=secret', 'https://api.test#fragment', 'https://api.test?',
  ]) {
    assert.throws(() => resolveApiOrigin({ platform: 'native', development: false, configuredOrigin }));
  }
});
console.log(`\n${checks} API origin checks passed.`);
