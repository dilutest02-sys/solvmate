import { useEffect, useState } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DebtRepaymentMode,
  EffectivenessGrade,
  PlanTier,
  StudentGradeLevel,
} from '@/types/database';
import { VivaEvaluationResult } from '@/types/viva';
import {
  AdminDebtUnlockResolution,
  StudentDebtLockReason,
} from '../habit/daily-mission-and-debt-engine';
import {
  DEFAULT_CLASS_9_MASTER_PATH,
  DEFAULT_TEACHER_STICKY_NOTES,
  MasterCurriculumPathNode,
  reorderMasterPathNodes,
  TeacherStickyNoteAttachment,
} from '../habit/duolingo-path-compiler';

const LIVE_STORE_STORAGE_KEY = '@solvmate:v3_unified_live_store';

export interface LiveStudentTelemetryRecord {
  studentId: string;
  fullName: string;
  gradeLevel: StudentGradeLevel;
  planTier: PlanTier;
  parentName: string;
  parentPhoneWhatsapp: string;
  streakDays: number;
  inAppSecondsToday: number;
  effectiveSecondsToday: number;
  elapsedSecondsInCurrentBlock: number;
  completedBlocksToday: number;
  tabSwitchDistractionCount: number;
  isWindowCurrentlyFocused: boolean;
  effectivenessGrade: EffectivenessGrade;
  sGradesCount: number;
  accumulatedDebtMinutes: number;
  debtRepaymentMode: DebtRepaymentMode;
  consecutiveAbsentDays: number;
  isFrozenBySixHourDebt: boolean;
  debtLockReason: StudentDebtLockReason | null;
  unlockRequestedByStudent: boolean;
  adminUnlockResolution: AdminDebtUnlockResolution | null;
  resumeMasterNodeId: string | null;
  completedMasterNodeIds: string[];
  topWeakestConcept: string;
  secondWeakConcept: string;
  fsrsDueCardsCount: number;
  recommendedStreamAfter10th: string;
  latestVivaEvaluation: VivaEvaluationResult | null;
}

export interface SolvmateLiveStoreState {
  Hydrated: boolean;
  globalFounderAnnouncement: string;
  masterPathNodes: MasterCurriculumPathNode[];
  stickyNotes: TeacherStickyNoteAttachment[];
  studentsById: Record<string, LiveStudentTelemetryRecord>;
}

