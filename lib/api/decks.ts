/**
 * Deck & Question Bank API Service.
 * Manages custom Practice Packs, bulk question import, concept tagging,
 * rubric criteria storage, student deck assignments, and
 * the Auto-Routing Concept Checkbox Rule for Chapter question banks.
 * Fully supports Supabase with offline AsyncStorage fallback for Demo Mode.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Deck, DeckType } from '@/types/database';
import {
  ParsedQuestionRow,
  resolveQuestionDestinationFromConcepts,
  QuestionDestinationResolution,
} from '@/lib/parsers/pipe-parser';

export interface DeckWithStats extends Deck {
  question_count: number;
  assigned_student_ids?: string[];
}

export interface CreateDeckParams {
  teacherId?: string | null;
  title: string;
  description?: string | null;
  deckType: DeckType;
  chapterId?: string | null;
  conceptId?: string | null;
  upToConceptOrder?: number | null;
}

export interface TeacherStudentItem {
  id: string;
  full_name: string;
  email?: string;
}

export interface SequencedConcept {
  id: string;
  chapter_id: string;
  title: string;
  sequence_order: number;
  summary?: string;
  stage_type?: string;
}

export interface SampleChapter {
  id: string;
  subject_title: string;
  title: string;
  concepts: SequencedConcept[];
}

export interface SaveQuestionAutoRoutingParams {
  teacherId?: string | null;
  chapterId: string;
  selectedConceptIds: string[];
  isChapterExam?: boolean;
  questionType: 'mcq' | 'one_word' | 'long_answer';
  cognitiveLevel: 1 | 2 | 3 | 4 | 5;
  promptText: string;
  correctAnswer: string;
  options: Array<{
    id: string;
    text: string;
    misconceptionNote?: string;
    linkedConceptId?: string;
  }>;
  acceptedVariations?: string[];
  explanation?: string;
  hints?: string[];
  rubricCriteria?: Array<{
    conceptTag?: string;
    criterionText: string;
    maxPoints: number;
  }>;
}

export interface AutoRoutingSaveResult {
  success: boolean;
  deckId: string;
  deckTitle: string;
  targetDeckType: DeckType;
  label: string;
  questionId: string;
}

export interface ChapterPoolSummary {
  chapterId: string;
  lessonPractices: Array<{
    conceptId: string;
    title: string;
    sequenceOrder: number;
    deckId: string;
    questionCount: number;
  }>;
  cumulativeQuizzes: Array<{
    upToOrder: number;
    title: string;
    deckId: string;
    questionCount: number;
  }>;
  chapterExam: {
    deckId: string;
    questionCount: number;
  };
}

// -------------------------------------------------------------
// Pre-seeded Sample Data for Immediate Verification
// -------------------------------------------------------------

export const PRESEEDED_CHAPTER_LAWS_OF_MOTION: SampleChapter = {
  id: 'chapter-laws-of-motion',
  subject_title: 'Physics',
  title: 'Laws of Motion & Friction',
  concepts: [
    {
      id: 'concept-newton-2',
      chapter_id: 'chapter-laws-of-motion',
      title: "Newton's Second Law (F = ma)",
      sequence_order: 1,
      summary: 'Inertial mass, net force vector, linear acceleration, and action-reaction pairs.',
    },
    {
      id: 'concept-force-components',
      chapter_id: 'chapter-laws-of-motion',
      title: 'Resolving Force Components',
      sequence_order: 2,
      summary: 'Decomposing tension, gravity, and normal reaction into orthogonal axes.',
    },
    {
      id: 'concept-friction-inclined',
      chapter_id: 'chapter-laws-of-motion',
      title: 'Friction on Inclined Planes',
      sequence_order: 3,
      summary: 'Coefficients of static/kinetic friction, angle of repose, and impending slip.',
    },
  ],
};

const STORAGE_KEY_DECKS = '@solvmate:teacher_decks';
const STORAGE_KEY_QUESTIONS = '@solvmate:deck_questions';
const STORAGE_KEY_ASSIGNMENTS = '@solvmate:deck_assignments';

// Pre-seeded default decks covering auto-routed chapter pools & custom packs
const DEFAULT_DEMO_DECKS: DeckWithStats[] = [
  {
    id: 'deck-demo-1',
    teacher_id: 'demo-teacher-uuid',
    title: 'Cell Division: Mitosis & Meiosis Concept Practice',
    description: 'Targeted practice on chromosome separation, spindle fibers, and checkpoint regulation.',
    deck_type: 'concept_practice',
    chapter_id: null,
    concept_id: null,
    up_to_concept_order: 1,
    created_at: new Date('2026-10-15T10:00:00Z').toISOString(),
    question_count: 5,
    assigned_student_ids: ['demo-student-uuid'],
  },
  {
    id: 'deck-demo-2',
    teacher_id: 'demo-teacher-uuid',
    title: 'Stage B: Kinematics & Newton Laws Cumulative Quiz',
    description: 'Integrates Concepts 1..3: 1D motion, force vectors, and frictional equilibrium.',
    deck_type: 'integration_quiz',
    chapter_id: null,
    concept_id: null,
    up_to_concept_order: 3,
    created_at: new Date('2026-10-16T14:30:00Z').toISOString(),
    question_count: 6,
    assigned_student_ids: ['demo-student-uuid', 'student-priya'],
  },
  // Chapter 1: Lesson 1 Practice
  {
    id: 'deck-pool-lesson-1',
    teacher_id: 'demo-teacher-uuid',
    title: "Lesson 1 Practice: Newton's Second Law",
    description: 'Stage A single-concept practice covering net force, mass, and acceleration.',
    deck_type: 'concept_practice',
    chapter_id: 'chapter-laws-of-motion',
    concept_id: 'concept-newton-2',
    up_to_concept_order: 1,
    created_at: new Date('2026-10-15T09:00:00Z').toISOString(),
    question_count: 4,
    assigned_student_ids: ['demo-student-uuid'],
  },
  // Chapter 1: Lesson 2 Practice
  {
    id: 'deck-pool-lesson-2',
    teacher_id: 'demo-teacher-uuid',
    title: 'Lesson 2 Practice: Resolving Force Components',
    description: 'Stage A practice on decomposing vectors along parallel and perpendicular axes.',
    deck_type: 'concept_practice',
    chapter_id: 'chapter-laws-of-motion',
    concept_id: 'concept-force-components',
    up_to_concept_order: 2,
    created_at: new Date('2026-10-15T11:00:00Z').toISOString(),
    question_count: 3,
    assigned_student_ids: ['demo-student-uuid'],
  },
  // Chapter 1: Lesson 3 Practice
  {
    id: 'deck-pool-lesson-3',
    teacher_id: 'demo-teacher-uuid',
    title: 'Lesson 3 Practice: Friction on Inclined Planes',
    description: 'Stage A practice on static friction coefficients and impending motion on inclines.',
    deck_type: 'concept_practice',
    chapter_id: 'chapter-laws-of-motion',
    concept_id: 'concept-friction-inclined',
    up_to_concept_order: 3,
    created_at: new Date('2026-10-15T14:00:00Z').toISOString(),
    question_count: 3,
    assigned_student_ids: [],
  },
  // Chapter 1: Cumulative Quiz Lessons 1..2
  {
    id: 'deck-pool-cumul-2',
    teacher_id: 'demo-teacher-uuid',
    title: 'Cumulative Integration Quiz (Lessons 1..2)',
    description: 'Stage B quiz strictly integrating Newton 2nd Law and Vector Force Components.',
    deck_type: 'integration_quiz',
    chapter_id: 'chapter-laws-of-motion',
    concept_id: null,
    up_to_concept_order: 2,
    created_at: new Date('2026-10-16T10:00:00Z').toISOString(),
    question_count: 5,
    assigned_student_ids: ['demo-student-uuid', 'student-priya'],
  },
  // Chapter 1: Cumulative Quiz Lessons 1..3
  {
    id: 'deck-pool-cumul-3',
    teacher_id: 'demo-teacher-uuid',
    title: 'Cumulative Integration Quiz (Lessons 1..3)',
    description: 'Stage B quiz integrating all 3 lessons: Forces, Vectors, and Incline Friction.',
    deck_type: 'integration_quiz',
    chapter_id: 'chapter-laws-of-motion',
    concept_id: null,
    up_to_concept_order: 3,
    created_at: new Date('2026-10-16T15:00:00Z').toISOString(),
    question_count: 4,
    assigned_student_ids: [],
  },
  // Custom Student Practice Pack 1
  {
    id: 'deck-pack-friction-booster',
    teacher_id: 'demo-teacher-uuid',
    title: 'Weekend Friction & Inclines Mastery Pack',
    description: 'Targeted homework practice pack for students needing extra work on free-body diagrams.',
    deck_type: 'assigned_deck',
    chapter_id: 'chapter-laws-of-motion',
    concept_id: null,
    up_to_concept_order: null,
    created_at: new Date('2026-10-17T08:00:00Z').toISOString(),
    question_count: 6,
    assigned_student_ids: ['demo-student-uuid', 'student-priya', 'student-rahul'],
  },
  // Custom Student Practice Pack 2
  {
    id: 'deck-pack-neet-sprint',
    teacher_id: 'demo-teacher-uuid',
    title: 'NEET 2026 Mechanics Sprint Test 1',
    description: 'Curated high-yield practice pack for upcoming weekly coaching test.',
    deck_type: 'assigned_deck',
    chapter_id: null,
    concept_id: null,
    up_to_concept_order: null,
    created_at: new Date('2026-10-17T11:00:00Z').toISOString(),
    question_count: 5,
    assigned_student_ids: ['demo-student-uuid'],
  },
];

export const DEMO_STUDENTS: TeacherStudentItem[] = [
  { id: 'demo-student-uuid', full_name: 'Adil (NEET 2026)', email: 'student.demo@solvmate.app' },
  { id: 'student-priya', full_name: 'Priya Patel (JEE 2026)', email: 'priya.p@solvmate.app' },
  { id: 'student-rahul', full_name: 'Rahul Verma (CBSE 12)', email: 'rahul.v@solvmate.app' },
  { id: 'student-ananya', full_name: 'Ananya Sen (NEET 2026)', email: 'ananya.s@solvmate.app' },
];

/**
 * Loads decks from local AsyncStorage fallback store.
 */
