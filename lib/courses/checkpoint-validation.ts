/** Strict validator for mid-lesson JSON resume checkpoints (client-safe, zero server imports). */

import { MAX_CHECKPOINT_JSON_BYTES, type SaveLessonCheckpointInput } from './contracts';

export type CheckpointValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string };

const MAX_CHECKPOINT_DEPTH = 6;
const MAX_SCHEMA_VERSION = 100;
const MAX_RESUME_LABEL_LENGTH = 80;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const HTML_TAG_PATTERN = /<[a-z!/][^>]*>/i;
const JAVASCRIPT_URI_PATTERN = /javascript\s*:/i;

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasUnsafeString(value: string): boolean {
  return HTML_TAG_PATTERN.test(value) || JAVASCRIPT_URI_PATTERN.test(value);
}

function validateValue(value: unknown, depth: number): string | null {
  if (depth > MAX_CHECKPOINT_DEPTH) {
    return `Checkpoint state nesting depth must be ${MAX_CHECKPOINT_DEPTH} or less.`;
  }
  if (value === null || typeof value === 'boolean') return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? null : 'Checkpoint state contains a non-finite number.';
  }
  if (typeof value === 'string') {
    return hasUnsafeString(value)
      ? 'Checkpoint state must not contain HTML tags or javascript: URIs.'
      : null;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const error = validateValue(item, depth + 1);
      if (error) return error;
    }
    return null;
  }
  if (isPlainObject(value)) {
    for (const key of Object.keys(value)) {
      if (FORBIDDEN_KEYS.has(key)) {
        return `Checkpoint state contains forbidden key "${key}".`;
      }
      if (hasUnsafeString(key)) {
        return 'Checkpoint state keys must not contain HTML tags or javascript: URIs.';
      }
      const error = validateValue(value[key], depth + 1);
      if (error) return error;
    }
    return null;
  }
  return 'Checkpoint state contains an unsupported value type.';
}

function utf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function validateSaveLessonCheckpointInput(
  raw: unknown
): CheckpointValidationResult<SaveLessonCheckpointInput> {
  if (!isPlainObject(raw)) return fail('Send a valid JSON object.');

  if (!isPlainObject(raw.state)) {
    return fail('Checkpoint state must be a plain JSON object.');
  }

  const shapeError = validateValue(raw.state, 1);
  if (shapeError) return fail(shapeError);

  let serialized: string;
  try {
    serialized = JSON.stringify(raw.state);
  } catch {
    return fail('Checkpoint state must be JSON-serializable.');
  }
  if (utf8ByteLength(serialized) > MAX_CHECKPOINT_JSON_BYTES) {
    return fail(`Checkpoint state must be ${MAX_CHECKPOINT_JSON_BYTES} bytes or smaller.`);
  }

  let schemaVersion = 1;
  if (raw.schemaVersion !== undefined) {
    if (
      typeof raw.schemaVersion !== 'number' ||
      !Number.isInteger(raw.schemaVersion) ||
      raw.schemaVersion < 1 ||
      raw.schemaVersion > MAX_SCHEMA_VERSION
    ) {
      return fail(`schemaVersion must be an integer between 1 and ${MAX_SCHEMA_VERSION}.`);
    }
    schemaVersion = raw.schemaVersion;
  }

  let progressPct: number | null = null;
  if (raw.progressPct !== undefined && raw.progressPct !== null) {
    if (
      typeof raw.progressPct !== 'number' ||
      !Number.isFinite(raw.progressPct) ||
      raw.progressPct < 0 ||
      raw.progressPct > 100
    ) {
      return fail('progressPct must be a number between 0 and 100.');
    }
    progressPct = Math.round(raw.progressPct);
  }

  let resumeLabel: string | null = null;
  if (raw.resumeLabel !== undefined && raw.resumeLabel !== null) {
    if (typeof raw.resumeLabel !== 'string') {
      return fail('resumeLabel must be text.');
    }
    const trimmed = raw.resumeLabel.trim();
    if (trimmed.length > MAX_RESUME_LABEL_LENGTH) {
      return fail(`resumeLabel must be ${MAX_RESUME_LABEL_LENGTH} characters or fewer.`);
    }
    if (trimmed && hasUnsafeString(trimmed)) {
      return fail('resumeLabel must not contain HTML tags or javascript: URIs.');
    }
    resumeLabel = trimmed || null;
  }

  return {
    ok: true,
    value: {
      state: raw.state,
      schemaVersion,
      progressPct,
      resumeLabel,
    },
  };
}