const INITIAL_STUDENTS_BY_ID: Record<string, LiveStudentTelemetryRecord> = {
  'demo-student-aarav': {
    studentId: 'demo-student-aarav',
    fullName: 'Aarav Menon',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Rajesh Menon',
    parentPhoneWhatsapp: '919876543210',
    streakDays: 12,
    inAppSecondsToday: 3120, // 52 mins open so far
    effectiveSecondsToday: 2940, // 49 mins genuine focus (94%)
    elapsedSecondsInCurrentBlock: 540,
    completedBlocksToday: 1,
    tabSwitchDistractionCount: 0,
    isWindowCurrentlyFocused: true,
    effectivenessGrade: 'S',
    sGradesCount: 8,
    accumulatedDebtMinutes: 20,
    debtRepaymentMode: 'plus_10_daily',
    consecutiveAbsentDays: 0,
    isFrozenBySixHourDebt: false,
    debtLockReason: null,
    unlockRequestedByStudent: false,
    adminUnlockResolution: null,
    resumeMasterNodeId: 'node-b2-prereq-gate', // Completed Block 1 yesterday/earlier; resumes at Node #2!
    completedMasterNodeIds: ['node-b1-skill-loop'],
    topWeakestConcept: 'Newton’s Second Law with Opposing Friction (48%)',
    secondWeakConcept: 'Inclined Plane Resolution mg sin θ (62%)',
    fsrsDueCardsCount: 3,
    recommendedStreamAfter10th: 'Computer Science & Maths (PCM + CS • 91% Fit)',
    latestVivaEvaluation: null,
  },
  'student-nihal-9': {
    studentId: 'student-nihal-9',
    fullName: 'Nihal K.',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Abdul Kareem',
    parentPhoneWhatsapp: '919876500001',
    streakDays: 0,
    inAppSecondsToday: 4500,
    effectiveSecondsToday: 1440,
    elapsedSecondsInCurrentBlock: 120,
    completedBlocksToday: 0,
    tabSwitchDistractionCount: 6,
    isWindowCurrentlyFocused: true,
    effectivenessGrade: 'D',
    sGradesCount: 1,
    accumulatedDebtMinutes: 145, // > 120m Warning Cap
    debtRepaymentMode: 'plus_10_daily',
    consecutiveAbsentDays: 1,
    isFrozenBySixHourDebt: false,
    debtLockReason: null,
    unlockRequestedByStudent: false,
    adminUnlockResolution: null,
    resumeMasterNodeId: 'node-b1-skill-loop',
    completedMasterNodeIds: [],
    topWeakestConcept: 'Splitting Vector Components F cos θ (38%)',
    secondWeakConcept: 'SI Unit Conversions (52%)',
    fsrsDueCardsCount: 5,
    recommendedStreamAfter10th: 'Core Engineering & Design (PCM • 82% Fit)',
    latestVivaEvaluation: null,
  },
  'student-ananya-8': {
    studentId: 'student-ananya-8',
    fullName: 'Ananya Nair',
    gradeLevel: 'class_8',
    planTier: 'normal',
    parentName: 'Suresh Nair',
    parentPhoneWhatsapp: '919876500002',
    streakDays: 0,
    inAppSecondsToday: 0,
    effectiveSecondsToday: 0,
    elapsedSecondsInCurrentBlock: 0,
    completedBlocksToday: 0,
    tabSwitchDistractionCount: 0,
    isWindowCurrentlyFocused: true,
    effectivenessGrade: 'F',
    sGradesCount: 2,
    accumulatedDebtMinutes: 360, // 6-Hour (360m) Ceiling Reached -> Frozen until Admin Unlocks!
    debtRepaymentMode: 'plus_10_daily',
    consecutiveAbsentDays: 3,
    isFrozenBySixHourDebt: true,
    debtLockReason: 'health_medical',
    unlockRequestedByStudent: true,
    adminUnlockResolution: null,
    resumeMasterNodeId: 'node-b1-skill-loop',
    completedMasterNodeIds: [],
    topWeakestConcept: 'Cellular Osmosis & Turgor Pressure (42%)',
    secondWeakConcept: 'SI Force Units (50%)',
    fsrsDueCardsCount: 4,
    recommendedStreamAfter10th: 'Biology Science (PCMB / Medical • 88% Fit)',
    latestVivaEvaluation: null,
  },
  'student-devika-10': {
    studentId: 'student-devika-10',
    fullName: 'Devika Krishnan',
    gradeLevel: 'class_10',
    planTier: 'premium',
    parentName: 'Dr. Murali Krishnan',
    parentPhoneWhatsapp: '919876500003',
    streakDays: 24,
    inAppSecondsToday: 7500,
    effectiveSecondsToday: 7200,
    elapsedSecondsInCurrentBlock: 0,
    completedBlocksToday: 4,
    tabSwitchDistractionCount: 0,
    isWindowCurrentlyFocused: true,
    effectivenessGrade: 'S',
    sGradesCount: 14,
    accumulatedDebtMinutes: 0,
    debtRepaymentMode: 'plus_10_daily',
    consecutiveAbsentDays: 0,
    isFrozenBySixHourDebt: false,
    debtLockReason: null,
    unlockRequestedByStudent: false,
    adminUnlockResolution: null,
    resumeMasterNodeId: 'node-b4-socratic-viva-boss',
    completedMasterNodeIds: [
      'node-b1-skill-loop',
      'node-b2-prereq-gate',
      'node-b2-subnotes',
      'node-b2-model-clones',
      'node-b3-weakness-chameleon',
      'node-b3-evidence-60s',
      'node-b4-mindmap-canvas',
    ],
    topWeakestConcept: 'Inclined Pulley Constraint Equations (72%)',
    secondWeakConcept: 'Refractive Index Critical Angle (76%)',
    fsrsDueCardsCount: 2,
    recommendedStreamAfter10th: 'Biology Science (PCMB • 94% Fit)',
    latestVivaEvaluation: null,
  },
  'student-arjun-9': {
    studentId: 'student-arjun-9',
    fullName: 'Arjun V.',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Venugopal V.',
    parentPhoneWhatsapp: '919876500004',
    streakDays: 0,
    inAppSecondsToday: 2400,
    effectiveSecondsToday: 600,
    elapsedSecondsInCurrentBlock: 0,
    completedBlocksToday: 0,
    tabSwitchDistractionCount: 2,
    isWindowCurrentlyFocused: false,
    effectivenessGrade: 'D',
    sGradesCount: 0,
    accumulatedDebtMinutes: 360,
    debtRepaymentMode: 'plus_10_daily',
    consecutiveAbsentDays: 2,
    isFrozenBySixHourDebt: true,
    debtLockReason: 'school_exams',
    unlockRequestedByStudent: true,
    adminUnlockResolution: null,
    resumeMasterNodeId: 'node-b1-skill-loop',
    completedMasterNodeIds: [],
    topWeakestConcept: 'Pulley Tension Constraints & Free Body Diagrams (29%)',
    secondWeakConcept: 'Vector Parallelogram Law (45%)',
    fsrsDueCardsCount: 6,
    recommendedStreamAfter10th: 'Pure Science & Research (PCMB • 85% Fit)',
    latestVivaEvaluation: null,
  },
};

