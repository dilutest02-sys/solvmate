/**
 * Student Study API & Session Engine Service.
 * Manages assigned decks retrieval, FSRS card persistence,
 * review queue updates (3-strike exit rule integration),
 * and automatic Concept Mastery Engine state transitions.
 * Fully supports Supabase with offline AsyncStorage fallback for Demo Mode.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { MasteryStatus } from '@/types/database';
import { STARTER_V01_DECK } from '@/constants/starter-v01-deck';
import { McqOption } from '@/lib/evaluation/deterministic-evaluator';
import {
  createInitialFsrsCard,
  deriveFsrsRatingFromAttempt,
  FsrsCardState,
  FsrsRating,
  FsrsScheduleResult,
  scheduleFsrsCard,
} from '@/lib/fsrs/fsrs-scheduler';
import { createInitialReviewQueueEntry } from '@/lib/fsrs/review-queue-logic';
import {
  ConceptMasteryRecord,
  createInitialConceptMastery,
  evaluateConceptMasteryTransition,
  MasteryTransitionResult,
} from '@/lib/mastery/concept-mastery-engine';
import { fetchTeacherDecks } from '@/lib/api/decks';

export interface SessionQuestion {
  id: string;
  deck_id?: string;
  question_type: 'mcq' | 'one_word';
  cognitive_level: 1 | 2 | 3 | 4 | 5;
  subject: string;
  topic: string;
  prompt_text: string;
  options_json?: McqOption[];
  correct_answer: string;
  accepted_variations?: string[];
  explanation: string;
  hints: string[];
  concept_tags: string[];
  rubric_criteria?: Array<{ criterionText: string; maxPoints: number; conceptTag?: string }>;
}

export interface StudentDeckCardItem {
  id: string;
  title: string;
  description: string | null;
  deck_type: string;
  question_count: number;
  primary_concept_tag: string;
  mastery_status: MasteryStatus;
  due_cards_count: number;
  assigned_at?: string;
}

const STORAGE_KEY_STUDENT_FSRS = '@solvmate:student_card_fsrs';
const STORAGE_KEY_REVIEW_QUEUE = '@solvmate:review_queue';
const STORAGE_KEY_CONCEPT_MASTERY = '@solvmate:concept_mastery';
const STORAGE_KEY_DECK_QUESTIONS = '@solvmate:deck_questions';

// Seeded practice questions for Demo Deck 1 (Cell Division Concept Practice)
const DEMO_1_QUESTIONS: SessionQuestion[] = [
  {
    id: 'demo1-q1',
    deck_id: 'deck-demo-1',
    question_type: 'mcq',
    cognitive_level: 1,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'During which phase of mitosis do sister chromatids align along the equatorial plate of the cell?',
    options_json: [
      { id: 'A', text: 'Prophase', misconception_note: 'Prophase involves chromatin condensation and nuclear envelope breakdown.' },
      { id: 'B', text: 'Metaphase' },
      { id: 'C', text: 'Anaphase', misconception_note: 'In anaphase, sister chromatids pull apart toward opposite poles.' },
      { id: 'D', text: 'Telophase', misconception_note: 'Telophase involves nuclear envelope re-formation.' },
    ],
    correct_answer: 'B',
    explanation: 'In metaphase, spindle fibers attach to the kinetochores of chromosomes and align them along the metaphase (equatorial) plate.',
    hints: ['Think of "M" for Middle or Metaphase.', 'Occurs immediately before the chromatids are pulled apart.'],
    concept_tags: ['cell-division', 'mitosis-phases'],
  },
  {
    id: 'demo1-q2',
    deck_id: 'deck-demo-1',
    question_type: 'one_word',
    cognitive_level: 2,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'What protein structure forms on the centromere of chromatids where spindle microtubules attach during cell division?',
    correct_answer: 'kinetochore',
    accepted_variations: ['kinetochores', 'the kinetochore'],
    explanation: 'The kinetochore is a disc-shaped protein complex assembled on the centromeric DNA where spindle microtubules anchor.',
    hints: ['Starts with "kine-", meaning motion.', 'Attaches to spindle fibers.'],
    concept_tags: ['cell-division', 'spindle-apparatus'],
  },
  {
    id: 'demo1-q3',
    deck_id: 'deck-demo-1',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'A cancer drug inhibits microtubule depolymerization. At which mitotic checkpoint will treated dividing cells predominantly arrest?',
    options_json: [
      { id: 'A', text: 'G1/S Checkpoint', misconception_note: 'G1/S monitors DNA integrity and cell size prior to replication.' },
      { id: 'B', text: 'G2/M Checkpoint', misconception_note: 'G2/M checks that DNA replication is completely finished.' },
      { id: 'C', text: 'Spindle Assembly Checkpoint (SAC)' },
      { id: 'D', text: 'Cytokinesis Checkpoint', misconception_note: 'Cytokinesis occurs after chromosome segregation is complete.' },
    ],
    correct_answer: 'C',
    explanation: 'The Spindle Assembly Checkpoint (M-checkpoint) prevents anaphase entry until all kinetochores have proper bi-oriented microtubule tension.',
    hints: ['Check the checkpoint monitoring chromosome alignment and tension.', 'Often referred to as the M-checkpoint.'],
    concept_tags: ['cell-division', 'cell-cycle-checkpoints'],
  },
  {
    id: 'demo1-q4',
    deck_id: 'deck-demo-1',
    question_type: 'one_word',
    cognitive_level: 4,
    subject: 'Biology',
    topic: 'Cell Division',
    prompt_text: 'What is the term for the failure of homologous chromosomes or sister chromatids to separate properly during meiosis or mitosis?',
    correct_answer: 'nondisjunction',
    accepted_variations: ['non-disjunction', 'chromosome nondisjunction'],
    explanation: 'Nondisjunction leads to daughter cells with abnormal chromosome numbers (aneuploidy), such as trisomy 21.',
    hints: ['The prefix "non-" means lack of separation.', 'Direct cause of aneuploidy like Down Syndrome.'],
    concept_tags: ['cell-division', 'meiotic-errors'],
  },
];

// Seeded practice questions for Demo Deck 2 (Kinematics & Newton Laws Integration)
const DEMO_2_QUESTIONS: SessionQuestion[] = [
  {
    id: 'demo2-q1',
    deck_id: 'deck-demo-2',
    question_type: 'mcq',
    cognitive_level: 1,
    subject: 'Physics',
    topic: 'Mechanics',
    prompt_text: 'A body moves with uniform velocity. What is the net external force acting on it according to Newton\'s First Law?',
    options_json: [
      { id: 'A', text: 'Zero' },
      { id: 'B', text: 'Equal to its weight (mg)', misconception_note: 'Weight is balanced by the normal force; net force must be zero.' },
      { id: 'C', text: 'Proportional to its velocity', misconception_note: 'Force is proportional to acceleration (change in velocity), not velocity itself.' },
      { id: 'D', text: 'Constantly increasing', misconception_note: 'An increasing force would produce increasing acceleration.' },
    ],
    correct_answer: 'A',
    explanation: 'Newton\'s First Law states that a body remains at rest or moves with uniform velocity if and only if the net external force is zero.',
    hints: ['Uniform velocity means acceleration = 0.', 'Recall F_net = m * a.'],
    concept_tags: ['newton-laws', 'inertia'],
  },
  {
    id: 'demo2-q2',
    deck_id: 'deck-demo-2',
    question_type: 'one_word',
    cognitive_level: 2,
    subject: 'Physics',
    topic: 'Mechanics',
    prompt_text: 'A car accelerates uniformly from rest at 2 m/s² for 5 seconds. What is its final velocity in m/s?',
    correct_answer: '10',
    accepted_variations: ['10 m/s', '10m/s'],
    explanation: 'Using the kinematic relation v = u + at: with initial velocity u = 0, acceleration a = 2 m/s², and time t = 5 s, v = 0 + (2 * 5) = 10 m/s.',
    hints: ['Use the formula v = u + at.', 'Initial velocity u = 0.'],
    concept_tags: ['1d-kinematics', 'uniform-acceleration'],
  },
  {
    id: 'demo2-q3',
    deck_id: 'deck-demo-2',
    question_type: 'mcq',
    cognitive_level: 3,
    subject: 'Physics',
    topic: 'Mechanics',
    prompt_text: 'A block of mass 4 kg rests on a rough horizontal surface with coefficient of static friction μ_s = 0.5. A horizontal force of 15 N is applied (take g = 10 m/s²). What is the frictional force exerted by the surface?',
    options_json: [
      { id: 'A', text: '20 N', misconception_note: '20 N is the MAXIMUM static friction (f_s,max = 0.5 * 40 = 20 N). Friction only matches the applied force until motion begins.' },
      { id: 'B', text: '15 N' },
      { id: 'C', text: '5 N', misconception_note: 'Friction is self-adjusting and matches the 15 N applied force completely.' },
      { id: 'D', text: '0 N', misconception_note: 'The surface exerts static friction to prevent sliding.' },
    ],
    correct_answer: 'B',
    explanation: 'The maximum static friction is f_s(max) = μ_s * N = 0.5 * (4 * 10) = 20 N. Since the applied force of 15 N is less than 20 N, static friction self-adjusts to exactly 15 N to maintain equilibrium.',
    hints: ['Static friction is a self-adjusting force.', 'Compare the applied force with the limiting friction.'],
    concept_tags: ['newton-laws', 'friction-equilibrium'],
  },
];

/**
 * Loads student concept mastery map from AsyncStorage.
 */
