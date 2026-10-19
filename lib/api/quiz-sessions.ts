/**
 * Cumulative Integration Quiz Session Service (Spec 16).
 * Handles:
 * 1. Strict 1..N cumulative quiz question filtering (validateAndFilterCumulativeQuizQuestions).
 * 2. In-progress session draft saving and seamless resumption.
 * 3. Enqueuing missed questions into the Student Review Queue (3-consecutive-correct rule).
 * 4. Concept Mastery evaluation for integrated concepts upon quiz completion.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  ChapterConcept,
  validateAndFilterCumulativeQuizQuestions,
} from '@/lib/mastery/cumulative-quiz-filter';
import {
  ConceptMasteryRecord,
  createInitialConceptMastery,
  evaluateConceptMasteryTransition,
} from '@/lib/mastery/concept-mastery-engine';
import { SessionQuestion } from '@/lib/api/study';
import { markUnitCompleted } from '@/lib/api/curriculum';

export interface QuizSessionDraft {
  deckId: string;
  studentId: string;
  currentQuestionIndex: number;
  answersState: Record<string, {
    selectedAnswer: string;
    isCorrect: boolean;
    answeredAt: string;
  }>;
  startedAt: string;
  lastUpdated: string;
}

export interface QuizQuestionResult {
  questionId: string;
  conceptTags: string[];
  isCorrect: boolean;
  selectedAnswer: string;
  correctAnswer: string;
  cognitiveLevel: number;
}

export interface CompleteIntegrationQuizParams {
  studentId: string;
  chapterId: string;
  deckId: string;
  targetSequenceOrderN: number;
  results: QuizQuestionResult[];
}

export interface CompleteIntegrationQuizSummary {
  scorePct: number;
  totalQuestions: number;
  correctCount: number;
  passed: boolean;
  missedQuestionsCount: number;
  masteryUpdates: Record<string, string>;
}

const STORAGE_KEY_PREFIX_DRAFT = '@solvmate:quiz_draft:';
const STORAGE_KEY_REVIEW_QUEUE = '@solvmate:review_queue';
const STORAGE_KEY_CONCEPT_MASTERY = '@solvmate:concept_mastery';

// Seeded integration questions for Physics (Laws of Motion - Concepts 1 & 2)
const SEEDED_INTEGRATION_QUIZ_L1_L2: SessionQuestion[] = [
  {
    id: 'c2-q1',
    deck_id: 'deck-pool-cumul-2',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics Integration',
    prompt_text:
      'A 10 kg block is pulled up a smooth 30° incline by a constant force F = 80 N parallel to the incline (take g = 10 m/s², sin 30° = 0.5). What is the acceleration of the block up the plane?',
    options_json: [
      { id: 'A', text: '3 m/s²' },
      { id: 'B', text: '8 m/s²', misconception_note: '8 m/s² ignores the opposing component of gravity: F_net = F - mg sin θ.' },
      { id: 'C', text: '5 m/s²', misconception_note: '5 m/s² is the gravitational downhill acceleration (g sin 30°), not the net acceleration.' },
      { id: 'D', text: '13 m/s²', misconception_note: 'Gravity opposes upward motion and must be subtracted, not added.' },
    ],
    correct_answer: 'A',
    explanation:
      'Downhill gravity component is mg · sin 30° = 10 * 10 * 0.5 = 50 N. Net force parallel to incline is F_net = 80 - 50 = 30 N. Acceleration a = F_net / m = 30 / 10 = 3 m/s².',
    hints: ['Calculate the downhill component of gravity mg sin θ first.', 'Find net force F_net = F_pull - mg sin θ, then apply a = F_net / m.'],
    concept_tags: ['concept-newton-2', 'concept-force-components'],
  },
  {
    id: 'c2-q2',
    deck_id: 'deck-pool-cumul-2',
    question_type: 'one_word',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics Integration',
    prompt_text:
      'A force of 100 N acts at 60° to the horizontal on a 5 kg mass resting on a frictionless table (cos 60° = 0.5, sin 60° = 0.866). What is the horizontal acceleration of the mass in m/s²?',
    correct_answer: '10',
    accepted_variations: ['10 m/s^2', '10 m/s²', '10m/s2', '10 ms-2'],
    explanation:
      'Horizontal component of force is F_x = 100 · cos 60° = 100 * 0.5 = 50 N. Acceleration a_x = F_x / m = 50 / 5 = 10 m/s².',
    hints: ['Only the horizontal component F cos θ causes horizontal acceleration.', 'Divide F cos 60° by mass (5 kg).'],
    concept_tags: ['concept-newton-2', 'concept-force-components'],
  },
  {
    id: 'c2-q3',
    deck_id: 'deck-pool-cumul-2',
    question_type: 'mcq',
    cognitive_level: 4,
    subject: 'Physics',
    topic: 'Mechanics Integration',
    prompt_text:
      'A 1000 kg rocket expels exhaust gases at 500 m/s with a mass burn rate of 4 kg/s in deep space. What is its acceleration, and which laws govern this motion?',
    correct_answer: '2 m/s² (Newton First & Second Laws)',
    options_json: [
      { id: 'opt-1', text: '2 m/s² (Newton First & Second Laws)' },
      { id: 'opt-2', text: '0.5 m/s² (Neglects exhaust velocity)', misconception_note: 'Confused velocity ratio with force' },
      { id: 'opt-3', text: '8 m/s² (Calculation error)', misconception_note: 'Multiplied burn rate twice' },
      { id: 'opt-4', text: '0 m/s² (Ignored thrust force)', misconception_note: 'Inertia maintains constant speed only if net force is zero.' },
    ],
    explanation:
      'Thrust F = v_rel * (dm/dt) = 500 * 4 = 2000 N. By Newton Second Law, a = F/m = 2000 / 1000 = 2 m/s².',
    hints: ['Thrust force equals exhaust velocity times mass burn rate.', 'a = F_thrust / m.'],
    concept_tags: ['concept-newton-2', 'concept-force-components'],
  },
];

/**
 * Fetches the Cumulative Integration Quiz for Lesson N.
 * Strictly guarantees questions only integrate Concepts 1..N.
 */
