/**
 * Active Study Session Tracker Engine.
 * Pure TypeScript — ZERO React Native UI imports.
 *
 * Measures REAL active engagement time vs idle/distracted time.
 * Features Context-Aware Idle Detection:
 * - interactive screens (quiz, slides, MCQ): idle after 30 seconds
 * - video_playing: NEVER triggers idle (passive study counts as active)
 * - video_paused: idle after 180 seconds (3 minutes) of inactivity
 * - reading (notes, explanations): idle after 60 seconds
 */

export type ScreenContext =
  | { type: 'interactive' }
  | { type: 'video_playing' }
  | { type: 'video_paused' }
  | { type: 'reading' };

export type InteractionEventType =
  | 'question_answered'
  | 'screen_changed'
  | 'note_viewed'
  | 'video_watched'
  | 'slide_advanced'
  | 'touch';

export interface ScreenVisit {
  screen: string;
  enteredAt: string;
  durationMs: number;
}

export interface StudySessionState {
  sessionId: string;
  startedAt: string;
  isActive: boolean;
  totalElapsedMs: number;
  activeElapsedMs: number;
  idleElapsedMs: number;
  lastInteractionAt: string;
  lastActiveTimestampMs: number;
  questionsAttempted: number;
  questionsCorrect: number;
  conceptsProgressed: number;
  stagesCompleted: string[];
  screensVisited: ScreenVisit[];
  currentScreen: string | null;
  currentScreenEnteredAtMs: number | null;
}

export interface FinalSessionSummary {
  sessionId: string;
  startedAt: string;
  endedAt: string;
  totalDurationSeconds: number;
  activeDurationSeconds: number;
  idleDurationSeconds: number;
  questionsAttempted: number;
  questionsCorrect: number;
  conceptsProgressed: number;
  stagesCompleted: string[];
  screensVisited: Array<{ screen: string; duration_seconds: number }>;
}

export const IDLE_THRESHOLDS_MS: Record<ScreenContext['type'], number | null> = {
  interactive: 30 * 1000,   // 30s
  video_playing: null,      // Never idle
  video_paused: 180 * 1000, // 180s (3m)
  reading: 60 * 1000,       // 60s
};

/**
 * Initializes a fresh study session.
 */
export function createSession(
  sessionId: string = `sess-${Date.now()}`,
  startedAtIso?: string
): StudySessionState {
  const now = startedAtIso || new Date().toISOString();
  const nowMs = new Date(now).getTime();

  return {
    sessionId,
    startedAt: now,
    isActive: true,
    totalElapsedMs: 0,
    activeElapsedMs: 0,
    idleElapsedMs: 0,
    lastInteractionAt: now,
    lastActiveTimestampMs: nowMs,
    questionsAttempted: 0,
    questionsCorrect: 0,
    conceptsProgressed: 0,
    stagesCompleted: [],
    screensVisited: [],
    currentScreen: null,
    currentScreenEnteredAtMs: null,
  };
}

/**
 * Records a user interaction, waking up the session from idle if necessary
 * and incrementing relevant action counters.
 */
export function recordInteraction(
  session: StudySessionState,
  eventType: InteractionEventType,
  extra?: {
    isCorrect?: boolean;
    conceptsCount?: number;
    stageId?: string;
    nowMs?: number;
  }
): StudySessionState {
  const currentMs = extra?.nowMs ?? Date.now();
  const currentIso = new Date(currentMs).toISOString();

  let next = { ...session };

  // If returning from an idle state, resume active status
  if (!next.isActive) {
    next.isActive = true;
  }

  next.lastInteractionAt = currentIso;
  next.lastActiveTimestampMs = currentMs;

  if (eventType === 'question_answered') {
    next.questionsAttempted += 1;
    if (extra?.isCorrect) {
      next.questionsCorrect += 1;
    }
  }

  if (extra?.conceptsCount) {
    next.conceptsProgressed += extra.conceptsCount;
  }

  if (extra?.stageId && !next.stagesCompleted.includes(extra.stageId)) {
    next.stagesCompleted = [...next.stagesCompleted, extra.stageId];
  }

  return next;
}

/**
 * Advances the session timer by deltaMs (typically 1000ms per tick).
 */