export async function getStoredMasteryMap(): Promise<Record<string, ConceptMasteryRecord>> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_CONCEPT_MASTERY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Saves student concept mastery map to AsyncStorage.
 */
async function saveStoredMasteryMap(map: Record<string, ConceptMasteryRecord>): Promise<void> {
  try {
    await appStorage.setItem(STORAGE_KEY_CONCEPT_MASTERY, JSON.stringify(map));
  } catch (err) {
    console.warn('[StudyAPI] Error saving mastery map:', err);
  }
}

/**
 * Loads student FSRS cards map from AsyncStorage.
 */
export async function getStoredFsrsCards(): Promise<Record<string, FsrsCardState>> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_STUDENT_FSRS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Saves student FSRS cards map to AsyncStorage.
 */
async function saveStoredFsrsCards(cards: Record<string, FsrsCardState>): Promise<void> {
  try {
    await appStorage.setItem(STORAGE_KEY_STUDENT_FSRS, JSON.stringify(cards));
  } catch (err) {
    console.warn('[StudyAPI] Error saving FSRS cards:', err);
  }
}

/**
 * Fetches all assigned decks for a student, decorated with their concept mastery
 * status, question count, and due FSRS card counts.
 */
export async function fetchStudentAssignedDecks(
  studentId: string
): Promise<StudentDeckCardItem[]> {
  const masteryMap = await getStoredMasteryMap();
  const fsrsCards = await getStoredFsrsCards();
  const now = new Date().toISOString();

  // 1. Try Supabase
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('student_assigned_decks')
        .select('id, deck_id, assigned_at, decks(*)')
        .eq('student_id', studentId);

      if (!error && data && data.length > 0) {
        return data.map((item) => {
          const d = item.decks as any;
          const tag = d?.concept_id || d?.title?.split(' ')[0]?.toLowerCase() || 'general';
          const mastery = masteryMap[tag]?.status || 'not_assessed';

          return {
            id: d.id,
            title: d.title,
            description: d.description,
            deck_type: d.deck_type,
            question_count: 5,
            primary_concept_tag: tag,
            mastery_status: mastery,
            due_cards_count: 0,
            assigned_at: item.assigned_at,
          };
        });
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase assigned decks error, using local fallback:', err);
    }
  }

  // 2. Fallback to local teacher decks assigned to this student or demo student
  const allDecks = await fetchTeacherDecks();
  const relevantDecks = allDecks.filter(
    (d) =>
      !d.assigned_student_ids ||
      d.assigned_student_ids.length === 0 ||
      d.assigned_student_ids.includes(studentId) ||
      d.assigned_student_ids.includes('demo-student-uuid')
  );

  return relevantDecks.map((d) => {
    const tag = d.title.toLowerCase().includes('cell')
      ? 'cell-division'
      : d.title.toLowerCase().includes('kinematics')
      ? 'mechanics'
      : 'general';

    const mastery = masteryMap[tag]?.status || 'not_assessed';

    // Count due cards matching this deck prefix
    const dueCount = Object.entries(fsrsCards).filter(([qId, card]) => {
      return card.due_date && card.due_date <= now && qId.startsWith(d.id);
    }).length;

    return {
      id: d.id,
      title: d.title,
      description: d.description,
      deck_type: d.deck_type,
      question_count: d.question_count > 0 ? d.question_count : 4,
      primary_concept_tag: tag,
      mastery_status: mastery,
      due_cards_count: dueCount,
      assigned_at: d.created_at,
    };
  });
}

