import assert from 'node:assert/strict';
import { ApiError } from '../../http';
import { decryptLabDelivery, encryptLabDelivery, normalizeLabDelivery } from '../delivery';

let checks = 0;

function test(name: string, run: () => void): void {
  run();
  checks += 1;
  console.log(`PASS ${name}`);
}

function hasStatus(status: number) {
  return (error: unknown) => error instanceof ApiError && error.status === status;
}

const key = Buffer.alloc(32, 11).toString('base64');
process.env.LAB_DELIVERY_KEY = key;
const context = { tenantId: 'tenant-a', resourceId: 'resource-a' };
const email = {
  kind: 'email_resource' as const,
  loginUrl: 'https://mail.example.test/login',
  email: 'lab@example.test',
  password: 'top-secret',
  instructions: 'Use the shared inbox.',
};

test('an email delivery round-trips through AES-GCM without storing the plaintext', () => {
  const ciphertext = encryptLabDelivery(email, context);
  assert.ok(ciphertext.startsWith('v1.'));
  assert.ok(!ciphertext.includes('top-secret'));
  assert.deepEqual(decryptLabDelivery(ciphertext, 'email_resource', context), email);
});

test('the ciphertext is bound to its tenant and resource', () => {
  const ciphertext = encryptLabDelivery(email, context);
  assert.throws(
    () => decryptLabDelivery(ciphertext, 'email_resource', { ...context, resourceId: 'resource-b' }),
    hasStatus(500)
  );
  assert.throws(
    () => decryptLabDelivery(ciphertext, 'email_resource', { ...context, tenantId: 'tenant-b' }),
    hasStatus(500)
  );
});

test('tampering and a missing key fail closed', () => {
  const ciphertext = encryptLabDelivery(email, context);
  const parts = ciphertext.split('.');
  parts[3] = parts[3].slice(0, -2) + (parts[3].endsWith('AA') ? 'BB' : 'AA');
  assert.throws(() => decryptLabDelivery(parts.join('.'), 'email_resource', context), hasStatus(500));

  delete process.env.LAB_DELIVERY_KEY;
  assert.throws(() => encryptLabDelivery(email, context), hasStatus(503));
  assert.throws(() => decryptLabDelivery(ciphertext, 'email_resource', context), hasStatus(503));
  process.env.LAB_DELIVERY_KEY = key;
});

test('validation rejects unsafe URLs, wrong kinds and malformed payloads', () => {
  assert.throws(
    () => normalizeLabDelivery('email_resource', { ...email, loginUrl: 'javascript:alert(1)' }),
    hasStatus(400)
  );
  assert.throws(
    () => normalizeLabDelivery('email_resource', { ...email, loginUrl: 'http://mail.example.test' }),
    hasStatus(400)
  );
  assert.throws(
    () => normalizeLabDelivery('lab_environment', email),
    hasStatus(400)
  );
  assert.throws(
    () => normalizeLabDelivery('email_resource', { ...email, email: 'not-an-email' }),
    hasStatus(400)
  );
});

test('browser deliveries keep only an https launch URL and optional code', () => {
  const browser = normalizeLabDelivery('lab_environment', {
    kind: 'lab_environment',
    launchUrl: 'https://lab.example.test/room',
    accessCode: ' room-code ',
    instructions: '',
  });
  assert.deepEqual(browser, {
    kind: 'lab_environment',
    launchUrl: 'https://lab.example.test/room',
    accessCode: 'room-code',
    instructions: null,
  });
});

console.log(`Lab delivery: ${checks} checks passed.`);