async function getStoredDecks(): Promise<DeckWithStats[]> {
  try {
    const raw = await appStorage.getItem(STORAGE_KEY_DECKS);
    if (!raw) {
      await appStorage.setItem(STORAGE_KEY_DECKS, JSON.stringify(DEFAULT_DEMO_DECKS));
      return DEFAULT_DEMO_DECKS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    await appStorage.setItem(STORAGE_KEY_DECKS, JSON.stringify(DEFAULT_DEMO_DECKS));
    return DEFAULT_DEMO_DECKS;
  } catch {
    return DEFAULT_DEMO_DECKS;
  }
}

/**
 * Saves decks to local AsyncStorage fallback store.
 */
async function saveStoredDecks(decks: DeckWithStats[]): Promise<void> {
  try {
    await appStorage.setItem(STORAGE_KEY_DECKS, JSON.stringify(decks));
  } catch (e) {
    console.warn('[DeckAPI] Failed to persist decks to storage:', e);
  }
}

/**
 * Fetches all decks for a teacher, including question counts and student assignments.
 */
export async function fetchTeacherDecks(teacherId?: string | null): Promise<DeckWithStats[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('decks')
        .select('*, questions(count), student_assigned_decks(student_id)')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((d) => {
          const qCount =
            Array.isArray(d.questions) && d.questions[0]
              ? (d.questions[0] as { count: number }).count
              : 0;
          const assigned = Array.isArray(d.student_assigned_decks)
            ? d.student_assigned_decks.map((a: { student_id: string }) => a.student_id)
            : [];
          return {
            id: d.id,
            teacher_id: d.teacher_id,
            title: d.title,
            description: d.description,
            deck_type: d.deck_type,
            chapter_id: d.chapter_id,
            concept_id: d.concept_id,
            up_to_concept_order: d.up_to_concept_order,
            created_at: d.created_at,
            question_count: qCount,
            assigned_student_ids: assigned,
          };
        });
      }
    } catch (err) {
      console.warn('[DeckAPI] Supabase fetchTeacherDecks error, using demo fallback:', err);
    }
  }

  return getStoredDecks();
}