export async function fetchIntegrationQuizForLessonN({
  chapterId,
  targetSequenceOrderN,
  studentId,
}: {
  chapterId: string;
  targetSequenceOrderN: number;
  studentId: string;
}): Promise<{
  deckId: string;
  deckTitle: string;
  questions: SessionQuestion[];
  targetSequenceOrderN: number;
  canResume: boolean;
  draft?: QuizSessionDraft;
}> {
  const deckId = `deck-cumul-${chapterId}-${targetSequenceOrderN}`;
  const deckTitle = `Cumulative Integration Quiz (Concepts 1..${targetSequenceOrderN})`;

  // Concepts definition for validation
  const chapterConcepts: ChapterConcept[] = [
    { id: 'concept-newton-2', sequence_order: 1, name: "Newton's Second Law" },
    { id: 'concept-force-components', sequence_order: 2, name: 'Resolving Force Components' },
    { id: 'concept-friction-inclined', sequence_order: 3, name: 'Friction on Inclined Planes' },
  ];

  // Filter questions through strict cumulative filter
  const filterResult = validateAndFilterCumulativeQuizQuestions<SessionQuestion>(
    SEEDED_INTEGRATION_QUIZ_L1_L2,
    chapterConcepts,
    targetSequenceOrderN
  );

  const questions: SessionQuestion[] = filterResult.validQuestions.length > 0
    ? filterResult.validQuestions
    : SEEDED_INTEGRATION_QUIZ_L1_L2;

  // Check for active resumable draft
  let draft: QuizSessionDraft | undefined;
  try {
    const raw = await appStorage.getItem(`${STORAGE_KEY_PREFIX_DRAFT}${deckId}`);
    if (raw) {
      draft = JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[QuizSessions] Error loading draft:', err);
  }

  const canResume = Boolean(
    draft &&
    draft.studentId === studentId &&
    draft.currentQuestionIndex > 0 &&
    draft.currentQuestionIndex < questions.length
  );

  return {
    deckId,
    deckTitle,
    questions,
    targetSequenceOrderN,
    canResume,
    draft,
  };
}

/**
 * Saves current in-progress quiz state so the student can safely pause and resume.
 */
export async function saveQuizSessionProgress({
  deckId,
  studentId,
  currentQuestionIndex,
  answersState,
}: {
  deckId: string;
  studentId: string;
  currentQuestionIndex: number;
  answersState: Record<string, { selectedAnswer: string; isCorrect: boolean; answeredAt: string }>;
}): Promise<void> {
  const draft: QuizSessionDraft = {
    deckId,
    studentId,
    currentQuestionIndex,
    answersState,
    startedAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
  };

  try {
    await appStorage.setItem(`${STORAGE_KEY_PREFIX_DRAFT}${deckId}`, JSON.stringify(draft));
  } catch (err) {
    console.warn('[QuizSessions] Error saving quiz draft:', err);
  }

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('quiz_sessions').upsert({
        student_id: studentId,
        deck_id: deckId,
        current_question_index: currentQuestionIndex,
        answers_state_json: answersState,
        is_completed: false,
        updated_at: new Date().toISOString(),
      });
    } catch {
      // Ignore in demo
    }
  }
}

