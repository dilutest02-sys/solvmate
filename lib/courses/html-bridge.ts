/** Pure postMessage envelope validator for sandboxed HTML5 lesson games. */

import { validateSaveLessonCheckpointInput } from './checkpoint-validation';

export type HtmlBridgeMessage =
  | { type: 'solvmate:ready' }
  | { type: 'solvmate:resize'; height: number }
  | { type: 'solvmate:complete'; scorePct?: number }
  | {
      type: 'solvmate:checkpoint';
      state: Record<string, unknown>;
      progressPct?: number;
      resumeLabel?: string;
      schemaVersion?: number;
    };

export interface HtmlBridgeRestoreMessage {
  type: 'solvmate:restore_checkpoint';
  state: Record<string, unknown>;
  schemaVersion: number;
  savedAt: string;
}

export const MIN_BRIDGE_HEIGHT = 280;
export const MAX_BRIDGE_HEIGHT = 1200;

export function buildHtmlBridgeRestoreMessage(params: {
  state: Record<string, unknown>;
  schemaVersion: number;
  savedAt: string;
}): HtmlBridgeRestoreMessage {
  return {
    type: 'solvmate:restore_checkpoint',
    state: params.state,
    schemaVersion: params.schemaVersion,
    savedAt: params.savedAt,
  };
}

export function parseHtmlBridgeMessage(raw: unknown): HtmlBridgeMessage | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const type = record.type;

  if (type === 'solvmate:ready') {
    return { type: 'solvmate:ready' };
  }

  if (type === 'solvmate:resize') {
    if (typeof record.height !== 'number' || !Number.isFinite(record.height)) {
      return null;
    }
    const clamped = Math.min(
      MAX_BRIDGE_HEIGHT,
      Math.max(MIN_BRIDGE_HEIGHT, Math.round(record.height))
    );
    return { type: 'solvmate:resize', height: clamped };
  }

  if (type === 'solvmate:complete') {
    if (record.scorePct === undefined) {
      return { type: 'solvmate:complete' };
    }
    if (typeof record.scorePct !== 'number' || !Number.isFinite(record.scorePct)) {
      return null;
    }
    const clamped = Math.min(100, Math.max(0, Math.round(record.scorePct)));
    return { type: 'solvmate:complete', scorePct: clamped };
  }

  if (type === 'solvmate:checkpoint') {
    const parsed = validateSaveLessonCheckpointInput({
      state: record.state,
      ...(record.progressPct !== undefined ? { progressPct: record.progressPct } : {}),
      ...(record.resumeLabel !== undefined ? { resumeLabel: record.resumeLabel } : {}),
      ...(record.schemaVersion !== undefined ? { schemaVersion: record.schemaVersion } : {}),
    });
    if (!parsed.ok) return null;
    return {
      type: 'solvmate:checkpoint',
      state: parsed.value.state,
      ...(parsed.value.progressPct !== null ? { progressPct: parsed.value.progressPct } : {}),
      ...(parsed.value.resumeLabel !== null ? { resumeLabel: parsed.value.resumeLabel } : {}),
      ...(parsed.value.schemaVersion !== undefined
        ? { schemaVersion: parsed.value.schemaVersion }
        : {}),
    };
  }

  return null;
}