/**
 * Creates a new deck or custom practice pack.
 */
export async function createDeck(params: CreateDeckParams): Promise<DeckWithStats> {
  const newDeckId = `deck-${Date.now()}`;
  const nowIso = new Date().toISOString();

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('decks')
        .insert({
          teacher_id: params.teacherId || null,
          title: params.title.trim(),
          description: params.description?.trim() || null,
          deck_type: params.deckType,
          chapter_id: params.chapterId || null,
          concept_id: params.conceptId || null,
          up_to_concept_order: params.upToConceptOrder || null,
        })
        .select()
        .single();

      if (!error && data) {
        return {
          ...data,
          question_count: 0,
          assigned_student_ids: [],
        };
      }
    } catch (err) {
      console.warn('[DeckAPI] Supabase createDeck error, saving to local store:', err);
    }
  }

  // Fallback store
  const newDeck: DeckWithStats = {
    id: newDeckId,
    teacher_id: params.teacherId || 'demo-teacher-uuid',
    title: params.title.trim(),
    description: params.description?.trim() || null,
    deck_type: params.deckType,
    chapter_id: params.chapterId || null,
    concept_id: params.conceptId || null,
    up_to_concept_order: params.upToConceptOrder || null,
    created_at: nowIso,
    question_count: 0,
    assigned_student_ids: [],
  };

  const stored = await getStoredDecks();
  stored.unshift(newDeck);
  await saveStoredDecks(stored);
  return newDeck;
}