let storeState: SolvmateLiveStoreState = {
  Hydrated: false,
  globalFounderAnnouncement:
    'Pin Check: Complete Block 2 Clone Arena with >= 80% accuracy today to unlock +150 S-Grade Bonus Points!',
  masterPathNodes: [...DEFAULT_CLASS_9_MASTER_PATH],
  stickyNotes: [...DEFAULT_TEACHER_STICKY_NOTES],
  studentsById: { ...INITIAL_STUDENTS_BY_ID },
};

type StoreListener = () => void;
const listeners = new Set<StoreListener>();

function emitChange(): void {
  listeners.forEach((listener) => listener());
  AsyncStorage.setItem(
    LIVE_STORE_STORAGE_KEY,
    JSON.stringify({
      globalFounderAnnouncement: storeState.globalFounderAnnouncement,
      masterPathNodes: storeState.masterPathNodes,
      stickyNotes: storeState.stickyNotes,
      studentsById: storeState.studentsById,
    })
  ).catch(() => {});
}

export async function hydrateSolvmateLiveStore(): Promise<void> {
  if (storeState.Hydrated) return;
  try {
    const raw = await AsyncStorage.getItem(LIVE_STORE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SolvmateLiveStoreState>;
      storeState = {
        Hydrated: true,
        globalFounderAnnouncement:
          parsed.globalFounderAnnouncement ??
          storeState.globalFounderAnnouncement,
        masterPathNodes:
          Array.isArray(parsed.masterPathNodes) &&
          parsed.masterPathNodes.length > 0
            ? parsed.masterPathNodes
            : storeState.masterPathNodes,
        stickyNotes: Array.isArray(parsed.stickyNotes)
          ? parsed.stickyNotes
          : storeState.stickyNotes,
        studentsById: {
          ...INITIAL_STUDENTS_BY_ID,
          ...(parsed.studentsById ?? {}),
        },
      };
    } else {
      storeState = { ...storeState, Hydrated: true };
    }
  } catch {
    storeState = { ...storeState, Hydrated: true };
  }
  listeners.forEach((listener) => listener());
}

