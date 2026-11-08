// File: lib/store/solvmate-live-store.ts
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
import {
  CompiledObsidianCurriculumModule,
  compileObsidianMarkdownModule,
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SAMPLE_OBSIDIAN_MARKDOWN,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
  NodeRewardChestType,
  parseSingleNodeMarkdownIntoLegoBlocks,
  PathAutomationMode,
  SolvmateCourseDomainId,
  SteppingStoneNodePackage,
  StudentMembershipTier,
} from '../parsers/obsidian-markdown-compiler';
import {
  CuriousGuyVivaQuestionItem,
  VivaSessionOutcomeSummary,
} from '../viva/curious-guy-viva-queue-engine';
import {
  buildWeeklyDeepTutorAuditReport,
  createInitialStudentDeepTutorCaseFiles,
  DeepTutorLearningModality,
  runOneClickApiEnhancedWeeklyAudit,
  StudentDeepTutorCaseFile,
  StudentMicroTelemetryEvent,
  update2PlIrtGlicko2Ability,
  WeeklyDeepTutorAuditPrescription,
} from '../deeptutor/student-case-file-engine';
import {
  HtmlMindMapSubmissionPayload,
  HtmlVideoDiagnosticSummaryPayload,
} from '@/components/media/SandboxedNodeHtmlViewer';

export interface StoredMindMapSubmissionRecord
  extends HtmlMindMapSubmissionPayload {
  submissionId: string;
  studentId: string;
  submittedAtIso: string;
}

export interface StoredVideoDiagnosticRecord
  extends HtmlVideoDiagnosticSummaryPayload {
  diagnosticId: string;
  studentId: string;
  recordedAtIso: string;
}

export interface SolvmateCourseDomainMeta {
  domainId: SolvmateCourseDomainId;
  title: string;
  shortBadge: string;
  description: string;
}

export const SOLVMATE_COURSE_DOMAINS: readonly SolvmateCourseDomainMeta[] = [
  {
    domainId: 'igcse_curriculum',
    title: 'IGCSE Extended Curriculum',
    shortBadge: 'IGCSE',
    description: 'Cambridge IGCSE Physics, Chemistry, Biology & Mathematics',
  },
  {
    domainId: 'school_curriculum',
    title: 'NEET / JEE & High School Science',
    shortBadge: 'NEET/JEE',
    description: 'Competitive entrance & K-12 conceptual mastery',
  },
  {
    domainId: 'syllabus_plus_one',
    title: '+1 Higher Secondary Science',
    shortBadge: '+1 SCIENCE',
    description: 'Class 11 Physics, Chemistry & Pure Mathematics',
  },
  {
    domainId: 'quran_mastery',
    title: 'Quran & Tajweed Mastery',
    shortBadge: 'QURAN',
    description: 'Ayah memorization, Tajweed rules & active recall',
  },
  {
    domainId: 'how_to_learn',
    title: 'How to Learn Effectively (Skill Lab)',
    shortBadge: 'SKILL LAB',
    description: 'Feynman technique, active recall habits & anti-guessing mastery',
  },
  {
    domainId: 'i_can_study',
    title: 'I Can Study (Meta-Learning Skills)',
    shortBadge: 'I CAN STUDY',
    description: 'Feynman technique, active recall habits & anti-guessing mastery',
  },
  {
    domainId: 'advanced_skills',
    title: 'Advanced Skills & Logic',
    shortBadge: 'SKILLS',
    description: 'Mental math, algorithmic thinking & real-world problem solving',
  },
];

const LIVE_STORE_STORAGE_KEY = '@solvmate:v4_unified_live_store';

export interface CourseTeacherProfile {
  teacherId: string;
  fullName: string;
  email: string;
  assignedDomainId: SolvmateCourseDomainId;
}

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
  earnedXpToday?: number;
  claimedRewardChestNodeIds?: string[];
  openingVivaCompletedToday?: boolean;
  yesterdayCompletedNodeTitles?: string[];
  vivaCarryoverUnaskedQueue?: CuriousGuyVivaQuestionItem[];
  dailyTargetMinutes?: number;
  authorizedDomainId?: SolvmateCourseDomainId;
  isCourseAuthorizedByTeacher?: boolean;
  membershipTier?: StudentMembershipTier;
  streakFreezeShieldsCount?: number;
  latestEffectivenessGrade?: EffectivenessGrade;
  nextDayPendingTargetMinutes?: number | null;
  pathAutomationMode?: PathAutomationMode;
  careerFitScores?: {
    engineering: number;
    medical: number;
    software: number;
  };
  pendingCrossCategoryRecommendation?: {
    weakAreaDetected: string;
    recommendedNodeTitle: string;
    sourceDomainLabel: string;
    approvedByTeacher: boolean;
  } | null;
}

export interface TeacherAiProviderConfig {
  provider: 'gemini' | 'anthropic';
  apiKey: string;
}

export interface SolvmateLiveStoreState {
  Hydrated: boolean;
  globalFounderAnnouncement: string;
  masterPathNodes: MasterCurriculumPathNode[];
  stickyNotes: TeacherStickyNoteAttachment[];
  studentsById: Record<string, LiveStudentTelemetryRecord>;
  compiledObsidianModule: CompiledObsidianCurriculumModule;
  deepTutorCaseFilesById: Record<string, StudentDeepTutorCaseFile>;
  teacherAiConfig: TeacherAiProviderConfig;
  nodePackagesById: Record<string, SteppingStoneNodePackage>;
  mindMapSubmissionsByStudentId?: Record<
    string,
    StoredMindMapSubmissionRecord[]
  >;
  videoDiagnosticsByStudentId?: Record<string, StoredVideoDiagnosticRecord[]>;
  activeStudioDomainId?: SolvmateCourseDomainId;
  domainPathNodesById?: Partial<
    Record<SolvmateCourseDomainId, MasterCurriculumPathNode[]>
  >;
  activePersonaRole?: 'super_admin' | 'course_teacher';
  activeTeacherId?: string | null;
  adminSelectedDomainId?: SolvmateCourseDomainId | null;
  adminDesignerOverrideEnabled?: boolean;
  teachersById?: Record<string, CourseTeacherProfile>;
  customDomains?: SolvmateCourseDomainMeta[];
}

function createInitialNodePackages(): Record<string, SteppingStoneNodePackage> {
  const pkgs: Record<string, SteppingStoneNodePackage> = {};
  for (const node of DEFAULT_CLASS_9_MASTER_PATH) {
    pkgs[node.id] = parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      node.id,
      node.title
    );
  }
  return pkgs;
}

const INITIAL_COMPILED_OBSIDIAN = compileObsidianMarkdownModule(
  DEFAULT_SAMPLE_OBSIDIAN_MARKDOWN
);