/**
 * Creates a custom Practice Pack (deck_type = 'assigned_deck') for student homework/revision.
 */
export async function createPracticePack(params: {
  teacherId?: string | null;
  title: string;
  description?: string | null;
  chapterId?: string | null;
}): Promise<DeckWithStats> {
  return createDeck({
    teacherId: params.teacherId,
    title: params.title,
    description: params.description,
    deckType: 'assigned_deck',
    chapterId: params.chapterId || null,
  });
}

/**
 * Auto-Routing Question Saver.
 * Uses `resolveQuestionDestinationFromConcepts` to automatically route questions:
 * - 1 Concept -> Concept Lesson Stage A Practice (deck_type = 'concept_practice')
 * - 2+ Concepts in Chapter -> Post-Lesson N Cumulative Integration Quiz (deck_type = 'integration_quiz', up_to_concept_order = N)
 * - Chapter Exam -> Chapter Exam deck
 */
export async function saveQuestionWithAutoRouting(
  params: SaveQuestionAutoRoutingParams
): Promise<AutoRoutingSaveResult> {
  // 1. Resolve concepts to destination
  const chapter = PRESEEDED_CHAPTER_LAWS_OF_MOTION;
  const matchedConcepts = chapter.concepts
    .filter((c) => params.selectedConceptIds.includes(c.id))
    .map((c) => ({ id: c.id, title: c.title, sequence_order: c.sequence_order }));

  const resolution: QuestionDestinationResolution = resolveQuestionDestinationFromConcepts(
    matchedConcepts,
    params.isChapterExam
  );

  // 2. Find or create the destination deck
  const decks = await getStoredDecks();
  let targetDeck = decks.find((d) => {
    if (d.deck_type !== resolution.targetDeckType) return false;
    if (resolution.targetDeckType === 'concept_practice') {
      return d.concept_id === resolution.conceptId;
    }
    if (resolution.targetDeckType === 'integration_quiz') {
      return d.up_to_concept_order === resolution.upToConceptOrder;
    }
    if (resolution.targetDeckType === 'chapter_exam') {
      return d.chapter_id === params.chapterId;
    }
    return d.chapter_id === params.chapterId;
  });

  if (!targetDeck) {
    targetDeck = await createDeck({
      teacherId: params.teacherId,
      title: resolution.label,
      description: `Auto-routed question pool for ${chapter.title}.`,
      deckType: resolution.targetDeckType,
      chapterId: params.chapterId,
      conceptId: resolution.conceptId,
      upToConceptOrder: resolution.upToConceptOrder,
    });
  }

  // 3. Format question payload
  const questionId = `q-auto-${Date.now()}`;
  const optionsJson =
    params.questionType === 'mcq'
      ? params.options.map((opt, idx) => ({
          id: opt.id || String.fromCharCode(65 + idx),
          text: opt.text,
          misconception_note: opt.misconceptionNote,
          linked_concept_id: opt.linkedConceptId,
        }))
      : [];

  // Attempt Supabase insert if available
  if (isSupabaseConfigured) {
    try {
      const { data: qData, error: qError } = await supabase
        .from('questions')
        .insert({
          deck_id: targetDeck.id,
          question_type: params.questionType,
          cognitive_level: params.cognitiveLevel,
          prompt_text: params.promptText.trim(),
          correct_answer: params.correctAnswer.trim(),
          options_json: optionsJson,
          accepted_variations: params.acceptedVariations || [],
          explanation: params.explanation?.trim() || '',
          hints: params.hints || [],
        })
        .select('id')
        .single();

      if (!qError && qData) {
        // Tag concepts
        if (params.selectedConceptIds.length > 0) {
          const tags = params.selectedConceptIds.map((cid) => ({
            question_id: qData.id,
            concept_id: cid,
            tag_label: chapter.concepts.find((c) => c.id === cid)?.title || cid,
          }));
          await supabase.from('question_concepts').insert(tags);
        }
      }
    } catch (e) {
      console.warn('[DeckAPI] Supabase saveQuestionWithAutoRouting fallback:', e);
    }
  }

  // Update question count in fallback store
  const storedDecks = await getStoredDecks();
  const deckToUpdate = storedDecks.find((d) => d.id === targetDeck?.id);
  if (deckToUpdate) {
    deckToUpdate.question_count += 1;
    await saveStoredDecks(storedDecks);
  }

  // Also record in local question cache
  try {
    const rawQ = await appStorage.getItem(STORAGE_KEY_QUESTIONS);
    const existingQ = rawQ ? JSON.parse(rawQ) : {};
    const deckQuestions = existingQ[targetDeck.id] || [];
    deckQuestions.push({
      id: questionId,
      deck_id: targetDeck.id,
      questionType: params.questionType,
      thinkingLevel: params.cognitiveLevel,
      promptText: params.promptText,
      correctAnswer: params.correctAnswer,
      options: params.options.map((o) => o.text),
      explanation: params.explanation || '',
      hints: params.hints || [],
      conceptTags: matchedConcepts.map((c) => c.title),
    });
    existingQ[targetDeck.id] = deckQuestions;
    await appStorage.setItem(STORAGE_KEY_QUESTIONS, JSON.stringify(existingQ));
  } catch (e) {
    console.warn('[DeckAPI] Local question cache write error:', e);
  }

  return {
    success: true,
    deckId: targetDeck.id,
    deckTitle: targetDeck.title,
    targetDeckType: targetDeck.deck_type,
    label: resolution.label,
    questionId,
  };
}

