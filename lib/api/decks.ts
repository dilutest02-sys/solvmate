/**
 * Deck API Service.
 * Manages deck creation, bulk question insertion, concept tagging,
 * rubric criteria storage, and student deck assignments.
 * Supports Supabase with automatic AsyncStorage / in-memory fallback for Demo Mode.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Deck, DeckType, Question } from '@/types/database';
import { ParsedQuestionRow } from '@/lib/parsers/pipe-parser';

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

const STORAGE_KEY_DECKS = '@solvmate:teacher_decks';
const STORAGE_KEY_QUESTIONS = '@solvmate:deck_questions';
const STORAGE_KEY_ASSIGNMENTS = '@solvmate:deck_assignments';

// Pre-seeded starter decks for instant verification & demo testing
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
  {
    id: 'deck-demo-3',
    teacher_id: 'demo-teacher-uuid',
    title: 'NEET 2026 High-Yield Physics & Biology Diagnostics',
    description: 'Diagnostic exam questions evaluating step-by-step misconception reasoning.',
    deck_type: 'chapter_exam',
    chapter_id: null,
    concept_id: null,
    up_to_concept_order: null,
    created_at: new Date('2026-10-17T09:00:00Z').toISOString(),
    question_count: 4,
    assigned_student_ids: [],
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
    return JSON.parse(raw);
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
 * Fetches all decks for a teacher, including question counts.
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
          const qCount = Array.isArray(d.questions) && d.questions[0] ? (d.questions[0] as { count: number }).count : 0;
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

  // Fallback to local store
  return getStoredDecks();
}

/**
 * Creates a new deck.
 */
export async function createDeck(params: CreateDeckParams): Promise<DeckWithStats> {
  const newDeckId = `deck-${Date.now()}`;
  const nowIso = new Date().toISOString();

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
 * Saves parsed questions (from lib/parsers/pipe-parser) to a deck.
 * Inserts rows into questions, question_concepts, and question_rubric_criteria.
 */
export async function saveParsedQuestionsToDeck(
  deckId: string,
  validRows: ParsedQuestionRow[]
): Promise<{ count: number; questionIds: string[] }> {
  const insertedQuestionIds: string[] = [];

  try {
    // Attempt Supabase insert
    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];

      const optionsJson =
        row.questionType === 'mcq'
          ? row.options.map((opt, idx) => ({
              id: String.fromCharCode(65 + idx),
              text: opt,
            }))
          : [];

      const acceptedVariations =
        row.questionType === 'one_word' ? row.options : [];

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
        const qId = qData.id;
        insertedQuestionIds.push(qId);

        // Concept tags
        if (row.conceptTags.length > 0) {
          const conceptInserts = row.conceptTags.map((tag) => ({
            question_id: qId,
            tag_label: tag,
            concept_id: null,
          }));
          await supabase.from('question_concepts').insert(conceptInserts);
        }

        // Rubric criteria
        if (row.rubricCriteria.length > 0) {
          const rubricInserts = row.rubricCriteria.map((r) => ({
            question_id: qId,
            concept_tag: r.conceptTag || 'general',
            criterion_text: r.criterionText,
            max_points: r.maxPoints,
          }));
          await supabase.from('question_rubric_criteria').insert(rubricInserts);
        }
      }
    }

    if (insertedQuestionIds.length > 0) {
      return { count: insertedQuestionIds.length, questionIds: insertedQuestionIds };
    }
  } catch (err) {
    console.warn('[DeckAPI] Supabase question insertion failed, saving to local store:', err);
  }

  // Fallback local storage
  const storedDecks = await getStoredDecks();
  const targetDeck = storedDecks.find((d) => d.id === deckId);
  if (targetDeck) {
    targetDeck.question_count += validRows.length;
    await saveStoredDecks(storedDecks);
  }

  // Also persist parsed questions in local questions cache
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
  try {
    if (studentIds.length > 0) {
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
    }
  } catch (err) {
    console.warn('[DeckAPI] Supabase assignDeckToStudents error, updating local store:', err);
  }

  // Fallback local store
  const storedDecks = await getStoredDecks();
  const targetDeck = storedDecks.find((d) => d.id === deckId);
  if (targetDeck) {
    targetDeck.assigned_student_ids = Array.from(new Set([...(targetDeck.assigned_student_ids || []), ...studentIds]));
    await saveStoredDecks(storedDecks);
  }

  return { success: true, count: studentIds.length };
}

/**
 * Fetches the teacher's students for the assignment modal.
 */
export async function fetchTeacherStudents(teacherId?: string | null): Promise<TeacherStudentItem[]> {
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

  return DEMO_STUDENTS;
}
