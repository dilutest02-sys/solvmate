import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import type { LabDelivery, LabResourceKindName } from '@/lib/lab-studio/contracts';
import { ApiError } from '../http';

const VERSION = 'v1';
const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;

function deliveryKey(): Buffer {
  const raw = process.env.LAB_DELIVERY_KEY?.trim();
  if (!raw) {
    throw new ApiError(503, 'delivery_not_configured', 'Lab delivery is not configured.');
  }
  const value = raw.startsWith('base64:') ? raw.slice('base64:'.length) : raw;
  const key = Buffer.from(value, 'base64');
  if (key.length !== KEY_BYTES) {
    throw new ApiError(503, 'delivery_not_configured', 'Lab delivery is not configured.');
  }
  return key;
}

function associatedData(tenantId: string, resourceId: string): Buffer {
  return Buffer.from(`lab-delivery:${VERSION}:${tenantId}:${resourceId}`, 'utf8');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, field: string, max: number, required = true): string {
  if (typeof value !== 'string') {
    if (!required && value === undefined) return '';
    throw new ApiError(400, 'validation_failed', `Enter ${field}.`);
  }
  const trimmed = value.trim();
  if (required && !trimmed) throw new ApiError(400, 'validation_failed', `Enter ${field}.`);
  if (trimmed.length > max) {
    throw new ApiError(400, 'validation_failed', `Keep ${field} under ${max} characters.`);
  }
  return trimmed;
}

function optionalText(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = text(value, field, max, false);
  return trimmed ? trimmed : null;
}

function httpsUrl(value: unknown, field: string): string {
  const raw = text(value, field, 2048);
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new ApiError(400, 'validation_failed', `Enter a valid ${field}.`);
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    throw new ApiError(400, 'validation_failed', `Use an https:// ${field} without credentials.`);
  }
  return parsed.toString();
}

function emailAddress(value: unknown): string {
  const email = text(value, 'mailbox address', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'validation_failed', 'Enter a valid mailbox address.');
  }
  return email;
}

function password(value: unknown): string {
  if (typeof value !== 'string' || !value || value.length > 512) {
    throw new ApiError(400, 'validation_failed', 'Enter the mailbox password (up to 512 characters).');
  }
  return value;
}

/**
 * Validate an Owner-supplied bundle against the resource kind. This is the
 * only place that turns a request body into a delivery payload; stored bundles
 * are normalized again after decryption so a corrupted row cannot leak through.
 */
export function normalizeLabDelivery(kind: LabResourceKindName, raw: unknown): LabDelivery {
  if (!isRecord(raw)) throw new ApiError(400, 'validation_failed', 'Enter the resource delivery details.');
  if (raw.kind !== kind) throw new ApiError(400, 'validation_failed', 'The delivery does not match the resource kind.');

  if (kind === 'email_resource') {
    return {
      kind,
      loginUrl: httpsUrl(raw.loginUrl, 'webmail URL'),
      email: emailAddress(raw.email),
      password: password(raw.password),
      instructions: optionalText(raw.instructions, 'instructions', 1000),
    };
  }
  return {
    kind,
    launchUrl: httpsUrl(raw.launchUrl, 'launch URL'),
    accessCode: optionalText(raw.accessCode, 'access code', 256),
    instructions: optionalText(raw.instructions, 'instructions', 1000),
  };
}

export function encryptLabDelivery(
  delivery: LabDelivery,
  context: { tenantId: string; resourceId: string }
): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, deliveryKey(), iv);
  cipher.setAAD(associatedData(context.tenantId, context.resourceId));
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(delivery), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString('base64url'), tag.toString('base64url'), ciphertext.toString('base64url')].join('.');
}

export function decryptLabDelivery(
  ciphertext: string,
  kind: LabResourceKindName,
  context: { tenantId: string; resourceId: string }
): LabDelivery {
  const parts = ciphertext.split('.');
  if (parts.length !== 4 || parts[0] !== VERSION) {
    throw new ApiError(500, 'delivery_unavailable', 'This resource delivery is unavailable.');
  }
  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES) {
    throw new ApiError(500, 'delivery_unavailable', 'This resource delivery is unavailable.');
  }

  let plaintext: string;
  try {
    const decipher = createDecipheriv(ALGORITHM, deliveryKey(), iv);
    decipher.setAAD(associatedData(context.tenantId, context.resourceId));
    decipher.setAuthTag(tag);
    plaintext = Buffer.concat([decipher.update(Buffer.from(parts[3], 'base64url')), decipher.final()]).toString('utf8');
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, 'delivery_unavailable', 'This resource delivery is unavailable.');
  }

  let payload: unknown;
  try {
    payload = JSON.parse(plaintext);
  } catch {
    throw new ApiError(500, 'delivery_unavailable', 'This resource delivery is unavailable.');
  }
  return normalizeLabDelivery(kind, payload);
}