/**
 * Returns the total number of FSRS cards currently due for review for a student.
 */
export async function fetchDueFsrsCardCount(studentId: string): Promise<number> {
  const now = new Date().toISOString();

  // Try Supabase first
  if (isSupabaseConfigured) {
    try {
      const { count, error } = await supabase
        .from('student_card_fsrs')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .lte('due_date', now);

      if (!error && typeof count === 'number') {
        return count;
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase fetchDueFsrsCardCount error, checking local:', err);
    }
  }

  // Fallback to local store
  const fsrsCards = await getStoredFsrsCards();
  const due = Object.values(fsrsCards).filter(
    (card) => card.due_date && card.due_date <= now
  );
  return due.length;
}

/**
 * Fetches all questions for a specific deck session.
 * Seamlessly resolves starter deck, pre-seeded demo decks, and custom teacher-imported decks.
 */
export async function fetchDeckQuestions(deckId: string): Promise<SessionQuestion[]> {
  // 1. Starter v0.1 Deck
  if (deckId === 'deck-v01-starter') {
    return STARTER_V01_DECK.questions.map((q) => ({
      ...q,
      concept_tags: [q.topic.toLowerCase().replace(/\s+/g, '-')],
    }));
  }

  // 2. Pre-seeded Demo Deck 1 (Cell Division Practice)
  if (deckId === 'deck-demo-1') {
    return DEMO_1_QUESTIONS;
  }

  // 3. Pre-seeded Demo Deck 2 (Kinematics & Newton Laws Integration)
  if (deckId === 'deck-demo-2') {
    return DEMO_2_QUESTIONS;
  }

  // 4. Try Supabase questions table
  if (isSupabaseConfigured) {
    try {
    const { data, error } = await supabase
      .from('questions')
      .select('*, question_concepts(tag_label), question_rubric_criteria(criterion_text, max_points, concept_tag)')
      .eq('deck_id', deckId)
      .order('sort_order', { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((row: any) => {
        const concepts = Array.isArray(row.question_concepts)
          ? row.question_concepts.map((c: any) => c.tag_label)
          : [];

        const rubrics = Array.isArray(row.question_rubric_criteria)
          ? row.question_rubric_criteria.map((r: any) => ({
              criterionText: r.criterion_text,
              maxPoints: r.max_points,
              conceptTag: r.concept_tag,
            }))
          : [];

        return {
          id: row.id,
          deck_id: row.deck_id,
          question_type: row.question_type,
          cognitive_level: row.cognitive_level || 1,
          subject: 'General',
          topic: concepts[0] || 'Core',
          prompt_text: row.prompt_text,
          options_json: row.options_json || [],
          correct_answer: row.correct_answer,
          accepted_variations: row.accepted_variations || [],
          explanation: row.explanation || '',
          hints: row.hints || [],
          concept_tags: concepts,
          rubric_criteria: rubrics,
        };
      });
    }
    } catch (err) {
      console.warn('[StudyAPI] Supabase questions fetch error, checking local store:', err);
    }
  }

  // 5. Check local parsed questions from pipe importer
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_DECK_QUESTIONS);
    if (raw) {
      const qMap = JSON.parse(raw);
      const parsedRows = qMap[deckId];
      if (Array.isArray(parsedRows) && parsedRows.length > 0) {
        return parsedRows.map((row, idx) => ({
          id: `${deckId}-q-${idx + 1}`,
          deck_id: deckId,
          question_type: row.questionType,
          cognitive_level: row.thinkingLevel as 1 | 2 | 3 | 4 | 5,
          subject: 'Custom Deck',
          topic: row.conceptTags[0] || 'Practice',
          prompt_text: row.promptText,
          options_json:
            row.questionType === 'mcq'
              ? row.options.map((opt: string, i: number) => ({
                  id: String.fromCharCode(65 + i),
                  text: opt,
                }))
              : [],
          correct_answer: row.correctAnswer,
          accepted_variations: row.questionType === 'one_word' ? row.options : [],
          explanation: row.explanation,
          hints: row.hints,
          concept_tags: row.conceptTags,
          rubric_criteria: row.rubricCriteria,
        }));
      }
    }
  } catch (e) {
    console.warn('[StudyAPI] Error reading local deck questions:', e);
  }

  // 6. Final fallback: return starter questions so session is always playable
  return STARTER_V01_DECK.questions.map((q) => ({
    ...q,
    concept_tags: [q.topic.toLowerCase().replace(/\s+/g, '-')],
  }));
}