const INITIAL_STUDENTS_BY_ID: Record<string, LiveStudentTelemetryRecord> = {
  'demo-student-aarav': {
    studentId: 'demo-student-aarav',
    fullName: 'Aarav Menon',
    gradeLevel: 'class_9',
    planTier: 'premium',
    parentName: 'Rajesh Menon',
    parentPhoneWhatsapp: '919876543210',
    streakDays: 12,
    inAppSecondsToday: 3120,
    effectiveSecondsToday: 2940,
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
    resumeMasterNodeId: 'node-b2-prereq-gate',
    completedMasterNodeIds: ['node-b1-skill-loop'],
    topWeakestConcept: 'Newton’s Second Law with Opposing Friction (48%)',
    secondWeakConcept: 'Inclined Plane Resolution mg sin θ (62%)',
    fsrsDueCardsCount: 3,
    recommendedStreamAfter10th: 'Computer Science & Maths (PCM + CS • 91% Fit)',
    latestVivaEvaluation: null,
    earnedXpToday: 120,
    claimedRewardChestNodeIds: [],
    openingVivaCompletedToday: false,
    yesterdayCompletedNodeTitles: [
      'Inclined Plane Weight Resolution (mg sin θ)',
      'Net Force & Opposing Kinetic Friction',
    ],
    vivaCarryoverUnaskedQueue: [
      {
        id: 'carryover-demo-1',
        conceptTitle: 'SI Unit Conversions (Grams to Kilograms)',
        priorityTier: 'tier_2_carryover_unasked',
        priorityBadgeLabel: 'Priority 2 • Unasked Time-Out Rollover',
        curiousGuyOpeningPrompt:
          'We ran out of time in yesterday’s 10-minute Viva before I could ask this! Why does plugging 500 grams directly into F = ma make your force answer 1,000 times too big?',
        curiousGuyFollowUpWhy:
          'Right! Because 1 Newton is defined in kg·m/s², so what is Step 0 before any formula?',
        expectedKeyTerms: ['1000', 'kg', 'kilogram', 'divide'],
        mcqFallbackStem:
          'Time-Out Carryover Check: How do you convert 500 g into SI units before using F = ma?',
        mcqOptions: {
          A: 'Multiply by 1000 to get 500,000 kg',
          B: 'Divide by 1000 to get 0.5 kg',
          C: 'Keep 500 g as-is because units cancel',
          D: 'Multiply by g = 9.8',
        },
        correctOption: 'B',
        linkedWeaknessId: 'wk_cgs_unit_trap',
        explanationSummary:
          'Always divide grams by 1,000 in Step 0 so mass is in kilograms (SI).',
      },
    ],
    dailyTargetMinutes: 120,
    authorizedDomainId: 'igcse_curriculum',
    isCourseAuthorizedByTeacher: true,
    membershipTier: 'vip_voice',
    streakFreezeShieldsCount: 2,
    latestEffectivenessGrade: 'S',
    nextDayPendingTargetMinutes: null,
    pathAutomationMode: 'copilot_approval',
    careerFitScores: {
      engineering: 48,
      medical: 32,
      software: 20,
    },
    pendingCrossCategoryRecommendation: {
      weakAreaDetected:
        'Rapid Guessing on Multi-Step Force Problems & Passive Video Watching',
      recommendedNodeTitle:
        'I Can Study: How to Use the 3-Step Feynman Check & Stop Blind Guessing',
      sourceDomainLabel: 'I Can Study (Meta-Learning Skills)',
      approvedByTeacher: false,
    },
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
    accumulatedDebtMinutes: 145,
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
    earnedXpToday: 75,
    claimedRewardChestNodeIds: [],
    dailyTargetMinutes: 120,
    authorizedDomainId: 'school_curriculum',
    isCourseAuthorizedByTeacher: true,
    membershipTier: 'regular_mcq',
    nextDayPendingTargetMinutes: null,
    pathAutomationMode: 'copilot_approval',
    careerFitScores: { engineering: 40, medical: 30, software: 30 },
    pendingCrossCategoryRecommendation: null,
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
    accumulatedDebtMinutes: 360,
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
    earnedXpToday: 30,
    claimedRewardChestNodeIds: [],
    dailyTargetMinutes: 120,
    authorizedDomainId: 'school_curriculum',
    isCourseAuthorizedByTeacher: false,
    membershipTier: 'regular_mcq',
    nextDayPendingTargetMinutes: null,
    pathAutomationMode: 'copilot_approval',
    careerFitScores: { engineering: 20, medical: 60, software: 20 },
    pendingCrossCategoryRecommendation: null,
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
    topWeakestConcept: 'None (Clean Case File)',
    secondWeakConcept: 'None',
    fsrsDueCardsCount: 0,
    recommendedStreamAfter10th: 'Computer Science & AI (96% Fit)',
    latestVivaEvaluation: null,
    earnedXpToday: 210,
    claimedRewardChestNodeIds: ['node-b2-prereq-gate'],
    dailyTargetMinutes: 150,
    authorizedDomainId: 'igcse_curriculum',
    isCourseAuthorizedByTeacher: true,
    membershipTier: 'vip_voice',
    nextDayPendingTargetMinutes: null,
    pathAutomationMode: 'autonomous_nightly',
    careerFitScores: { engineering: 35, medical: 15, software: 50 },
    pendingCrossCategoryRecommendation: null,
  },
};

const INITIAL_MIND_MAP_SUBMISSIONS: Record<
  string,
  StoredMindMapSubmissionRecord[]
> = {
  'demo-student-aarav': [
    {
      submissionId: 'mm-aarav-sample-1',
      studentId: 'demo-student-aarav',
      submittedAtIso: new Date(Date.now() - 3600000).toISOString(),
      topicTitle: 'Ramp Motion & Friction Mind Map',
      modeUsed: 'word_bank',
      nodes: [
        { id: 'n_1', label: 'Inclined Plane Weight Resolution' },
        { id: 'n_2', label: 'mg sin θ Sliding Force' },
        { id: 'n_3', label: 'Net Force F_net = ma' },
      ],
      edges: [
        {
          id: 'e_1',
          fromLabel: 'Inclined Plane Weight Resolution',
          toLabel: 'mg sin θ Sliding Force',
          relationLabel: 'causes / connects to',
        },
        {
          id: 'e_2',
          fromLabel: 'mg sin θ Sliding Force',
          toLabel: 'Net Force F_net = ma',
          relationLabel: 'causes / connects to',
        },
      ],
      matchedWikiLinks: [
        'Inclined Plane Weight Resolution',
        'mg sin θ Sliding Force',
        'Net Force F_net = ma',
      ],
      forgottenWikiLinks: ['Opposing Kinetic Friction'],
    },
  ],
};

const INITIAL_VIDEO_DIAGNOSTICS: Record<
  string,
  StoredVideoDiagnosticRecord[]
> = {
  'demo-student-aarav': [
    {
      diagnosticId: 'diag-aarav-sample-1',
      studentId: 'demo-student-aarav',
      recordedAtIso: new Date(Date.now() - 7200000).toISOString(),
      videoTitle: 'Inclined Plane & Friction Video',
      totalQuestionsCompleted: 3,
      totalRequeuedMistakes: 2,
      weakConceptsOnFirstTry: ['Opposing Kinetic Friction Subtraction'],
    },
  ],
};