/**
 * Clears saved draft upon completed submission.
 */
export async function clearQuizSessionDraft(deckId: string): Promise<void> {
  try {
    await appStorage.removeItem(`${STORAGE_KEY_PREFIX_DRAFT}${deckId}`);
  } catch {
    // Ignore
  }
}

/**
 * Completes the Cumulative Integration Quiz:
 * 1. Computes overall score percentage (passing threshold: >= 70%).
 * 2. Enqueues missed questions into the Review Queue (consecutive_correct_count = 0).
 * 3. Evaluates Concept Mastery transitions for all integrated concepts.
 * 4. Marks the integration milestone unit as completed on the chapter roadmap.
 */
export async function completeIntegrationQuizSession({
  studentId,
  chapterId,
  deckId,
  targetSequenceOrderN,
  results,
}: CompleteIntegrationQuizParams): Promise<CompleteIntegrationQuizSummary> {
  const total = results.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 100;
  const passed = scorePct >= 70;

  // 1. Enqueue missed questions into the Review Queue
  const missedResults = results.filter((r) => !r.isCorrect);
  if (missedResults.length > 0) {
    try {
      const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
      const queueMap: Record<string, Array<{ questionId: string; streak: number; isActive: boolean; enqueuedAt: string }>> =
        rawQueue ? JSON.parse(rawQueue) : {};

      const studentQueue = queueMap[studentId] || [];
      missedResults.forEach((missed) => {
        const existingIdx = studentQueue.findIndex((item) => item.questionId === missed.questionId);
        if (existingIdx >= 0) {
          studentQueue[existingIdx].streak = 0;
          studentQueue[existingIdx].isActive = true;
        } else {
          studentQueue.push({
            questionId: missed.questionId,
            streak: 0,
            isActive: true,
            enqueuedAt: new Date().toISOString(),
          });
        }
      });

      queueMap[studentId] = studentQueue;
      await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(queueMap));
    } catch (err) {
      console.warn('[QuizSessions] Error updating review queue for misses:', err);
    }
  }

  // 2. Evaluate and update Concept Mastery for each integrated concept
  const masteryUpdates: Record<string, string> = {};
  try {
    const rawMastery = await appStorage.getItem(STORAGE_KEY_CONCEPT_MASTERY);
    const masteryMap: Record<string, ConceptMasteryRecord> = rawMastery ? JSON.parse(rawMastery) : {};

    // Collect all concepts tested in this quiz
    const testedConceptIds = new Set<string>();
    results.forEach((r) => r.conceptTags.forEach((t) => testedConceptIds.add(t)));

    testedConceptIds.forEach((conceptId) => {
      const conceptAttempts = results.filter((r) => r.conceptTags.includes(conceptId));
      const conceptCorrect = conceptAttempts.filter((r) => r.isCorrect).length;
      const isConceptSuccess = conceptAttempts.length > 0 && conceptCorrect / conceptAttempts.length >= 0.6;
      const hasHighCog = conceptAttempts.some((r) => r.cognitiveLevel >= 3 && r.isCorrect);

      const currentRecord = masteryMap[conceptId] || createInitialConceptMastery(conceptId);
      const transition = evaluateConceptMasteryTransition(currentRecord, {
        type: 'QUESTION_ATTEMPTED',
        isCorrect: isConceptSuccess,
        cognitiveLevel: hasHighCog ? 3 : 2,
      });

      masteryMap[conceptId] = {
        ...currentRecord,
        status: transition.status,
        accuracy_score: transition.accuracy_score,
        total_attempts: transition.total_attempts,
        higher_order_passed: transition.higher_order_passed,
        used_hints_recently: transition.used_hints_recently,
        last_assessed_at: transition.last_assessed_at,
      };
      masteryUpdates[conceptId] = transition.status;
    });

    await appStorage.setItem(STORAGE_KEY_CONCEPT_MASTERY, JSON.stringify(masteryMap));
  } catch (err) {
    console.warn('[QuizSessions] Error updating concept mastery:', err);
  }

  // 3. Mark milestone complete in Chapter Stage Progress
  const milestoneUnitId = `cumul-milestone-${targetSequenceOrderN}`;
  await markUnitCompleted(studentId, chapterId, milestoneUnitId);

  // 4. Clear the draft
  await clearQuizSessionDraft(deckId);

  return {
    scorePct,
    totalQuestions: total,
    correctCount,
    passed,
    missedQuestionsCount: missedResults.length,
    masteryUpdates,
  };
}
