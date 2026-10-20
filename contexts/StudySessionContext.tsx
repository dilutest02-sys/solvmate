import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAuth } from '@/lib/auth-context';
import { fetchStudentGoal } from '@/lib/api/study-goals';
import {
  calculateEffectiveness,
  EffectivenessScore,
} from '@/lib/tracking/effectiveness-scorer';
import {
  FinalSessionSummary,
  InteractionEventType,
  ScreenContext,
  StudySessionState,
} from '@/lib/tracking/session-tracker';
import { useStudySession } from '@/hooks/useStudySession';

export interface StudySessionContextValue {
  session: StudySessionState | null;
  isSessionActive: boolean;
  isIdle: boolean;
  idleThresholdSeconds: number;
  screenContext: ScreenContext;
  dailyGoalTargetMinutes: number;
  lastScore: EffectivenessScore | null;
  lastSummary: FinalSessionSummary | null;
  isSummaryModalVisible: boolean;
  startSession: (overrideStudentId?: string) => Promise<string>;
  endSession: (
    overrideStudentId?: string,
    notes?: string | null
  ) => Promise<EffectivenessScore | null>;
  recordInteraction: (
    eventType: InteractionEventType,
    extra?: { isCorrect?: boolean; conceptsCount?: number; stageId?: string }
  ) => void;
  switchScreen: (newScreen: string) => void;
  setScreenContext: (context: ScreenContext) => void;
  dismissIdleNudge: () => void;
  dismissSummaryModal: () => void;
  setDailyGoalTargetMinutes: (minutes: number) => void;
  reloadGoalTarget: () => Promise<void>;
}

const DEFAULT_VALUE: StudySessionContextValue = {
  session: null,
  isSessionActive: false,
  isIdle: false,
  idleThresholdSeconds: 30,
  screenContext: { type: 'interactive' },
  dailyGoalTargetMinutes: 120,
  lastScore: null,
  lastSummary: null,
  isSummaryModalVisible: false,
  startSession: async () => '',
  endSession: async () => null,
  recordInteraction: () => {},
  switchScreen: () => {},
  setScreenContext: () => {},
  dismissIdleNudge: () => {},
  dismissSummaryModal: () => {},
  setDailyGoalTargetMinutes: () => {},
  reloadGoalTarget: async () => {},
};

const StudySessionContext = createContext<StudySessionContextValue | null>(null);

function getThresholdForContext(context: ScreenContext): number {
  switch (context.type) {
    case 'interactive':
      return 30;
    case 'reading':
      return 60;
    case 'video_paused':
      return 180;
    case 'video_playing':
      return 0; // Disabled
    default:
      return 30;
  }
}

export function StudySessionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const defaultStudentId = user?.id || 'demo-student-uuid';

  const tracker = useStudySession();
  const [dailyGoalTargetMinutes, setDailyGoalTargetMinutes] = useState<number>(120);
  const [lastScore, setLastScore] = useState<EffectivenessScore | null>(null);
  const [lastSummary, setLastSummary] = useState<FinalSessionSummary | null>(null);
  const [isSummaryModalVisible, setIsSummaryModalVisible] = useState<boolean>(false);

  // Sync goal target from DB or fallback
  const reloadGoalTarget = useCallback(async () => {
    try {
      const goal = await fetchStudentGoal(defaultStudentId);
      if (goal?.daily_target_minutes) {
        setDailyGoalTargetMinutes(goal.daily_target_minutes);
      }
    } catch {
      // Keep existing default
    }
  }, [defaultStudentId]);

  useEffect(() => {
    reloadGoalTarget();
  }, [reloadGoalTarget]);

  const startSession = useCallback(
    async (overrideStudentId?: string): Promise<string> => {
      const sid = overrideStudentId || defaultStudentId;
      setLastScore(null);
      setLastSummary(null);
      setIsSummaryModalVisible(false);
      return await tracker.startSession(sid);
    },
    [defaultStudentId, tracker]
  );

  const endSession = useCallback(
    async (
      overrideStudentId?: string,
      notes?: string | null
    ): Promise<EffectivenessScore | null> => {
      const current = tracker.session;
      if (!current) return null;

      const sid = overrideStudentId || defaultStudentId;

      const activeDurationMinutes = Math.round(current.activeElapsedMs / 60000);
      const idleDurationMinutes = Math.round(current.idleElapsedMs / 60000);

      const score = calculateEffectiveness({
        activeDurationMinutes,
        idleDurationMinutes,
        questionsAttempted: current.questionsAttempted,
        questionsCorrect: current.questionsCorrect,
        conceptsProgressed: current.conceptsProgressed,
        stagesCompleted: current.stagesCompleted || [],
        goalTargetMinutes: dailyGoalTargetMinutes > 0 ? dailyGoalTargetMinutes : 120,
      });

      const summary = await tracker.endSession(sid, score.overallScore, notes);

      setLastScore(score);
      setLastSummary(summary);
      setIsSummaryModalVisible(true);

      return score;
    },
    [dailyGoalTargetMinutes, defaultStudentId, tracker]
  );

  const dismissSummaryModal = useCallback(() => {
    setIsSummaryModalVisible(false);
  }, []);

  const idleThresholdSeconds = getThresholdForContext(tracker.screenContext);

  const value: StudySessionContextValue = {
    session: tracker.session,
    isSessionActive: tracker.isSessionActive,
    isIdle: tracker.isIdle,
    idleThresholdSeconds,
    screenContext: tracker.screenContext,
    dailyGoalTargetMinutes,
    lastScore,
    lastSummary,
    isSummaryModalVisible,
    startSession,
    endSession,
    recordInteraction: tracker.recordInteraction,
    switchScreen: tracker.switchScreen,
    setScreenContext: tracker.setScreenContext,
    dismissIdleNudge: tracker.dismissIdleNudge,
    dismissSummaryModal,
    setDailyGoalTargetMinutes,
    reloadGoalTarget,
  };

  return (
    <StudySessionContext.Provider value={value}>
      {children}
    </StudySessionContext.Provider>
  );
}

export function useStudySessionContext(): StudySessionContextValue {
  const ctx = useContext(StudySessionContext);
  return ctx || DEFAULT_VALUE;
}