/**
 * Returns the pool summary (counts of auto-routed questions) for a chapter.
 */
export async function fetchChapterPoolSummary(chapterId: string): Promise<ChapterPoolSummary> {
  const decks = await fetchTeacherDecks();
  const chapter = PRESEEDED_CHAPTER_LAWS_OF_MOTION;

  const lessonPractices = chapter.concepts.map((concept) => {
    const matchingDeck = decks.find(
      (d) =>
        d.chapter_id === chapterId &&
        d.deck_type === 'concept_practice' &&
        d.concept_id === concept.id
    );
    return {
      conceptId: concept.id,
      title: concept.title,
      sequenceOrder: concept.sequence_order,
      deckId: matchingDeck?.id || `deck-pool-lesson-${concept.sequence_order}`,
      questionCount: matchingDeck?.question_count || 0,
    };
  });

  // Cumulative quizzes for N >= 2 up to max concepts
  const cumulativeQuizzes: ChapterPoolSummary['cumulativeQuizzes'] = [];
  const maxOrder = Math.max(...chapter.concepts.map((c) => c.sequence_order));
  for (let order = 2; order <= maxOrder; order++) {
    const matchingDeck = decks.find(
      (d) =>
        d.chapter_id === chapterId &&
        d.deck_type === 'integration_quiz' &&
        d.up_to_concept_order === order
    );
    cumulativeQuizzes.push({
      upToOrder: order,
      title: `Cumulative Integration Quiz (Lessons 1..${order})`,
      deckId: matchingDeck?.id || `deck-pool-cumul-${order}`,
      questionCount: matchingDeck?.question_count || 0,
    });
  }

  const examDeck = decks.find(
    (d) => d.chapter_id === chapterId && d.deck_type === 'chapter_exam'
  );

  return {
    chapterId,
    lessonPractices,
    cumulativeQuizzes,
    chapterExam: {
      deckId: examDeck?.id || 'deck-exam-chapter-1',
      questionCount: examDeck?.question_count || 0,
    },
  };
}