let storeState: SolvmateLiveStoreState = {
  Hydrated: false,
  globalFounderAnnouncement:
    'Unit 1 Focus: Complete Block 2 Clone Arena in the 85% Optimal Zone today for +150 S-Grade Points!',
  masterPathNodes: [...DEFAULT_CLASS_9_MASTER_PATH],
  stickyNotes: [...DEFAULT_TEACHER_STICKY_NOTES],
  studentsById: { ...INITIAL_STUDENTS_BY_ID },
  compiledObsidianModule: INITIAL_COMPILED_OBSIDIAN,
  deepTutorCaseFilesById: createInitialStudentDeepTutorCaseFiles(),
  teacherAiConfig: {
    provider: 'gemini',
    apiKey: '',
  },
  nodePackagesById: createInitialNodePackages(),
  mindMapSubmissionsByStudentId: { ...INITIAL_MIND_MAP_SUBMISSIONS },
  videoDiagnosticsByStudentId: { ...INITIAL_VIDEO_DIAGNOSTICS },
  activeStudioDomainId: 'igcse_curriculum',
  domainPathNodesById: {
    igcse_curriculum: [...DEFAULT_CLASS_9_MASTER_PATH],
    syllabus_plus_one: [
      {
        id: 'node-plusone-1',
        gradeLevel: 'class_11',
        sequenceOrder: 1,
        blockNumber: 1,
        nodeType: 'concept_video_bite',
        title: '1D Kinematics & Instantaneous Velocity',
        subtitle: 'Differential calculus & position-time derivatives',
        entranceHighYieldTag: 'Calculus Motion',
        estimatedMinutes: 12,
        targetRoute: '/(student)/curriculum/lesson-unit',
        unlockRule: 'prev_complete',
        vectorIconName: 'flash-outline',
        isSideQuest: false,
      },
      {
        id: 'node-plusone-2',
        gradeLevel: 'class_11',
        sequenceOrder: 2,
        blockNumber: 1,
        nodeType: 'interactive_html_note',
        title: "Newton's 2nd Law on Inclined Plane",
        subtitle: 'Free body vector resolution and friction limits',
        entranceHighYieldTag: 'Vector Dynamics',
        estimatedMinutes: 14,
        targetRoute: '/(student)/curriculum/lesson-unit',
        unlockRule: 'prev_complete',
        vectorIconName: 'flash-outline',
        isSideQuest: false,
      },
    ],
    how_to_learn: [
      {
        id: 'node-learn-1',
        gradeLevel: 'class_9',
        sequenceOrder: 1,
        blockNumber: 1,
        nodeType: 'chapter_3d_mindmap',
        title: 'The Feynman Technique & Child Explanation',
        subtitle: 'Explain complex concepts in simple words without jargon',
        entranceHighYieldTag: 'Feynman Model',
        estimatedMinutes: 10,
        targetRoute: '/(student)/curriculum/lesson-unit',
        unlockRule: 'prev_complete',
        vectorIconName: 'git-network-outline',
        isSideQuest: false,
      },
      {
        id: 'node-learn-2',
        gradeLevel: 'class_9',
        sequenceOrder: 2,
        blockNumber: 1,
        nodeType: 'worked_example_fading',
        title: 'Active Recall Spacing & Leitner Retrieval',
        subtitle: 'Desirable difficulty and optimal retention curves',
        entranceHighYieldTag: 'Spaced Recall',
        estimatedMinutes: 10,
        targetRoute: '/(student)/curriculum/lesson-unit',
        unlockRule: 'prev_complete',
        vectorIconName: 'hourglass-outline',
        isSideQuest: false,
      },
    ],
  },
  activePersonaRole: 'super_admin',
  activeTeacherId: 'teacher-b-plusone',
  adminSelectedDomainId: null,
  adminDesignerOverrideEnabled: false,
  teachersById: {
    'teacher-b-plusone': {
      teacherId: 'teacher-b-plusone',
      fullName: 'Dr. Savitha Sharma (+1 Science)',
      email: 'savitha.sharma@solvmate.app',
      assignedDomainId: 'syllabus_plus_one',
    },
    'teacher-a-igcse': {
      teacherId: 'teacher-a-igcse',
      fullName: 'Adil K.P. (IGCSE)',
      email: 'adhilkp3778@gmail.com',
      assignedDomainId: 'igcse_curriculum',
    },
  },
  customDomains: [],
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
      compiledObsidianModule: storeState.compiledObsidianModule,
      deepTutorCaseFilesById: storeState.deepTutorCaseFilesById,
      teacherAiConfig: storeState.teacherAiConfig,
      nodePackagesById: storeState.nodePackagesById,
      mindMapSubmissionsByStudentId: storeState.mindMapSubmissionsByStudentId,
      videoDiagnosticsByStudentId: storeState.videoDiagnosticsByStudentId,
      activeStudioDomainId: storeState.activeStudioDomainId,
      domainPathNodesById: storeState.domainPathNodesById,
      activePersonaRole: storeState.activePersonaRole,
      activeTeacherId: storeState.activeTeacherId,
      adminSelectedDomainId: storeState.adminSelectedDomainId,
      adminDesignerOverrideEnabled: storeState.adminDesignerOverrideEnabled,
      teachersById: storeState.teachersById,
      customDomains: storeState.customDomains,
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
        compiledObsidianModule:
          parsed.compiledObsidianModule ?? storeState.compiledObsidianModule,
        deepTutorCaseFilesById: {
          ...createInitialStudentDeepTutorCaseFiles(),
          ...(parsed.deepTutorCaseFilesById ?? {}),
        },
        teacherAiConfig: parsed.teacherAiConfig ?? storeState.teacherAiConfig,
        nodePackagesById: {
          ...createInitialNodePackages(),
          ...(parsed.nodePackagesById ?? {}),
        },
        mindMapSubmissionsByStudentId:
          parsed.mindMapSubmissionsByStudentId ??
          storeState.mindMapSubmissionsByStudentId,
        videoDiagnosticsByStudentId:
          parsed.videoDiagnosticsByStudentId ??
          storeState.videoDiagnosticsByStudentId,
        activeStudioDomainId:
          parsed.activeStudioDomainId ?? storeState.activeStudioDomainId,
        domainPathNodesById: {
          ...storeState.domainPathNodesById,
          ...(parsed.domainPathNodesById ?? {}),
        },
        activePersonaRole: parsed.activePersonaRole ?? storeState.activePersonaRole,
        activeTeacherId: parsed.activeTeacherId ?? storeState.activeTeacherId,
        adminSelectedDomainId: parsed.adminSelectedDomainId ?? storeState.adminSelectedDomainId,
        adminDesignerOverrideEnabled:
          parsed.adminDesignerOverrideEnabled ?? storeState.adminDesignerOverrideEnabled,
        teachersById: {
          ...storeState.teachersById,
          ...(parsed.teachersById ?? {}),
        },
        customDomains: parsed.customDomains ?? storeState.customDomains,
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

  setTeacherAiProviderConfig(
    provider: 'gemini' | 'anthropic',
    apiKey: string
  ): void {
    storeState = {
      ...storeState,
      teacherAiConfig: { provider, apiKey: apiKey.trim() },
    };
    emitChange();
  },

  /**
   * Compiles raw Obsidian `.md` content live and optionally publishes its stepping stones
   * and coach callout popovers directly to the active Student Duolingo Path.
   */
  importObsidianMarkdownToLivePath(
    rawMarkdown: string,
    publishToStudentPath: boolean
  ): CompiledObsidianCurriculumModule {
    const compiled = compileObsidianMarkdownModule(rawMarkdown);
    storeState = {
      ...storeState,
      compiledObsidianModule: compiled,
      masterPathNodes:
        publishToStudentPath && compiled.steppingStoneNodes.length > 0
          ? compiled.steppingStoneNodes
          : storeState.masterPathNodes,
      stickyNotes:
        publishToStudentPath && compiled.coachStickyNotes.length > 0
          ? [
              ...compiled.coachStickyNotes,
              ...storeState.stickyNotes.filter((n) => n.targetStudentId !== null),
            ]
          : storeState.stickyNotes,
    };
    emitChange();
    return compiled;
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

  saveSteppingStoneNodePackage(pkg: SteppingStoneNodePackage): void {
    const updatedPackages = {
      ...storeState.nodePackagesById,
      [pkg.nodeId]: pkg,
    };

    const existingIdx = storeState.masterPathNodes.findIndex(
      (n) => n.id === pkg.nodeId
    );

    const highYieldTag = `+${pkg.xpReward} XP (${pkg.xpMultiplierLabel})${
      pkg.rewardChestAfterNode !== 'none' ? ' • CHEST' : ''
    }`;

    const isOptionalViva = pkg.modularNodeType === 'optional_concept_viva';

    let updatedMasterNodes: MasterCurriculumPathNode[];
    if (existingIdx >= 0) {
      const existing = storeState.masterPathNodes[existingIdx]!;
      const updatedNode: MasterCurriculumPathNode = {
        ...existing,
        title: pkg.title,
        subtitle: pkg.coachPopoverTip,
        blockNumber: pkg.blockNumber,
        nodeType: isOptionalViva ? 'socratic_viva_boss' : existing.nodeType,
        vectorIconName: isOptionalViva ? 'mic-outline' : existing.vectorIconName,
        estimatedMinutes: pkg.estimatedMinutes,
        isSideQuest: pkg.isSideQuest,
        entranceHighYieldTag: highYieldTag,
      };
      updatedMasterNodes = [...storeState.masterPathNodes];
      updatedMasterNodes[existingIdx] = updatedNode;
    } else {
      const newNode: MasterCurriculumPathNode = {
        id: pkg.nodeId,
        gradeLevel: 'class_9',
        sequenceOrder: storeState.masterPathNodes.length + 1,
        blockNumber: pkg.blockNumber,
        nodeType: isOptionalViva ? 'socratic_viva_boss' : pkg.nodeType,
        title: pkg.title,
        subtitle: pkg.coachPopoverTip,
        entranceHighYieldTag: highYieldTag,
        estimatedMinutes: pkg.estimatedMinutes,
        targetRoute: '/(student)/study/index',
        unlockRule: 'prev_complete',
        vectorIconName: isOptionalViva ? 'mic-outline' : 'play-circle-outline',
        isSideQuest: pkg.isSideQuest,
      };
      updatedMasterNodes = [...storeState.masterPathNodes, newNode];
    }

    // Update or create the node's Coach Popover sticky note
    const stickyIdx = storeState.stickyNotes.findIndex(
      (s) => s.attachedToMasterNodeId === pkg.nodeId
    );
    let updatedStickyNotes = [...storeState.stickyNotes];
    if (stickyIdx >= 0) {
      const existingSticky = updatedStickyNotes[stickyIdx]!;
      updatedStickyNotes[stickyIdx] = {
        ...existingSticky,
        title: `Coach Tip: ${pkg.title}`,
        bodyText: pkg.coachPopoverTip,
      };
    } else {
      const newSticky: TeacherStickyNoteAttachment = {
        id: `sticky-auto-${pkg.nodeId}`,
        attachedToMasterNodeId: pkg.nodeId,
        targetGrade: 'all',
        targetStudentId: null,
        noteType: 'diagram_card',
        authorLabel: 'Adil Sir (Coach Popover)',
        title: `Coach Tip: ${pkg.title}`,
        bodyText: pkg.coachPopoverTip,
        diagramFormulaOrSvgText: null,
        audioDurationSeconds: null,
        audioTranscriptPreview: null,
        createdAt: new Date().toISOString().split('T')[0] ?? '2026-11-04',
      };
      updatedStickyNotes = [newSticky, ...updatedStickyNotes];
    }

    storeState = {
      ...storeState,
      nodePackagesById: updatedPackages,
      masterPathNodes: updatedMasterNodes,
      stickyNotes: updatedStickyNotes,
    };
    emitChange();
  },

  saveSteppingStoneNodePackageAtIndex(
    pkg: SteppingStoneNodePackage,
    insertAtIndex?: number
  ): void {
    const updatedPackages: Record<string, SteppingStoneNodePackage> = {
      ...(storeState.nodePackagesById ?? {}),
      [pkg.nodeId]: pkg,
    };

    const existingIdx = storeState.masterPathNodes.findIndex(
      (n) => n.id === pkg.nodeId
    );

    const mappedMasterNode: MasterCurriculumPathNode = {
      id: pkg.nodeId,
      gradeLevel: 'class_9',
      sequenceOrder:
        existingIdx >= 0
          ? existingIdx + 1
          : (insertAtIndex ?? storeState.masterPathNodes.length) + 1,
      blockNumber: pkg.blockNumber,
      nodeType:
        pkg.modularNodeType === 'optional_concept_viva'
          ? 'socratic_viva_boss'
          : pkg.nodeType,
      title: pkg.title,
      subtitle: pkg.coachPopoverTip,
      estimatedMinutes: pkg.estimatedMinutes,
      targetRoute: '/(student)/study/index',
      unlockRule: 'prev_complete',
      vectorIconName:
        pkg.modularNodeType === 'video_takeaway'
          ? 'videocam-outline'
          : pkg.modularNodeType === 'student_mindmap_builder'
          ? 'git-network-outline'
          : pkg.modularNodeType === 'optional_concept_viva'
          ? 'mic-outline'
          : pkg.modularNodeType === 'procedure_cloze_occlusion'
          ? 'extension-puzzle-outline'
          : pkg.modularNodeType === 'tap_reveal_table'
          ? 'grid-outline'
          : pkg.modularNodeType === 'swipeable_carousel'
          ? 'images-outline'
          : pkg.modularNodeType === 'pre_video_agenda'
          ? 'list-outline'
          : 'analytics-outline',
      isSideQuest: pkg.isSideQuest,
      entranceHighYieldTag: `+${pkg.xpReward} XP (${pkg.xpMultiplierLabel})${
        pkg.rewardChestAfterNode !== 'none' ? ' • CHEST' : ''
      }`,
    };

    let nextMasterNodes: MasterCurriculumPathNode[];
    if (existingIdx >= 0) {
      nextMasterNodes = storeState.masterPathNodes.map((n, idx) =>
        idx === existingIdx ? mappedMasterNode : n
      );
    } else if (
      typeof insertAtIndex === 'number' &&
      insertAtIndex >= 0 &&
      insertAtIndex <= storeState.masterPathNodes.length
    ) {
      nextMasterNodes = [
        ...storeState.masterPathNodes.slice(0, insertAtIndex),
        mappedMasterNode,
        ...storeState.masterPathNodes.slice(insertAtIndex),
      ];
    } else {
      nextMasterNodes = [...storeState.masterPathNodes, mappedMasterNode];
    }

    const renumbered = nextMasterNodes.map((item, idx) => ({
      ...item,
      sequenceOrder: idx + 1,
    }));

    storeState = {
      ...storeState,
      nodePackagesById: updatedPackages,
      masterPathNodes: renumbered,
    };
    emitChange();
  },

  insertThreeNodeVideoTrilogyAtIndex(
    insertAtIndex: number,
    topicBaseTitle: string
  ): string[] {
    const baseSlug = Date.now();
    const id1 = `node-trilogy-agenda-${baseSlug}-1`;
    const id2 = `node-trilogy-video-${baseSlug}-2`;
    const id3 = `node-trilogy-summary-${baseSlug}-3`;

    const pkg1: SteppingStoneNodePackage = {
      ...parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        id1,
        `1/3 Pre-Video Agenda: ${topicBaseTitle}`
      ),
      modularNodeType: 'pre_video_agenda',
      estimatedMinutes: 6,
      xpReward: 15,
      xpMultiplierLabel: '1x',
      coachPopoverTip: `Review prerequisites and roadmap before watching ${topicBaseTitle}.`,
      customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      isCustomHtmlUploaded: false,
    };

    const pkg2: SteppingStoneNodePackage = {
      ...parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        id2,
        `2/3 Video + 10-MCQ Loop: ${topicBaseTitle}`
      ),
      modularNodeType: 'video_takeaway',
      estimatedMinutes: 15,
      xpReward: 40,
      xpMultiplierLabel: '2x',
      rewardChestAfterNode: 'shortcut_card',
      coachPopoverTip: `Watch the lecture and clear all 10 shuffled MCQs to unlock the summary!`,
      customHtmlDocument: HTML_PRESET_VIDEO_SHUFFLED_10_MCQ,
      isCustomHtmlUploaded: false,
    };

    const pkg3: SteppingStoneNodePackage = {
      ...parseSingleNodeMarkdownIntoLegoBlocks(
        DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
        id3,
        `3/3 Summary & Slides: ${topicBaseTitle}`
      ),
      modularNodeType: 'swipeable_carousel',
      estimatedMinutes: 8,
      xpReward: 25,
      xpMultiplierLabel: '1.5x',
      coachPopoverTip: `Swipe through the key formulas and Spot-the-Broken-Step slides.`,
      customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      isCustomHtmlUploaded: false,
    };

    solvmateLiveActions.saveSteppingStoneNodePackageAtIndex(pkg1, insertAtIndex);
    solvmateLiveActions.saveSteppingStoneNodePackageAtIndex(
      pkg2,
      insertAtIndex + 1
    );
    solvmateLiveActions.saveSteppingStoneNodePackageAtIndex(
      pkg3,
      insertAtIndex + 2
    );

    return [id1, id2, id3];
  },

  duplicateSteppingStoneNode(sourceNodeId: string): string | null {
    const idx = storeState.masterPathNodes.findIndex(
      (n) => n.id === sourceNodeId
    );
    if (idx < 0) return null;
    const sourceNode = storeState.masterPathNodes[idx];
    const sourcePkg = storeState.nodePackagesById?.[sourceNodeId];
    const newId = `node-clone-${Date.now()}`;

    const clonedPkg: SteppingStoneNodePackage = sourcePkg
      ? {
          ...sourcePkg,
          nodeId: newId,
          title: `${sourcePkg.title} (Copy)`,
        }
      : {
          ...parseSingleNodeMarkdownIntoLegoBlocks(
            DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
            newId,
            `${sourceNode?.title ?? 'Node'} (Copy)`
          ),
          customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
        };

    solvmateLiveActions.saveSteppingStoneNodePackageAtIndex(
      clonedPkg,
      idx + 1
    );
    return newId;
  },

  deleteMasterPathNode(nodeId: string): void {
    if (storeState.masterPathNodes.length <= 1) {
      return;
    }
    const filtered = storeState.masterPathNodes.filter((n) => n.id !== nodeId);
    const resequenced = filtered.map((n, idx) => ({
      ...n,
      sequenceOrder: idx + 1,
    }));
    storeState = {
      ...storeState,
      masterPathNodes: resequenced,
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

  claimStudentRewardChest(
    studentId: string,
    nodeId: string,
    chestType: NodeRewardChestType
  ): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    const alreadyClaimed = student.claimedRewardChestNodeIds ?? [];
    if (alreadyClaimed.includes(nodeId)) return;

    const nextDebt =
      chestType === 'debt_waiver_15m'
        ? Math.max(0, student.accumulatedDebtMinutes - 15)
        : student.accumulatedDebtMinutes;

    const nextStreak =
      chestType === 'streak_freeze_shield'
        ? student.streakDays + 1
        : student.streakDays;

    const nextXp = (student.earnedXpToday ?? 120) + 50;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          accumulatedDebtMinutes: nextDebt,
          streakDays: nextStreak,
          earnedXpToday: nextXp,
          claimedRewardChestNodeIds: [...alreadyClaimed, nodeId],
        },
      },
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

    const pkg = storeState.nodePackagesById?.[nodeId];
    const baseXp = pkg?.xpReward ?? 25;
    const mult =
      pkg?.xpMultiplierLabel === '2x'
        ? 2
        : pkg?.xpMultiplierLabel === '1.5x'
        ? 1.5
        : 1;
    const gainedXp = Math.round(baseXp * mult);
    const nextEarnedXp = (student.earnedXpToday ?? 120) + gainedXp;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          completedMasterNodeIds: updatedCompleted,
          resumeMasterNodeId: nextUnfinished?.id ?? nodeId,
          earnedXpToday: nextEarnedXp,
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

  recordOpeningVivaSessionOutcome(
    studentId: string,
    summary: VivaSessionOutcomeSummary
  ): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    const currentXp = student.earnedXpToday ?? 0;
    const updatedStudent: LiveStudentTelemetryRecord = {
      ...student,
      openingVivaCompletedToday: true,
      vivaCarryoverUnaskedQueue: summary.unaskedTimedOutCarryoverQuestions,
      fsrsDueCardsCount:
        summary.failedQuestionsToFsrs.length +
        summary.unaskedTimedOutCarryoverQuestions.length,
      earnedXpToday: currentXp + 35,
    };

    const existingCaseFile = storeState.deepTutorCaseFilesById[student.studentId];
    let updatedCaseFiles = storeState.deepTutorCaseFilesById;
    if (existingCaseFile) {
      const updatedWeaknesses = { ...existingCaseFile.weaknessInventory };
      for (const failed of summary.failedQuestionsToFsrs) {
        const wkId = failed.linkedWeaknessId || `wk-${failed.id}`;
        const existingWk = updatedWeaknesses[wkId];
        if (existingWk) {
          updatedWeaknesses[wkId] = {
            ...existingWk,
            status: 'ACTIVE',
            occurrencesInWeek: existingWk.occurrencesInWeek + 1,
            consecutiveCorrect: 0,
          };
        } else {
          updatedWeaknesses[wkId] = {
            weaknessId: wkId,
            conceptId: failed.conceptTitle,
            title: failed.conceptTitle,
            misconceptionRuleDescription: failed.explanationSummary,
            remediationDirective: failed.explanationSummary,
            status: 'ACTIVE',
            severityScore: 0.8,
            occurrencesInWeek: 1,
            consecutiveCorrect: 0,
            PrerequisiteCulpritId: null,
          };
        }
      }

      updatedCaseFiles = {
        ...storeState.deepTutorCaseFilesById,
        [student.studentId]: {
          ...existingCaseFile,
          fsrsMemoryMap: summary.updatedFsrsMemoryMap,
          weaknessInventory: updatedWeaknesses,
        },
      };
    }

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: updatedStudent,
      },
      deepTutorCaseFilesById: updatedCaseFiles,
    };
    emitChange();
  },

  simulateNextDayVivaGateRollover(studentId: string): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    // Collect titles of completed nodes or fallback
    const completedTitles = student.completedMasterNodeIds
      .map((id) => storeState.masterPathNodes.find((n) => n.id === id)?.title)
      .filter((t): t is string => Boolean(t));

    const yestTitles =
      completedTitles.length > 0
        ? completedTitles
        : [
            'Inclined Plane Weight Resolution (mg sin θ)',
            'Net Force & Opposing Kinetic Friction',
          ];

    const updatedStudent: LiveStudentTelemetryRecord = {
      ...student,
      openingVivaCompletedToday: false,
      yesterdayCompletedNodeTitles: yestTitles,
    };

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: updatedStudent,
      },
    };
    emitChange();
  },

  /**
   * 14-Hour Weekly Flight Recorder: logs every micro-action into the student's isolated
   * DeepTutor Case File and updates 2PL IRT ability & Bayesian Modality scores.
   */
  recordStudentMicroTelemetryEvent(
    event: Omit<StudentMicroTelemetryEvent, 'eventId' | 'timestampIso'>
  ): void {
    const caseFile = storeState.deepTutorCaseFilesById[event.studentId];
    if (!caseFile) return;

    const fullEvent: StudentMicroTelemetryEvent = {
      ...event,
      eventId: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestampIso: new Date().toISOString(),
    };

    const irtUpdate = update2PlIrtGlicko2Ability({
      priorTheta: caseFile.abilityTheta,
      priorSigmaTheta: caseFile.sigmaTheta,
      itemDifficultyB: 0.0,
      itemDiscriminationA: 1.15,
      succeeded: event.succeeded,
      assistedInCycle: event.assistedInCycle,
      responseLatencySec: event.responseLatencySec,
    });

    const modRec = caseFile.modalityRecords[event.modalityUsed];
    const nextAttempts = (modRec?.attempts ?? 0) + 1;
    const nextSuccesses =
      (modRec?.successes ?? 0) + (event.succeeded ? 1 : 0);
    const nextModalityRecords = {
      ...caseFile.modalityRecords,
      [event.modalityUsed]: {
        modality: event.modalityUsed,
        attempts: nextAttempts,
        successes: nextSuccesses,
        bayesianSuccessRate: Number(
          ((nextSuccesses + 1) / (nextAttempts + 2)).toFixed(2)
        ),
      },
    };

    storeState = {
      ...storeState,
      deepTutorCaseFilesById: {
        ...storeState.deepTutorCaseFilesById,
        [event.studentId]: {
          ...caseFile,
          abilityTheta: irtUpdate.posteriorTheta,
          sigmaTheta: irtUpdate.posteriorSigmaTheta,
          modalityRecords: nextModalityRecords,
          weeklyFlightRecorderEvents: [
            fullEvent,
            ...caseFile.weeklyFlightRecorderEvents,
          ],
        },
      },
    };
    emitChange();
  },

  lockStudentPreferredModality(
    studentId: string,
    modality: DeepTutorLearningModality,
    locked: boolean
  ): void {
    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    if (!caseFile) return;

    storeState = {
      ...storeState,
      deepTutorCaseFilesById: {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          preferredModality: modality,
          isModalityLockedByTeacher: locked,
        },
      },
    };
    emitChange();
  },

  /**
   * Runs the 14-Hour Weekly DeepTutor Audit for a student (or all 5 students)
   * using the deterministic math core + optional Teacher Laptop API Key.
   */
  async runWeeklyDeepTutorStudentAudit(
    studentId: string
  ): Promise<WeeklyDeepTutorAuditPrescription | null> {
    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    if (!caseFile) return null;

    const basePrescription = buildWeeklyDeepTutorAuditReport({
      caseFile,
      masterPathNodes: storeState.masterPathNodes,
      irtQuestions: storeState.compiledObsidianModule.irtQuestions,
    });

    const finalPrescription = await runOneClickApiEnhancedWeeklyAudit({
      basePrescription,
      provider: storeState.teacherAiConfig.provider,
      apiKey: storeState.teacherAiConfig.apiKey,
    });

    storeState = {
      ...storeState,
      deepTutorCaseFilesById: {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          latestWeeklyAuditReport: finalPrescription,
        },
      },
    };
    emitChange();
    return finalPrescription;
  },

  /**
   * 1-Click Teacher Action: Injects the Weekly DeepTutor Audit's custom remediation
   * stepping stones and personal coach notes directly into that student's path.
   */
  applyWeeklyAuditPrescriptionToStudentPath(studentId: string): void {
    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    const report = caseFile?.latestWeeklyAuditReport;
    if (!caseFile || !report) return;

    storeState = {
      ...storeState,
      stickyNotes: [
        ...report.recommendedPersonalStickyNotes,
        ...storeState.stickyNotes,
      ],
      deepTutorCaseFilesById: {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          customInjectedPathNodes: report.recommendedCustomPathNodes,
          latestWeeklyAuditReport: {
            ...report,
            isAppliedToStudentPath: true,
          },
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

  recordStudentMindMapSubmission(
    studentId: string,
    payload: HtmlMindMapSubmissionPayload
  ): void {
    const record: StoredMindMapSubmissionRecord = {
      ...payload,
      submissionId: `mm-${Date.now()}`,
      studentId,
      submittedAtIso: new Date().toISOString(),
    };
    const existingSubmissions =
      storeState.mindMapSubmissionsByStudentId?.[studentId] ?? [];
    const nextSubmissions = [record, ...existingSubmissions];

    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    const student = storeState.studentsById[studentId];
    const days: Array<'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'> = [
      'Sun',
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ];
    const todayLabel = days[new Date().getDay()];

    const fullEvent: StudentMicroTelemetryEvent = {
      eventId: `ev-mm-${Date.now()}`,
      studentId,
      dayOfWeekLabel: todayLabel,
      timestampIso: new Date().toISOString(),
      eventType: 'step_fading_checkpoint',
      conceptId: payload.topicTitle,
      questionId: 'mindmap_submission',
      selectedOptionKey: payload.modeUsed,
      succeeded: payload.forgottenWikiLinks.length === 0,
      responseLatencySec: 45,
      assistedInCycle: payload.modeUsed !== 'blank_canvas',
      triggeredWeaknessId: payload.forgottenWikiLinks[0] ?? null,
      modalityUsed: caseFile?.preferredModality ?? 'VISUAL_GEOMETRIC',
      notesSummary: `Mind-map submitted (${payload.nodes.length} nodes, ${payload.edges.length} edges). Missing: ${payload.forgottenWikiLinks.join(', ') || 'None'}`,
    };

    let nextCaseFiles = storeState.deepTutorCaseFilesById;
    if (caseFile) {
      const updatedWeakness = { ...caseFile.weaknessInventory };
      for (const concept of payload.forgottenWikiLinks) {
        const slug = concept.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        const existing = updatedWeakness[slug];
        updatedWeakness[slug] = {
          weaknessId: slug,
          conceptId: slug,
          title: concept,
          misconceptionRuleDescription: `Forgotten during cause-and-effect mind mapping: ${concept}`,
          remediationDirective: `Prioritize explicit definition and directional arrow checks for ${concept}.`,
          status: 'ACTIVE',
          severityScore: 0.85,
          occurrencesInWeek: (existing?.occurrencesInWeek ?? 0) + 1,
          consecutiveCorrect: 0,
          PrerequisiteCulpritId: null,
        };
      }

      nextCaseFiles = {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          weaknessInventory: updatedWeakness,
          weeklyFlightRecorderEvents: [
            fullEvent,
            ...caseFile.weeklyFlightRecorderEvents,
          ],
        },
      };
    }

    let nextStudents = storeState.studentsById;
    if (student) {
      nextStudents = {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          fsrsDueCardsCount:
            student.fsrsDueCardsCount + payload.forgottenWikiLinks.length,
        },
      };
    }

    storeState = {
      ...storeState,
      studentsById: nextStudents,
      deepTutorCaseFilesById: nextCaseFiles,
      mindMapSubmissionsByStudentId: {
        ...storeState.mindMapSubmissionsByStudentId,
        [studentId]: nextSubmissions,
      },
    };
    emitChange();
  },

  recordVideoDiagnosticSummary(
    studentId: string,
    payload: HtmlVideoDiagnosticSummaryPayload
  ): void {
    const record: StoredVideoDiagnosticRecord = {
      ...payload,
      diagnosticId: `diag-${Date.now()}`,
      studentId,
      recordedAtIso: new Date().toISOString(),
    };
    const existingDiags =
      storeState.videoDiagnosticsByStudentId?.[studentId] ?? [];
    const nextDiags = [record, ...existingDiags];

    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    const student = storeState.studentsById[studentId];

    let nextCaseFiles = storeState.deepTutorCaseFilesById;
    if (caseFile) {
      const updatedWeakness = { ...caseFile.weaknessInventory };
      for (const concept of payload.weakConceptsOnFirstTry) {
        const slug = concept.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        const existing = updatedWeakness[slug];
        updatedWeakness[slug] = {
          weaknessId: slug,
          conceptId: slug,
          title: concept,
          misconceptionRuleDescription: `Missed on first try during Video 10-MCQ Mastery Deck: ${concept}`,
          remediationDirective: `Revisit timestamped video segment and test rapid recall for ${concept}.`,
          status: 'ACTIVE',
          severityScore: 0.75,
          occurrencesInWeek: (existing?.occurrencesInWeek ?? 0) + 1,
          consecutiveCorrect: 0,
          PrerequisiteCulpritId: null,
        };
      }

      nextCaseFiles = {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          weaknessInventory: updatedWeakness,
        },
      };
    }

    let nextStudents = storeState.studentsById;
    if (student) {
      nextStudents = {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          fsrsDueCardsCount:
            student.fsrsDueCardsCount + payload.weakConceptsOnFirstTry.length,
        },
      };
    }

    storeState = {
      ...storeState,
      studentsById: nextStudents,
      deepTutorCaseFilesById: nextCaseFiles,
      videoDiagnosticsByStudentId: {
        ...storeState.videoDiagnosticsByStudentId,
        [studentId]: nextDiags,
      },
    };
    emitChange();
  },

  injectCustomRepairNodeForConcept(
    studentId: string,
    conceptTitle: string
  ): void {
    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    if (!caseFile) return;

    const student = storeState.studentsById[studentId];
    const newNodeId = `node-repair-${Date.now()}`;
    const repairNode: MasterCurriculumPathNode = {
      id: newNodeId,
      gradeLevel: student?.gradeLevel ?? 'class_9',
      sequenceOrder: (caseFile.customInjectedPathNodes?.length ?? 0) + 10,
      blockNumber: 3,
      nodeType: 'weakness_chameleon',
      title: `Repair: ${conceptTitle}`,
      subtitle: `Custom Teacher Adaptive Micro-Lesson for ${conceptTitle}`,
      entranceHighYieldTag: 'Adaptive Repair',
      estimatedMinutes: 8,
      targetRoute: '/(student)/curriculum/lesson-unit',
      unlockRule: 'prev_complete',
      vectorIconName: 'fitness-outline',
      isSideQuest: true,
    };

    storeState = {
      ...storeState,
      deepTutorCaseFilesById: {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          customInjectedPathNodes: [
            ...(caseFile.customInjectedPathNodes ?? []),
            repairNode,
          ],
        },
      },
    };
    emitChange();
  },

  setStudioActiveDomain(domainId: SolvmateCourseDomainId): void {
    const prevDomain = storeState.activeStudioDomainId ?? 'igcse_curriculum';
    const updatedVaults: Partial<
      Record<SolvmateCourseDomainId, MasterCurriculumPathNode[]>
    > = {
      ...(storeState.domainPathNodesById ?? {}),
      [prevDomain]: [...storeState.masterPathNodes],
    };

    const targetNodes =
      updatedVaults[domainId] ??
      (domainId === 'igcse_curriculum'
        ? [...DEFAULT_CLASS_9_MASTER_PATH]
        : [
            {
              id: `node-${domainId}-intro-1`,
              gradeLevel: 'class_9',
              sequenceOrder: 1,
              blockNumber: 1,
              nodeType: 'how_to_learn_skill',
              title: `${domainId.replace(/_/g, ' ').toUpperCase()} Foundation`,
              subtitle: 'Core Concept Active Recall & Diagnostic Checks',
              entranceHighYieldTag: 'FOUNDATION',
              estimatedMinutes: 10,
              targetRoute: '/(student)/study/index',
              unlockRule: 'prev_complete',
              vectorIconName: 'bulb-outline',
              isSideQuest: false,
            },
          ]);

    storeState = {
      ...storeState,
      activeStudioDomainId: domainId,
      domainPathNodesById: updatedVaults,
      masterPathNodes: targetNodes,
    };
    emitChange();
  },

  authorizeStudentCourseAndTier(
    studentId: string,
    domainId: SolvmateCourseDomainId,
    tier: StudentMembershipTier,
    isAuthorized: boolean
  ): void {
    const student = storeState.studentsById[studentId];
    if (!student) return;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          authorizedDomainId: domainId,
          membershipTier: tier,
          isCourseAuthorizedByTeacher: isAuthorized,
        },
      },
    };
    emitChange();
  },

  updateStudentDailyTargetMinutes(
    studentId: string,
    newMinutes: number
  ): { appliedImmediately: boolean; message: string } {
    const student = storeState.studentsById[studentId];
    const clamped = Math.max(60, Math.min(180, newMinutes));
    const currentTarget = student?.dailyTargetMinutes ?? 120;

    if (!student) {
      return {
        appliedImmediately: false,
        message: 'Student record not found',
      };
    }

    if (clamped >= currentTarget) {
      storeState = {
        ...storeState,
        studentsById: {
          ...storeState.studentsById,
          [studentId]: {
            ...student,
            dailyTargetMinutes: clamped,
            nextDayPendingTargetMinutes: null,
          },
        },
      };
      emitChange();
      return {
        appliedImmediately: true,
        message: `Target increased to ${clamped}m immediately for today's session!`,
      };
    }

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          nextDayPendingTargetMinutes: clamped,
        },
      },
    };
    emitChange();
    return {
      appliedImmediately: false,
      message: `Next-Day Effective Rule: Time reduction to ${clamped} mins saved for tomorrow's session so today's consistency stays protected!`,
    };
  },

  setStudentPathAutomationMode(
    studentId: string,
    mode: PathAutomationMode
  ): void {
    const student = storeState.studentsById[studentId];
    if (!student) return;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          pathAutomationMode: mode,
        },
      },
    };
    emitChange();
  },

  approveCrossCategoryICanStudyInjection(studentId: string): void {
    const student = storeState.studentsById[studentId];
    if (!student || !student.pendingCrossCategoryRecommendation) return;

    const updatedStudent: LiveStudentTelemetryRecord = {
      ...student,
      pendingCrossCategoryRecommendation: {
        ...student.pendingCrossCategoryRecommendation,
        approvedByTeacher: true,
      },
    };

    const caseFile = storeState.deepTutorCaseFilesById[studentId];
    let updatedCaseFiles = storeState.deepTutorCaseFilesById;
    let updatedPackages = storeState.nodePackagesById ?? {};

    const injectedNodeId = `node-injected-icanstudy-${Date.now()}`;
    const injectedTitle =
      student.pendingCrossCategoryRecommendation.recommendedNodeTitle;

    const injectedNode: MasterCurriculumPathNode = {
      id: injectedNodeId,
      gradeLevel: student.gradeLevel,
      sequenceOrder: 1,
      blockNumber: 1,
      nodeType: 'how_to_learn_skill',
      title: injectedTitle,
      subtitle: 'Meta-Learning Habit: Stop Guessing & 3-Step Feynman Check',
      entranceHighYieldTag: 'TEACHER-APPROVED • I CAN STUDY',
      estimatedMinutes: 8,
      targetRoute: '/(student)/study/index',
      unlockRule: 'prev_complete',
      vectorIconName: 'bulb-outline',
      isSideQuest: false,
    };

    if (caseFile) {
      updatedCaseFiles = {
        ...storeState.deepTutorCaseFilesById,
        [studentId]: {
          ...caseFile,
          customInjectedPathNodes: [
            injectedNode,
            ...caseFile.customInjectedPathNodes,
          ],
        },
      };
    }

    const injectedPkg: SteppingStoneNodePackage = {
      nodeId: injectedNodeId,
      title: injectedTitle,
      subtitle: injectedNode.subtitle,
      blockNumber: 1,
      nodeType: 'how_to_learn_skill',
      modularNodeType: 'pre_video_agenda',
      estimatedMinutes: 8,
      xpReward: 30,
      xpMultiplierLabel: '1.5x',
      rewardChestAfterNode: 'none',
      isSideQuest: false,
      coachPopoverTip:
        'Teacher-approved meta-learning lesson to overcome guessing habits.',
      wikiLinks: ['Feynman Technique', 'Anti-Guessing'],
      rawNodeMarkdown: `# ${injectedTitle}\n\nApply the 3-step Feynman check before answering!`,
      customHtmlDocument: DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
      isCustomHtmlUploaded: true,
      legoBlocks: [],
    };

    updatedPackages = {
      ...updatedPackages,
      [injectedNodeId]: injectedPkg,
    };

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: updatedStudent,
      },
      deepTutorCaseFilesById: updatedCaseFiles,
      nodePackagesById: updatedPackages,
    };
    emitChange();
  },

  dismissCrossCategoryRecommendation(studentId: string): void {
    const student = storeState.studentsById[studentId];
    if (!student) return;

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: {
          ...student,
          pendingCrossCategoryRecommendation: null,
        },
      },
    };
    emitChange();
  },

  recordCareerPulseChoice(
    studentId: string,
    stream: 'engineering' | 'medical' | 'software'
  ): void {
    const student =
      storeState.studentsById[studentId] ??
      storeState.studentsById['demo-student-aarav'];
    if (!student) return;

    const currentScores = student.careerFitScores ?? {
      engineering: 40,
      medical: 30,
      software: 30,
    };

    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [student.studentId]: {
          ...student,
          careerFitScores: {
            ...currentScores,
            [stream]: currentScores[stream] + 8,
          },
        },
      },
    };
    emitChange();
  },

  setWorkspacePersona(
    role: 'super_admin' | 'course_teacher',
    teacherId?: string
  ): void {
    storeState = {
      ...storeState,
      activePersonaRole: role,
      activeTeacherId:
        teacherId !== undefined
          ? teacherId
          : role === 'course_teacher'
          ? storeState.activeTeacherId ?? 'teacher-b-plusone'
          : null,
    };
    emitChange();
  },

  setAdminSelectedDomain(
    domainId: SolvmateCourseDomainId | null,
    enableDesignerOverride?: boolean
  ): void {
    storeState = {
      ...storeState,
      adminSelectedDomainId: domainId,
      adminDesignerOverrideEnabled:
        enableDesignerOverride !== undefined
          ? enableDesignerOverride
          : storeState.adminDesignerOverrideEnabled,
    };
    emitChange();
  },

  createEducationalTrack(
    title: string,
    shortBadge: string,
    description: string
  ): string {
    const rawId = `track_${Date.now()}`;
    const newDomain: SolvmateCourseDomainMeta = {
      domainId: rawId,
      title: title.trim(),
      shortBadge: shortBadge.trim().toUpperCase() || 'TRACK',
      description: description.trim(),
    };
    const defaultNode: MasterCurriculumPathNode = {
      id: `node-${rawId}-1`,
      gradeLevel: 'class_9',
      sequenceOrder: 1,
      blockNumber: 1,
      nodeType: 'concept_video_bite',
      title: `Welcome to ${title}`,
      subtitle: 'Foundational Diagnostic & Core Principles',
      entranceHighYieldTag: 'Core Milestone',
      estimatedMinutes: 10,
      targetRoute: '/(student)/curriculum/lesson-unit',
      unlockRule: 'prev_complete',
      vectorIconName: 'bulb-outline',
      isSideQuest: false,
    };
    storeState = {
      ...storeState,
      customDomains: [...(storeState.customDomains ?? []), newDomain],
      domainPathNodesById: {
        ...storeState.domainPathNodesById,
        [rawId]: [defaultNode],
      },
    };
    emitChange();
    return rawId;
  },

  assignOrCreateCourseTeacher(
    fullName: string,
    email: string,
    domainId: SolvmateCourseDomainId
  ): string {
    const teacherId = `teacher-${Date.now()}`;
    const newTeacher: CourseTeacherProfile = {
      teacherId,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      assignedDomainId: domainId,
    };
    storeState = {
      ...storeState,
      teachersById: {
        ...storeState.teachersById,
        [teacherId]: newTeacher,
      },
    };
    emitChange();
    return teacherId;
  },

  removeCourseTeacher(teacherId: string): void {
    const updated = { ...storeState.teachersById };
    delete updated[teacherId];
    storeState = {
      ...storeState,
      teachersById: updated,
      activeTeacherId:
        storeState.activeTeacherId === teacherId ? null : storeState.activeTeacherId,
    };
    emitChange();
  },

  enrollNewStudentInTrack(
    fullName: string,
    domainId: SolvmateCourseDomainId,
    membershipTier: StudentMembershipTier = 'vip_voice'
  ): string {
    const studentId = `student-${Date.now()}`;
    const newStudent: LiveStudentTelemetryRecord = {
      studentId,
      fullName: fullName.trim(),
      gradeLevel: 'class_9',
      planTier: 'premium',
      parentName: 'Parent',
      parentPhoneWhatsapp: '919876543210',
      streakDays: 1,
      inAppSecondsToday: 0,
      effectiveSecondsToday: 0,
      elapsedSecondsInCurrentBlock: 0,
      completedBlocksToday: 0,
      tabSwitchDistractionCount: 0,
      isWindowCurrentlyFocused: true,
      effectivenessGrade: 'S',
      sGradesCount: 0,
      accumulatedDebtMinutes: 0,
      debtRepaymentMode: 'plus_10_daily',
      consecutiveAbsentDays: 0,
      isFrozenBySixHourDebt: false,
      debtLockReason: null,
      unlockRequestedByStudent: false,
      adminUnlockResolution: null,
      resumeMasterNodeId: 'node-block1-1',
      completedMasterNodeIds: [],
      topWeakestConcept: 'New Enrollment Baseline',
      secondWeakConcept: 'Foundation Principles',
      fsrsDueCardsCount: 0,
      recommendedStreamAfter10th: 'Exploratory General Track',
      latestVivaEvaluation: null,
      earnedXpToday: 0,
      claimedRewardChestNodeIds: [],
      openingVivaCompletedToday: true,
      yesterdayCompletedNodeTitles: [],
      vivaCarryoverUnaskedQueue: [],
      dailyTargetMinutes: 90,
      authorizedDomainId: domainId,
      isCourseAuthorizedByTeacher: true,
      membershipTier,
      streakFreezeShieldsCount: 2,
      latestEffectivenessGrade: 'S',
      nextDayPendingTargetMinutes: null,
      pathAutomationMode: 'copilot_approval',
      careerFitScores: { engineering: 40, medical: 30, software: 30 },
      pendingCrossCategoryRecommendation: null,
    };
    storeState = {
      ...storeState,
      studentsById: {
        ...storeState.studentsById,
        [studentId]: newStudent,
      },
    };
    emitChange();
    return studentId;
  },

  resetToFreshCleanSlate(): void {
    AsyncStorage.removeItem(LIVE_STORE_STORAGE_KEY).catch(() => {});
    storeState = {
      Hydrated: true,
      globalFounderAnnouncement:
        'Unit 1 Focus: Complete Block 2 Clone Arena in the 85% Optimal Zone today for +150 S-Grade Points!',
      masterPathNodes: [...DEFAULT_CLASS_9_MASTER_PATH],
      stickyNotes: [...DEFAULT_TEACHER_STICKY_NOTES],
      studentsById: { ...INITIAL_STUDENTS_BY_ID },
      compiledObsidianModule: INITIAL_COMPILED_OBSIDIAN,
      deepTutorCaseFilesById: createInitialStudentDeepTutorCaseFiles(),
      teacherAiConfig: {
        provider: 'gemini',
        apiKey: '',
      },
      nodePackagesById: createInitialNodePackages(),
      mindMapSubmissionsByStudentId: { ...INITIAL_MIND_MAP_SUBMISSIONS },
      videoDiagnosticsByStudentId: { ...INITIAL_VIDEO_DIAGNOSTICS },
      activeStudioDomainId: 'igcse_curriculum',
      domainPathNodesById: {
        igcse_curriculum: [...DEFAULT_CLASS_9_MASTER_PATH],
        syllabus_plus_one: [
          {
            id: 'node-plusone-1',
            gradeLevel: 'class_11',
            sequenceOrder: 1,
            blockNumber: 1,
            nodeType: 'concept_video_bite',
            title: '1D Kinematics & Instantaneous Velocity',
            subtitle: 'Differential calculus & position-time derivatives',
            entranceHighYieldTag: 'Calculus Motion',
            estimatedMinutes: 12,
            targetRoute: '/(student)/curriculum/lesson-unit',
            unlockRule: 'prev_complete',
            vectorIconName: 'flash-outline',
            isSideQuest: false,
          },
          {
            id: 'node-plusone-2',
            gradeLevel: 'class_11',
            sequenceOrder: 2,
            blockNumber: 1,
            nodeType: 'interactive_html_note',
            title: "Newton's 2nd Law on Inclined Plane",
            subtitle: 'Free body vector resolution and friction limits',
            entranceHighYieldTag: 'Vector Dynamics',
            estimatedMinutes: 14,
            targetRoute: '/(student)/curriculum/lesson-unit',
            unlockRule: 'prev_complete',
            vectorIconName: 'flash-outline',
            isSideQuest: false,
          },
        ],
        how_to_learn: [
          {
            id: 'node-learn-1',
            gradeLevel: 'class_9',
            sequenceOrder: 1,
            blockNumber: 1,
            nodeType: 'chapter_3d_mindmap',
            title: 'The Feynman Technique & Child Explanation',
            subtitle: 'Explain complex concepts in simple words without jargon',
            entranceHighYieldTag: 'Feynman Model',
            estimatedMinutes: 10,
            targetRoute: '/(student)/curriculum/lesson-unit',
            unlockRule: 'prev_complete',
            vectorIconName: 'git-network-outline',
            isSideQuest: false,
          },
          {
            id: 'node-learn-2',
            gradeLevel: 'class_9',
            sequenceOrder: 2,
            blockNumber: 1,
            nodeType: 'worked_example_fading',
            title: 'Active Recall Spacing & Leitner Retrieval',
            subtitle: 'Desirable difficulty and optimal retention curves',
            entranceHighYieldTag: 'Spaced Recall',
            estimatedMinutes: 10,
            targetRoute: '/(student)/curriculum/lesson-unit',
            unlockRule: 'prev_complete',
            vectorIconName: 'hourglass-outline',
            isSideQuest: false,
          },
        ],
      },
      activePersonaRole: 'super_admin',
      activeTeacherId: 'teacher-b-plusone',
      adminSelectedDomainId: null,
      adminDesignerOverrideEnabled: false,
      teachersById: {
        'teacher-b-plusone': {
          teacherId: 'teacher-b-plusone',
          fullName: 'Dr. Savitha Sharma (+1 Science)',
          email: 'savitha.sharma@solvmate.app',
          assignedDomainId: 'syllabus_plus_one',
        },
        'teacher-a-igcse': {
          teacherId: 'teacher-a-igcse',
          fullName: 'Adil K.P. (IGCSE)',
          email: 'adhilkp3778@gmail.com',
          assignedDomainId: 'igcse_curriculum',
        },
      },
      customDomains: [],
    };
    emitChange();
  },
};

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
