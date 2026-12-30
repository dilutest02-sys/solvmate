import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { validateSaveLessonCheckpointInput } from '../checkpoint-validation';
import { MAX_CHECKPOINT_JSON_BYTES, MAX_HTML_CONTENT_BYTES } from '../contracts';

let checks = 0;
function check(label: string, fn: () => void): void {
  fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

check('accepts valid plain JSON checkpoint state with optional metadata', () => {
  const parsed = validateSaveLessonCheckpointInput({
    state: { step: 2, score: 1, answers: ['a', 'b'], done: false },
    progressPct: 66.6,
    resumeLabel: '  Step 2 of 3  ',
    schemaVersion: 2,
  });
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.progressPct, 67);
    assert.equal(parsed.value.resumeLabel, 'Step 2 of 3');
    assert.equal(parsed.value.schemaVersion, 2);
  }
});

check('rejects non-object, array, null, and oversized >16KB state', () => {
  assert.equal(validateSaveLessonCheckpointInput({ state: null }).ok, false);
  assert.equal(validateSaveLessonCheckpointInput({ state: ['a', 'b'] }).ok, false);
  assert.equal(validateSaveLessonCheckpointInput({ state: 'string' }).ok, false);

  const oversized = { payload: 'x'.repeat(MAX_CHECKPOINT_JSON_BYTES) };
  assert.equal(validateSaveLessonCheckpointInput({ state: oversized }).ok, false);
});

check('rejects nesting depth > 6 and prototype-pollution keys', () => {
  const tooDeep = { a: { b: { c: { d: { e: { f: { g: 1 } } } } } } };
  assert.equal(validateSaveLessonCheckpointInput({ state: tooDeep }).ok, false);

  const protoPayload = JSON.parse('{"__proto__":{"polluted":true}}') as unknown;
  assert.equal(validateSaveLessonCheckpointInput({ state: protoPayload }).ok, false);
  assert.equal(validateSaveLessonCheckpointInput({ state: { constructor: {} } }).ok, false);
  assert.equal(validateSaveLessonCheckpointInput({ state: { prototype: {} } }).ok, false);
});

check('rejects HTML tags and javascript: URIs inside nested strings and resumeLabel', () => {
  assert.equal(
    validateSaveLessonCheckpointInput({ state: { note: '<script>alert(1)</script>' } }).ok,
    false
  );
  assert.equal(
    validateSaveLessonCheckpointInput({ state: { nested: ['ok', '<div>hi</div>'] } }).ok,
    false
  );
  assert.equal(
    validateSaveLessonCheckpointInput({ state: { link: 'javascript:alert(1)' } }).ok,
    false
  );
  assert.equal(
    validateSaveLessonCheckpointInput({ state: { ok: true }, resumeLabel: '<b>Step 1</b>' }).ok,
    false
  );
});

check('enforces progressPct, resumeLabel, and schemaVersion bounds', () => {
  assert.equal(validateSaveLessonCheckpointInput({ state: {}, progressPct: 101 }).ok, false);
  assert.equal(validateSaveLessonCheckpointInput({ state: {}, progressPct: -1 }).ok, false);
  assert.equal(
    validateSaveLessonCheckpointInput({ state: {}, resumeLabel: 'a'.repeat(81) }).ok,
    false
  );
  assert.equal(validateSaveLessonCheckpointInput({ state: {}, schemaVersion: 0 }).ok, false);
  assert.equal(validateSaveLessonCheckpointInput({ state: {}, schemaVersion: 101 }).ok, false);
});

check('Brain Mastery HTML5 lessons stay self-contained and support checkpoint save/restore', () => {
  const dir = resolve(process.cwd(), 'content/brain-mastery');
  const htmlFiles = readdirSync(dir).filter((name) => name.endsWith('.html')).sort();
  assert.equal(htmlFiles.length, 4);
  for (const name of htmlFiles) {
    const content = readFileSync(resolve(dir, name), 'utf8');
    assert.ok(
      Buffer.byteLength(content, 'utf8') <= MAX_HTML_CONTENT_BYTES,
      `${name} exceeds 512 KB`
    );
    assert.ok(!/https?:\/\//i.test(content), `${name} must not contain external http/https URLs`);
    assert.ok(content.includes('solvmate:checkpoint'), `${name} missing solvmate:checkpoint`);
    assert.ok(
      content.includes('solvmate:restore_checkpoint'),
      `${name} missing solvmate:restore_checkpoint`
    );
  }
});

console.log(`Checkpoint validation: ${checks} checks passed.`);
