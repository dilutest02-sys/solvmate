/**
 * Unit tests for Active Study Session Tracker Engine.
 * Pure TypeScript — ZERO React Native UI imports.
 */

import {
  checkIdleStatus,
  createSession,
  endSession,
  markSessionIdle,
  recordInteraction,
  resumeSessionFromIdle,
  switchScreen,
  tickSession,
} from '../session-tracker';

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function describe(suiteName: string, fn: () => void): void {
  console.log(`\n--- ${suiteName} ---`);
  fn();
}

function it(testName: string, fn: () => void): void {
  testsRun++;
  try {
    fn();
    testsPassed++;
    console.log(`  ✓ ${testName}`);
  } catch (error) {
    testsFailed++;
    console.error(`  ✗ ${testName}`);
    console.error(`    `, error instanceof Error ? error.message : error);
  }
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

describe('Active Study Session Tracker (lib/tracking/session-tracker.ts)', () => {
  it('createSession initializes correctly with active status and 0 durations', () => {
    const s = createSession('test-1', '2026-10-20T10:00:00.000Z');
    assert(s.sessionId === 'test-1', 'Correct session ID');
    assert(s.isActive === true, 'Session starts active');
    assert(s.totalElapsedMs === 0, 'Total elapsed starts at 0');
    assert(s.activeElapsedMs === 0, 'Active elapsed starts at 0');
    assert(s.idleElapsedMs === 0, 'Idle elapsed starts at 0');
    assert(s.questionsAttempted === 0, 'Questions start at 0');
    assert(s.questionsCorrect === 0, 'Correct starts at 0');
  });

  it('recordInteraction updates lastInteractionAt and resets idle state', () => {
    const startMs = 1000000;
    let s = createSession('test-2', new Date(startMs).toISOString());
    s = markSessionIdle(s);
    assert(s.isActive === false, 'Session was marked idle');

    const nextMs = startMs + 45000; // 45s later
    s = recordInteraction(s, 'touch', { nowMs: nextMs });
    assert(s.isActive === true, 'Wakes up to active on interaction');
    assert(s.lastActiveTimestampMs === nextMs, 'Updates timestamp');
  });

  it('checkIdleStatus with interactive context detects idle after 30s', () => {
    const startMs = 1000000;
    const s = createSession('test-3', new Date(startMs).toISOString());

    const check31s = checkIdleStatus(s, { type: 'interactive' }, startMs + 31000);
    assert(check31s.isIdle === true, 'Idle after 31s (> 30s threshold)');
    assert(check31s.idleSinceMs === 31000, 'Calculates exact idle gap');
  });

  it('checkIdleStatus with interactive context returns not-idle within 30s', () => {
    const startMs = 1000000;
    const s = createSession('test-4', new Date(startMs).toISOString());

    const check15s = checkIdleStatus(s, { type: 'interactive' }, startMs + 15000);
    assert(check15s.isIdle === false, 'Not idle at 15s');
    assert(check15s.idleSinceMs === 0, '0 idle gap');
  });

  it('checkIdleStatus with video_playing context NEVER returns idle (even after 10 minutes)', () => {
    const startMs = 1000000;
    const s = createSession('test-5', new Date(startMs).toISOString());

    // 10 minutes (600,000ms) with zero taps
    const check10m = checkIdleStatus(s, { type: 'video_playing' }, startMs + 600000);
    assert(check10m.isIdle === false, 'Never idle while video is playing');
  });

  it('checkIdleStatus with video_paused context detects idle after 180s', () => {
    const startMs = 1000000;
    const s = createSession('test-6', new Date(startMs).toISOString());

    const check181s = checkIdleStatus(s, { type: 'video_paused' }, startMs + 181000);
    assert(check181s.isIdle === true, 'Idle after 181s on paused video');
  });

  it('checkIdleStatus with video_paused context returns not-idle within 180s', () => {
    const startMs = 1000000;
    const s = createSession('test-7', new Date(startMs).toISOString());

    const check120s = checkIdleStatus(s, { type: 'video_paused' }, startMs + 120000);
    assert(check120s.isIdle === false, 'Not idle at 2 minutes on paused video');
  });

  it('checkIdleStatus with reading context detects idle after 60s', () => {
    const startMs = 1000000;
    const s = createSession('test-8', new Date(startMs).toISOString());

    const check45s = checkIdleStatus(s, { type: 'reading' }, startMs + 45000);
    assert(check45s.isIdle === false, 'Not idle at 45s while reading');

    const check65s = checkIdleStatus(s, { type: 'reading' }, startMs + 65000);
    assert(check65s.isIdle === true, 'Idle after 65s (> 60s) while reading');
  });

  it('switchScreen closes previous screen duration and logs visit', () => {
    const startMs = 1000000;
    let s = createSession('test-9', new Date(startMs).toISOString());

    s = switchScreen(s, 'StudyDashboard', startMs);
    s = switchScreen(s, 'LessonUnit', startMs + 20000); // 20s later

    assert(s.currentScreen === 'LessonUnit', 'Current screen updated');
    assert(s.screensVisited.length === 1, 'Logged 1 previous visit');
    assert(s.screensVisited[0].screen === 'StudyDashboard', 'Logged correct screen');
    assert(s.screensVisited[0].durationMs === 20000, 'Logged 20000ms duration');
  });

  it('endSession calculates correct duration in seconds', () => {
    const startMs = 1000000;
    let s = createSession('test-10', new Date(startMs).toISOString());

    // 10 ticks while active = 10s active
    for (let i = 0; i < 10; i++) {
      s = tickSession(s, 1000);
    }
    // 5 ticks while idle = 5s idle
    s = markSessionIdle(s);
    for (let i = 0; i < 5; i++) {
      s = tickSession(s, 1000);
    }

    const summary = endSession(s, new Date(startMs + 15000).toISOString());
    assert(summary.totalDurationSeconds === 15, `Expected 15s total, got ${summary.totalDurationSeconds}`);
    assert(summary.activeDurationSeconds === 10, `Expected 10s active, got ${summary.activeDurationSeconds}`);
    assert(summary.idleDurationSeconds === 5, `Expected 5s idle, got ${summary.idleDurationSeconds}`);
  });

  it('multiple interactions accumulate correct active time', () => {
    let s = createSession('test-11');
    for (let i = 0; i < 30; i++) {
      s = tickSession(s, 1000);
    }
    assert(s.activeElapsedMs === 30000, '30s accumulated active');
  });

  it('idle periods are excluded from active time accumulation', () => {
    let s = createSession('test-12');
    // Active for 20s
    for (let i = 0; i < 20; i++) {
      s = tickSession(s, 1000);
    }
    // Idle for 40s
    s = markSessionIdle(s);
    for (let i = 0; i < 40; i++) {
      s = tickSession(s, 1000);
    }
    assert(s.activeElapsedMs === 20000, 'Active remained at 20s');
    assert(s.idleElapsedMs === 40000, 'Idle grew to 40s');
    assert(s.totalElapsedMs === 60000, 'Total is 60s');
  });

  it('questionsAttempted and questionsCorrect increment properly', () => {
    let s = createSession('test-13');
    s = recordInteraction(s, 'question_answered', { isCorrect: true });
    s = recordInteraction(s, 'question_answered', { isCorrect: false });
    s = recordInteraction(s, 'question_answered', { isCorrect: true });

    assert(s.questionsAttempted === 3, '3 attempted');
    assert(s.questionsCorrect === 2, '2 correct');
  });

  it('edge case: ending session immediately after start results in 0 duration', () => {
    const s = createSession('test-14');
    const summary = endSession(s, s.startedAt);
    assert(summary.totalDurationSeconds === 0, '0s total');
    assert(summary.activeDurationSeconds === 0, '0s active');
    assert(summary.idleDurationSeconds === 0, '0s idle');
  });

  it('edge case: handles multiple alternating idle and active cycles seamlessly', () => {
    let s = createSession('test-15');
    // Active 10s
    for (let i = 0; i < 10; i++) s = tickSession(s, 1000);
    // Idle 10s
    s = markSessionIdle(s);
    for (let i = 0; i < 10; i++) s = tickSession(s, 1000);
    // Resume active 15s
    s = resumeSessionFromIdle(s);
    for (let i = 0; i < 15; i++) s = tickSession(s, 1000);
    // Idle again 20s
    s = markSessionIdle(s);
    for (let i = 0; i < 20; i++) s = tickSession(s, 1000);

    const summary = endSession(s);
    assert(summary.activeDurationSeconds === 25, `Expected 25s active (10+15), got ${summary.activeDurationSeconds}`);
    assert(summary.idleDurationSeconds === 30, `Expected 30s idle (10+20), got ${summary.idleDurationSeconds}`);
    assert(summary.totalDurationSeconds === 55, `Expected 55s total, got ${summary.totalDurationSeconds}`);
  });
});

console.log('\n========================================');
console.log(`Session Tracker Tests Run:    ${testsRun}`);
console.log(`Session Tracker Tests Passed: ${testsPassed}`);
console.log(`Session Tracker Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