export const solvmateLiveActions = {
  setGlobalFounderAnnouncement(text: string): void {
    storeState = {
      ...storeState,
      globalFounderAnnouncement: text.trim(),
    };
    emitChange();
  },

  moveMasterPathNode(nodeId: string, direction: 'up' | 'down'): void {
    const reordered = reorderMasterPathNodes(
      storeState.masterPathNodes,
      nodeId,
      direction
    );
    storeState = {
      ...storeState,
      masterPathNodes: reordered,
    };
    emitChange();
  },

  addCustomMasterPathNode(node: MasterCurriculumPathNode): void {
    const nextOrder = storeState.masterPathNodes.length + 1;
    storeState = {
      ...storeState,
      masterPathNodes: [
        ...storeState.masterPathNodes,
        { ...node, sequenceOrder: nextOrder },
      ],
    };
    emitChange();
  },

  addTeacherStickyNote(note: TeacherStickyNoteAttachment): void {
    storeState = {
      ...storeState,
      stickyNotes: [note, ...storeState.stickyNotes],
    };
    emitChange();
  },

  removeTeacherStickyNote(noteId: string): void {
    storeState = {
      ...storeState,
      stickyNotes: storeState.stickyNotes.filter((n) => n.id !== noteId),
    };
    emitChange();
  },

  markSteppingStoneCompleted(studentId: string, nodeId: string): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    const updatedCompleted = Array.from(
      new Set([...student.completedMasterNodeIds, nodeId])
    );

    const sortedNodes = [...storeState.masterPathNodes].sort(
      (a, b) => a.sequenceOrder - b.sequenceOrder
    );
    const nextUnfinished = sortedNodes.find(
      (n) => !updatedCompleted.includes(n.id)
    );

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          completedMasterNodeIds: updatedCompleted,
          resumeMasterNodeId: nextUnfinished?.id ?? nodeId,
        },
      },
    };
    emitChange();
  },

  resetStudentDailyPathProgress(studentId: string): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          completedMasterNodeIds: [],
          resumeMasterNodeId: storeState.masterPathNodes[0]?.id ?? null,
        },
      },
    };
    emitChange();
  },

  tickStudentStudySecond(
    studentId: string,
    isActivelyStudying: boolean
  ): { completedTwentyFiveMinBlockNow: boolean } {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student || student.isFrozenBySixHourDebt) {
      return { completedTwentyFiveMinBlockNow: false };
    }

    const nextInApp = student.inAppSecondsToday + 1;
    const canCountEffective =
      isActivelyStudying && student.isWindowCurrentlyFocused;
    const nextEffective = canCountEffective
      ? student.effectiveSecondsToday + 1
      : student.effectiveSecondsToday;

    let nextBlockElapsed = canCountEffective
      ? student.elapsedSecondsInCurrentBlock + 1
      : student.elapsedSecondsInCurrentBlock;
    let nextCompletedBlocks = student.completedBlocksToday;
    let completedTwentyFiveMinBlockNow = false;

    if (nextBlockElapsed >= 1500) {
      nextBlockElapsed = 0;
      nextCompletedBlocks = Math.min(4, student.completedBlocksToday + 1);
      completedTwentyFiveMinBlockNow = true;
    }

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          inAppSecondsToday: nextInApp,
          effectiveSecondsToday: nextEffective,
          elapsedSecondsInCurrentBlock: nextBlockElapsed,
          completedBlocksToday: nextCompletedBlocks,
        },
      },
    };

    // Persist every 10 seconds to avoid excessive disk I/O
    if (nextInApp % 10 === 0 || completedTwentyFiveMinBlockNow) {
      emitChange();
    } else {
      listeners.forEach((listener) => listener());
    }

    return { completedTwentyFiveMinBlockNow };
  },

  recordWindowFocusChange(studentId: string, isFocused: boolean): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    const distractionDelta =
      !isFocused && student.isWindowCurrentlyFocused ? 1 : 0;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          isWindowCurrentlyFocused: isFocused,
          tabSwitchDistractionCount:
            student.tabSwitchDistractionCount + distractionDelta,
        },
      },
    };
    emitChange();
  },

  triggerSixHourDebtFreezeForTesting(
    studentId: string,
    freeze: boolean
  ): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          accumulatedDebtMinutes: freeze ? 360 : 20,
          isFrozenBySixHourDebt: freeze,
          unlockRequestedByStudent: false,
        },
      },
    };
    emitChange();
  },

  requestAdminSixHourDebtUnlock(
    studentId: string,
    reason: StudentDebtLockReason
  ): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          debtLockReason: reason,
          unlockRequestedByStudent: true,
        },
      },
    };
    emitChange();
  },

  resolveAdminSixHourDebtUnlock(
    studentId: string,
    resolution: AdminDebtUnlockResolution
  ): void {
    const student = storeState.studentsById[studentId];
    if (!student) return;

    const nextDebtMinutes =
      resolution === 'medical_exam_reset_0m'
        ? 0
        : resolution === 'reduced_carryover_60m'
        ? 60
        : 120;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          accumulatedDebtMinutes: nextDebtMinutes,
          isFrozenBySixHourDebt: false,
          unlockRequestedByStudent: false,
          adminUnlockResolution: resolution,
          consecutiveAbsentDays: 0,
        },
      },
    };
    emitChange();
  },

  recordCompletedVivaEvaluation(
    studentId: string,
    evaluation: VivaEvaluationResult
  ): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    const completedIds = evaluation.graduatedToday
      ? Array.from(
          new Set([
            ...student.completedMasterNodeIds,
            'node-b4-socratic-viva-boss',
          ])
        )
      : student.completedMasterNodeIds;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          latestVivaEvaluation: evaluation,
          completedMasterNodeIds: completedIds,
          sGradesCount: evaluation.graduatedToday
            ? student.sGradesCount + 1
            : student.sGradesCount,
        },
      },
    };
    emitChange();
  },
};

