import assert from 'node:assert/strict';
import {
  buildHtmlBridgeRestoreMessage,
  MAX_BRIDGE_HEIGHT,
  MIN_BRIDGE_HEIGHT,
  parseHtmlBridgeMessage,
} from '../html-bridge';
import { MAX_CHECKPOINT_JSON_BYTES } from '../contracts';

let checks = 0;
function check(label: string, fn: () => void): void {
  fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

check('rejects null, primitives, arrays, and unknown message types', () => {
  assert.equal(parseHtmlBridgeMessage(null), null);
  assert.equal(parseHtmlBridgeMessage('solvmate:ready'), null);
  assert.equal(parseHtmlBridgeMessage(42), null);
  assert.equal(parseHtmlBridgeMessage([]), null);
  assert.equal(parseHtmlBridgeMessage({ type: 'other:event' }), null);
  assert.equal(parseHtmlBridgeMessage({}), null);
});

check('accepts solvmate:ready', () => {
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:ready' }), {
    type: 'solvmate:ready',
  });
});

check('validates and clamps solvmate:resize height to 280..1200', () => {
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:resize', height: 520.4 }), {
    type: 'solvmate:resize',
    height: 520,
  });
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:resize', height: 100 }), {
    type: 'solvmate:resize',
    height: MIN_BRIDGE_HEIGHT,
  });
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:resize', height: 5000 }), {
    type: 'solvmate:resize',
    height: MAX_BRIDGE_HEIGHT,
  });
  assert.equal(parseHtmlBridgeMessage({ type: 'solvmate:resize', height: Number.NaN }), null);
  assert.equal(parseHtmlBridgeMessage({ type: 'solvmate:resize', height: '400' }), null);
});

check('validates and clamps optional scorePct on solvmate:complete', () => {
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:complete' }), {
    type: 'solvmate:complete',
  });
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:complete', scorePct: 87.6 }), {
    type: 'solvmate:complete',
    scorePct: 88,
  });
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:complete', scorePct: 140 }), {
    type: 'solvmate:complete',
    scorePct: 100,
  });
  assert.deepEqual(parseHtmlBridgeMessage({ type: 'solvmate:complete', scorePct: -12 }), {
    type: 'solvmate:complete',
    scorePct: 0,
  });
  assert.equal(parseHtmlBridgeMessage({ type: 'solvmate:complete', scorePct: '100' }), null);
  assert.equal(parseHtmlBridgeMessage({ type: 'solvmate:complete', scorePct: Number.POSITIVE_INFINITY }), null);
});

check('validates solvmate:checkpoint and builds solvmate:restore_checkpoint', () => {
  assert.deepEqual(
    parseHtmlBridgeMessage({
      type: 'solvmate:checkpoint',
      state: { stage: 2, score: 1 },
      progressPct: 66.4,
      resumeLabel: 'Stage 2 of 3',
      schemaVersion: 1,
    }),
    {
      type: 'solvmate:checkpoint',
      state: { stage: 2, score: 1 },
      progressPct: 66,
      resumeLabel: 'Stage 2 of 3',
      schemaVersion: 1,
    }
  );
  assert.equal(
    parseHtmlBridgeMessage({
      type: 'solvmate:checkpoint',
      state: { xss: '<script>alert(1)</script>' },
    }),
    null
  );
  assert.equal(
    parseHtmlBridgeMessage({
      type: 'solvmate:checkpoint',
      state: { blob: 'x'.repeat(MAX_CHECKPOINT_JSON_BYTES) },
    }),
    null
  );
  assert.deepEqual(
    buildHtmlBridgeRestoreMessage({
      state: { stage: 2 },
      schemaVersion: 1,
      savedAt: '2026-12-30T19:00:00.000Z',
    }),
    {
      type: 'solvmate:restore_checkpoint',
      state: { stage: 2 },
      schemaVersion: 1,
      savedAt: '2026-12-30T19:00:00.000Z',
    }
  );
});

console.log(`HTML bridge parser: ${checks} checks passed.`);
