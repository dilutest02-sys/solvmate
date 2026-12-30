/** Pure postMessage envelope validator for sandboxed HTML5 lesson games. */

export type HtmlBridgeMessage =
  | { type: 'solvmate:ready' }
  | { type: 'solvmate:resize'; height: number }
  | { type: 'solvmate:complete'; scorePct?: number };

export const MIN_BRIDGE_HEIGHT = 280;
export const MAX_BRIDGE_HEIGHT = 1200;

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

  return null;
}