/**
 * React Hook connecting any Student, Parent, or Teacher Studio screen
 * to the Unified Solvmate V3.0 Reactive Store.
 */
export function useSolvmateLiveStore(): SolvmateLiveStoreState & {
  actions: typeof solvmateLiveActions;
} {
  const [snapshot, setSnapshot] = useState<SolvmateLiveStoreState>(storeState);

  useEffect(() => {
    hydrateSolvmateLiveStore();
    const handleUpdate = () => setSnapshot({ ...storeState });
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return {
    ...snapshot,
    actions: solvmateLiveActions,
  };
}

/**
 * Anti-Cheat Window-Blur & Tab-Switch Telemetry Hook.
 * Pauses Effective Learning Time the instant the student switches browser tabs or background apps.
 */
export function useAntiCheatFocusTelemetry(studentId: string): void {
  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus) => {
      solvmateLiveActions.recordWindowFocusChange(
        studentId,
        nextState === 'active'
      );
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const handleVisibilityChange = () => {
        solvmateLiveActions.recordWindowFocusChange(
          studentId,
          document.visibilityState === 'visible'
        );
      };
      const handleWindowBlur = () => {
        solvmateLiveActions.recordWindowFocusChange(studentId, false);
      };
      const handleWindowFocus = () => {
        solvmateLiveActions.recordWindowFocusChange(studentId, true);
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('blur', handleWindowBlur);
      window.addEventListener('focus', handleWindowFocus);

      return () => {
        subscription.remove();
        document.removeEventListener(
          'visibilitychange',
          handleVisibilityChange
        );
        window.removeEventListener('blur', handleWindowBlur);
        window.removeEventListener('focus', handleWindowFocus);
      };
    }

    return () => {
      subscription.remove();
    };
  }, [studentId]);
}
