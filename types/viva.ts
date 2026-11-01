// File: types/viva.ts

export enum CallStatus {
  INACTIVE = 'INACTIVE',
  CONNECTING = 'CONNECTING',
  ACTIVE = 'ACTIVE',
  FINISHED = 'FINISHED',
}

export type VivaPlanTier = 'normal' | 'standard' | 'premium';

export type ExamAmbition = 'NEET' | 'JEE' | 'OLYMPIAD';

export type ConceptMasteryStatus =
  | 'not_assessed'
  | 'learning_in_progress'
  | 'needs_reinforcement'
  | 'provisional_mastery'
  | 'retained_mastery';

export interface VivaTranscriptMessage {
  role: 'user' | 'system' | 'assistant';
  content: string;
  timestamp: number;
  conceptId?: string;
}

export interface StudiedTopicInput {
  conceptId: string;
  conceptTitle: string;
  chapterId: string;
  coreFormulaOrLaw: string;
  diagnosedAmberCrack: string | null;
  analogyNote: string;
}

export interface VivaConceptAnchor {
  conceptId: string;
  conceptTitle: string;
  chapterId: string;
  coreFormulaOrLaw: string;
  requiredKeywords: readonly [string, string, string]; // 3-zone anchor for $0 fallback
  diagnosedAmberCrack: string | null; // From 30x Clone Distractor Crack
  crossChapterAnalogy: string; // From Stage 4 Eagle-Eye Analogy
  socraticLayer1Prompt: string; // Direct Recall
  socraticLayer2Prompt: string; // Why/What-If Edge Case
  socraticLayer3Prompt: string; // Misconception Trap Check
}

export interface VivaSessionRecord {
  id: string;
  studentId: string;
  grade: 8 | 9 | 10 | 11 | 12;
  examAmbition: ExamAmbition;
  hobbies: readonly string[];
  planTier: VivaPlanTier;
  concepts: readonly VivaConceptAnchor[];
  completedConceptIds: readonly string[];
  finalized: boolean;
  createdAt: string;
}

export type VivaRubricCategoryName =
  | 'Conceptual Clarity'
  | 'Formula & Law Precision'
  | 'Misconception Immunity'
  | 'Cross-Chapter Analogy Link'
  | 'Retrieval Fluency & Speed';

export interface VivaCategoryScore {
  name: VivaRubricCategoryName;
  score: number; // 0 to 100
  comment: string;
}

export interface VivaConceptBreakdownItem {
  conceptId: string;
  conceptTitle: string;
  status: 'mastered' | 'needs_reinforcement';
  score: number; // 0 to 100
  stabilityMultiplier: number; // 0.5 to 3.0
  detectedCrack: string | null;
  nextState:
    | 'needs_reinforcement'
    | 'provisional_mastery'
    | 'retained_mastery';
}

export interface VivaEvaluationResult {
  overallVivaScore: number; // 0 to 100
  graduatedToday: boolean;
  categoryScores: [
    VivaCategoryScore,
    VivaCategoryScore,
    VivaCategoryScore,
    VivaCategoryScore,
    VivaCategoryScore
  ];
  conceptBreakdown: VivaConceptBreakdownItem[];
  strengths: string[];
  areasForImprovement: string[];
  parentSummaryNote: string;
}