/**
 * Saves parsed questions (from lib/parsers/pipe-parser) to a deck.
 */
export async function saveParsedQuestionsToDeck(
  deckId: string,
  validRows: ParsedQuestionRow[]
): Promise<{ count: number; questionIds: string[] }> {
  const insertedQuestionIds: string[] = [];

  if (isSupabaseConfigured) {
    try {
      for (let i = 0; i < validRows.length; i++) {
        const row = validRows[i];
        const optionsJson =
          row.questionType === 'mcq'
            ? row.options.map((opt, idx) => ({
                id: String.fromCharCode(65 + idx),
                text: opt,
              }))
            : [];

        const acceptedVariations = row.questionType === 'one_word' ? row.options : [];

        const { data: qData, error: qError } = await supabase
          .from('questions')
          .insert({
            deck_id: deckId,
            question_type: row.questionType,
            cognitive_level: row.thinkingLevel,
            prompt_text: row.promptText,
            correct_answer: row.correctAnswer,
            options_json: optionsJson,
            accepted_variations: acceptedVariations,
            explanation: row.explanation,
            hints: row.hints,
            sort_order: i,
          })
          .select('id')
          .single();

        if (!qError && qData) {
          insertedQuestionIds.push(qData.id);
        }
      }

      if (insertedQuestionIds.length > 0) {
        return { count: insertedQuestionIds.length, questionIds: insertedQuestionIds };
      }
    } catch (err) {
      console.warn('[DeckAPI] Supabase question insertion failed, saving to local store:', err);
    }
  }

  // Fallback local storage
  const storedDecks = await getStoredDecks();
  const targetDeck = storedDecks.find((d) => d.id === deckId);
  if (targetDeck) {
    targetDeck.question_count += validRows.length;
    await saveStoredDecks(storedDecks);
  }

  // Update question cache
  try {
    const rawQ = await appStorage.getItem(STORAGE_KEY_QUESTIONS);
    const existingQ = rawQ ? JSON.parse(rawQ) : {};
    existingQ[deckId] = [...(existingQ[deckId] || []), ...validRows];
    await appStorage.setItem(STORAGE_KEY_QUESTIONS, JSON.stringify(existingQ));
  } catch (e) {
    console.warn('[DeckAPI] Failed to cache questions locally:', e);
  }

  return {
    count: validRows.length,
    questionIds: validRows.map((_, idx) => `q-local-${Date.now()}-${idx}`),
  };
}

/**
 * Assigns a deck to one or more students.
 */
export async function assignDeckToStudents(
  deckId: string,
  studentIds: string[],
  assignedBy?: string | null
): Promise<{ success: boolean; count: number }> {
  if (isSupabaseConfigured && studentIds.length > 0) {
    try {
      const rows = studentIds.map((studentId) => ({
        deck_id: deckId,
        student_id: studentId,
        assigned_by: assignedBy || null,
      }));

      const { error } = await supabase
        .from('student_assigned_decks')
        .upsert(rows, { onConflict: 'student_id,deck_id' });

      if (!error) {
        return { success: true, count: studentIds.length };
      }
    } catch (err) {
      console.warn('[DeckAPI] Supabase assignDeckToStudents error, updating local store:', err);
    }
  }

  // Fallback local store
  const storedDecks = await getStoredDecks();
  const targetDeck = storedDecks.find((d) => d.id === deckId);
  if (targetDeck) {
    targetDeck.assigned_student_ids = Array.from(
      new Set([...(targetDeck.assigned_student_ids || []), ...studentIds])
    );
    await saveStoredDecks(storedDecks);
  }

  return { success: true, count: studentIds.length };
}

/**
 * Fetches teacher's students for the assignment modal.
 */
export async function fetchTeacherStudents(teacherId?: string | null): Promise<TeacherStudentItem[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('teacher_students')
        .select('student:profiles!teacher_students_student_id_fkey(id, full_name)');

      if (!error && data && data.length > 0) {
        return data
          .map((row: any) => ({
            id: row.student?.id,
            full_name: row.student?.full_name || 'Student',
          }))
          .filter((s) => Boolean(s.id));
      }
    } catch (err) {
      console.warn('[DeckAPI] Supabase fetchTeacherStudents error, returning demo students:', err);
    }
  }

  return DEMO_STUDENTS;
}