/**
 * Fetches an existing FSRS card state for a student and question.
 */
export async function fetchQuestionFsrsCard(
  studentId: string,
  questionId: string
): Promise<FsrsCardState | null> {
  // Check local store first
  const fsrsCards = await getStoredFsrsCards();
  const cardKey = `${studentId}:${questionId}`;
  if (fsrsCards[cardKey]) {
    return fsrsCards[cardKey];
  }

  // Try Supabase
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('student_card_fsrs')
        .select('*')
        .eq('student_id', studentId)
        .eq('question_id', questionId)
        .maybeSingle();

      if (!error && data) {
        return {
          stability: data.stability,
          difficulty: data.difficulty,
          elapsed_days: data.elapsed_days,
          scheduled_days: data.scheduled_days,
          reps: data.reps,
          lapses: data.lapses,
          state: data.state as any,
          last_review: data.last_review,
          due_date: data.due_date,
        };
      }
    } catch (err) {
      console.warn('[StudyAPI] Supabase fetchQuestionFsrsCard error:', err);
    }
  }

  return null;
}

export interface RecordAttemptParams {
  studentId: string;
  question: SessionQuestion;
  rating: FsrsRating;
  isCorrect: boolean;
  usedHint: boolean;
  responseTimeMs: number;
}

export interface RecordAttemptResult {
  scheduleResult: FsrsScheduleResult;
  masteryTransitions: MasteryTransitionResult[];
}

