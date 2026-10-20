import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkIdleStatus,
  createSession,
  endSession as closeSessionTracker,
  FinalSessionSummary,
  InteractionEventType,
  markSessionIdle,
  recordInteraction as logInteraction,
  resumeSessionFromIdle,
  ScreenContext,
  StudySessionState,
  switchScreen as updateSessionScreen,
  tickSession,
} from '@/lib/tracking/session-tracker';
import { endStudySession, startStudySession } from '@/lib/api/study-sessions';

export interface UseStudySessionReturn {
  session: StudySessionState | null;
  isSessionActive: boolean;
  isIdle: boolean;
  screenContext: ScreenContext;
  startSession: (studentId: string) => Promise<string>;
  endSession: (studentId: string, effectivenessScore?: number | null, notes?: string | null) => Promise<FinalSessionSummary | null>;
  recordInteraction: (
    eventType: InteractionEventType,
    extra?: { isCorrect?: boolean; conceptsCount?: number; stageId?: string }
  ) => void;
  switchScreen: (newScreen: string) => void;
  setScreenContext: (context: ScreenContext) => void;
  dismissIdleNudge: () => void;
}

export function useStudySession(): UseStudySessionReturn {
  const [session, setSession] = useState<StudySessionState | null>(null);
  const [screenContext, setScreenContextState] = useState<ScreenContext>({ type: 'interactive' });
  const [isIdle, setIsIdle] = useState<boolean>(false);

  // Keep ref synchronized for interval ticks without stale closures
  const sessionRef = useRef<StudySessionState | null>(null);
  sessionRef.current = session;

  const screenContextRef = useRef<ScreenContext>(screenContext);
  screenContextRef.current = screenContext;

  // 1-Second Timer & Idle Polling Loop
  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      const current = sessionRef.current;
      if (!current) return;

      const context = screenContextRef.current;
      const nowMs = Date.now();

      // Check idle condition
      const idleCheck = checkIdleStatus(current, context, nowMs);

      if (idleCheck.isIdle && current.isActive) {
        // Transition to Idle: Pause active timer and trigger nudge
        setIsIdle(true);
        const next = markSessionIdle(current);
        setSession(next);
      } else {
        // Normal tick
        const next = tickSession(current, 1000);
        setSession(next);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [session?.sessionId]);

  const startSession = useCallback(async (studentId: string): Promise<string> => {
    const sessionId = await startStudySession(studentId);
    const initial = createSession(sessionId);
    setSession(initial);
    setIsIdle(false);
    return sessionId;
  }, []);

  const endSession = useCallback(
    async (
      studentId: string,
      effectivenessScore?: number | null,
      notes?: string | null
    ): Promise<FinalSessionSummary | null> => {
      const current = sessionRef.current;
      if (!current) return null;

      const summary = closeSessionTracker(current);
      await endStudySession(current.sessionId, summary, studentId, effectivenessScore, notes);

      setSession(null);
      setIsIdle(false);
      return summary;
    },
    []
  );

  const recordInteraction = useCallback(
    (
      eventType: InteractionEventType,
      extra?: { isCorrect?: boolean; conceptsCount?: number; stageId?: string }
    ) => {
      const current = sessionRef.current;
      if (!current) return;

      const next = logInteraction(current, eventType, extra);
      if (isIdle) {
        setIsIdle(false);
      }
      setSession(next);
    },
    [isIdle]
  );

  const switchScreen = useCallback((newScreen: string) => {
    const current = sessionRef.current;
    if (!current) return;

    const next = updateSessionScreen(current, newScreen);
    setSession(next);
  }, []);

  const setScreenContext = useCallback((context: ScreenContext) => {
    setScreenContextState(context);
    // If transitioning into video_playing, auto-dismiss any idle modal since watching counts as study
    if (context.type === 'video_playing') {
      setIsIdle(false);
      const current = sessionRef.current;
      if (current && !current.isActive) {
        setSession(resumeSessionFromIdle(current));
      }
    }
  }, []);

  const dismissIdleNudge = useCallback(() => {
    setIsIdle(false);
    const current = sessionRef.current;
    if (current) {
      setSession(resumeSessionFromIdle(current));
    }
  }, []);

  return {
    session,
    isSessionActive: Boolean(session),
    isIdle,
    screenContext,
    startSession,
    endSession,
    recordInteraction,
    switchScreen,
    setScreenContext,
    dismissIdleNudge,
  };
}