export function tickSession(
  session: StudySessionState,
  deltaMs: number = 1000
): StudySessionState {
  return {
    ...session,
    totalElapsedMs: session.totalElapsedMs + deltaMs,
    activeElapsedMs: session.isActive
      ? session.activeElapsedMs + deltaMs
      : session.activeElapsedMs,
    idleElapsedMs: !session.isActive
      ? session.idleElapsedMs + deltaMs
      : session.idleElapsedMs,
  };
}

/**
 * Checks whether the student has exceeded the idle threshold for the current screen context.
 */
export function checkIdleStatus(
  session: StudySessionState,
  context: ScreenContext,
  nowMs?: number
): { isIdle: boolean; idleSinceMs: number } {
  // If video is playing, student is actively absorbing material — never idle
  if (context.type === 'video_playing') {
    return { isIdle: false, idleSinceMs: 0 };
  }

  const thresholdMs = IDLE_THRESHOLDS_MS[context.type] ?? 30000;
  const currentMs = nowMs ?? Date.now();
  const lastInteractionMs = new Date(session.lastInteractionAt).getTime();
  const diffMs = currentMs - lastInteractionMs;

  if (diffMs >= thresholdMs) {
    return { isIdle: true, idleSinceMs: diffMs };
  }

  return { isIdle: false, idleSinceMs: 0 };
}

/**
 * Explicitly marks a session as paused/idle.
 */
export function markSessionIdle(session: StudySessionState): StudySessionState {
  return {
    ...session,
    isActive: false,
  };
}

/**
 * Resumes a session from idle when the student confirms "Yes, I'm here!".
 */
export function resumeSessionFromIdle(
  session: StudySessionState,
  nowMs?: number
): StudySessionState {
  const currentMs = nowMs ?? Date.now();
  const currentIso = new Date(currentMs).toISOString();

  return {
    ...session,
    isActive: true,
    lastInteractionAt: currentIso,
    lastActiveTimestampMs: currentMs,
  };
}

/**
 * Switches the active screen, recording the duration spent on the previous screen.
 */
export function switchScreen(
  session: StudySessionState,
  newScreen: string,
  nowMs?: number
): StudySessionState {
  const currentMs = nowMs ?? Date.now();
  const next = { ...session };

  if (next.currentScreen && next.currentScreenEnteredAtMs) {
    const duration = Math.max(0, currentMs - next.currentScreenEnteredAtMs);
    next.screensVisited = [
      ...next.screensVisited,
      {
        screen: next.currentScreen,
        enteredAt: new Date(next.currentScreenEnteredAtMs).toISOString(),
        durationMs: duration,
      },
    ];
  }

  next.currentScreen = newScreen;
  next.currentScreenEnteredAtMs = currentMs;

  return next;
}

/**
 * Closes out the session and calculates final durations ready for DB persistence.
 */
export function endSession(
  session: StudySessionState,
  endedAtIso?: string
): FinalSessionSummary {
  const endIso = endedAtIso || new Date().toISOString();
  const endMs = new Date(endIso).getTime();

  let visits = [...session.screensVisited];
  if (session.currentScreen && session.currentScreenEnteredAtMs) {
    const duration = Math.max(0, endMs - session.currentScreenEnteredAtMs);
    visits.push({
      screen: session.currentScreen,
      enteredAt: new Date(session.currentScreenEnteredAtMs).toISOString(),
      durationMs: duration,
    });
  }

  const activeDurationSeconds = Math.round(session.activeElapsedMs / 1000);
  const idleDurationSeconds = Math.round(session.idleElapsedMs / 1000);
  const totalDurationSeconds = Math.round(session.totalElapsedMs / 1000);

  const screensVisitedSummary = visits.map((v) => ({
    screen: v.screen,
    duration_seconds: Math.round(v.durationMs / 1000),
  }));

  return {
    sessionId: session.sessionId,
    startedAt: session.startedAt,
    endedAt: endIso,
    totalDurationSeconds,
    activeDurationSeconds,
    idleDurationSeconds,
    questionsAttempted: session.questionsAttempted,
    questionsCorrect: session.questionsCorrect,
    conceptsProgressed: session.conceptsProgressed,
    stagesCompleted: session.stagesCompleted,
    screensVisited: screensVisitedSummary,
  };
}