/**
 * Records an attempt and FSRS rating:
 * 1. Computes next FSRS schedule (stability, difficulty, due_date) and persists to student_card_fsrs.
 * 2. If incorrect, enqueues to student_review_queue (consecutive_correct_count = 0).
 * 3. Evaluates Concept Mastery transition for all associated concept tags and persists to student_concept_mastery.
 */
export async function recordAttemptAndFsrsRating({
  studentId,
  question,
  rating,
  isCorrect,
  usedHint,
  responseTimeMs,
}: RecordAttemptParams): Promise<RecordAttemptResult> {
  const now = new Date();

  // 1. Compute FSRS Schedule
  const existingCard =
    (await fetchQuestionFsrsCard(studentId, question.id)) || createInitialFsrsCard();
  const scheduleResult = scheduleFsrsCard(existingCard, rating, now);

  // Save to local FSRS cache
  const fsrsCards = await getStoredFsrsCards();
  const cardKey = `${studentId}:${question.id}`;
  fsrsCards[cardKey] = scheduleResult;
  await saveStoredFsrsCards(fsrsCards);

  // Attempt Supabase insert/upsert for student_card_fsrs
  if (isSupabaseConfigured) {
    try {
      await supabase.from('student_card_fsrs').upsert({
        student_id: studentId,
        question_id: question.id,
        stability: scheduleResult.stability,
        difficulty: scheduleResult.difficulty,
        elapsed_days: scheduleResult.elapsed_days,
        scheduled_days: scheduleResult.scheduled_days,
        reps: scheduleResult.reps,
        lapses: scheduleResult.lapses,
        state: scheduleResult.state,
        due_date: scheduleResult.due_date,
        last_review: scheduleResult.last_review,
      });
    } catch (err) {
      console.warn('[StudyAPI] Supabase student_card_fsrs upsert error:', err);
    }
  }

  // 2. Review Queue: If incorrect, enqueue with consecutive_correct_count = 0
  if (!isCorrect) {
    const queueEntry = createInitialReviewQueueEntry({
      studentId,
      questionId: question.id,
      conceptId: question.concept_tags[0] || null,
      addedReason: 'missed_in_practice_session',
    });

    try {
      const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
      const queueList = rawQueue ? JSON.parse(rawQueue) : [];
      queueList.push(queueEntry);
      await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(queueList));

      // Attempt Supabase
      if (isSupabaseConfigured) {
        await supabase.from('student_review_queue').insert({
          student_id: studentId,
          question_id: question.id,
          concept_id: queueEntry.concept_id,
          consecutive_correct_count: 0,
          is_active: true,
          added_reason: queueEntry.added_reason,
        });
      }
    } catch (err) {
      console.warn('[StudyAPI] Error enqueuing missed question:', err);
    }
  }

  // 3. Concept Mastery Transitions
  const tagsToUpdate =
    question.concept_tags.length > 0
      ? question.concept_tags
      : [question.topic.toLowerCase().replace(/\s+/g, '-')];

  const masteryMap = await getStoredMasteryMap();
  const masteryTransitions: MasteryTransitionResult[] = [];

  for (const tag of tagsToUpdate) {
    const existingMastery =
      masteryMap[tag] || createInitialConceptMastery(tag, studentId);

    const transition = evaluateConceptMasteryTransition(existingMastery, {
      type: 'QUESTION_ATTEMPTED',
      isCorrect,
      usedHint,
      cognitiveLevel: question.cognitive_level,
      timestamp: now,
    });

    masteryTransitions.push(transition);

    // Update in-memory record
    masteryMap[tag] = {
      ...existingMastery,
      status: transition.status,
      accuracy_score: transition.accuracy_score,
      total_attempts: transition.total_attempts,
      higher_order_passed: transition.higher_order_passed,
      used_hints_recently: transition.used_hints_recently,
      last_assessed_at: transition.last_assessed_at,
    };

    // Attempt Supabase upsert
    if (isSupabaseConfigured) {
      try {
        await supabase.from('student_concept_mastery').upsert({
          student_id: studentId,
          concept_id: tag,
          status: transition.status,
          accuracy_score: transition.accuracy_score,
          total_attempts: transition.total_attempts,
          higher_order_passed: transition.higher_order_passed,
          used_hints_recently: transition.used_hints_recently,
          last_assessed_at: transition.last_assessed_at,
        });
      } catch (e) {
        // Ignored for offline/demo mode
      }
    }
  }

  await saveStoredMasteryMap(masteryMap);

  return {
    scheduleResult,
    masteryTransitions,
  };
}
