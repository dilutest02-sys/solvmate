/**
 * Review Queue & FSRS Data Service.
 * Enforces the 3-consecutive-correct unassisted exit rule for student mistake remediation.
 * Supports Supabase tables (student_review_queue, student_card_fsrs) with offline
 * AsyncStorage fallback (@solvmate:review_queue, @solvmate:student_card_fsrs) for Demo Mode.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { FsrsCardState } from '@/lib/fsrs/fsrs-scheduler';
import {
  computeReviewQueueTransition,
  ReviewQueueTransitionResult,
} from '@/lib/fsrs/review-queue-logic';
import { fetchQuestionById, SessionQuestion } from '@/lib/api/study';
import { PRESEEDED_CHAPTER_LAWS_OF_MOTION } from '@/lib/api/decks';

export const STORAGE_KEY_REVIEW_QUEUE = '@solvmate:review_queue';
export const STORAGE_KEY_FSRS_CARDS = '@solvmate:student_card_fsrs';
export const STORAGE_KEY_FSRS_CARDS_ALT = '@solvmate:fsrs_cards';

export interface RawReviewQueueEntry {
  id: string;
  student_id: string;
  question_id: string;
  concept_id: string | null;
  concept_title?: string;
  consecutive_correct_count: number;
  is_active: boolean;
  added_reason?: string;
  created_at: string;
}

export interface ReviewQueueCardItem {
  id: string;
  student_id: string;
  question_id: string;
  concept_id: string | null;
  concept_title: string;
  consecutive_correct_count: number; // 0, 1, or 2
  is_active: boolean;
  added_reason?: string;
  created_at: string;
  question: SessionQuestion;
}

export interface DueFsrsCardItem {
  id: string;
  student_id: string;
  question_id: string;
  deck_id?: string;
  card_state: FsrsCardState;
  due_date: string;
  question?: SessionQuestion;
  isDue: boolean;
}

export interface ReviewQueueCounts {
  totalActive: number;
  zeroStrikes: number; // 0/3
  oneStrike: number;   // 1/3
  twoStrikes: number;  // 2/3
}

/**
 * Pre-seeded realistic mistake queue entries for Demo Mode.
 * Demonstrates 0/3, 1/3, and 2/3 strike states immediately without prior manual misses.
 */
function getPreSeededDemoEntries(studentId: string): RawReviewQueueEntry[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'rq-demo-1',
      student_id: studentId,
      question_id: 'l1-q3',
      concept_id: 'concept-newton-2',
      concept_title: "Newton's Second Law (F = ma)",
      consecutive_correct_count: 0,
      is_active: true,
      added_reason: 'missed_in_practice_session',
      created_at: now,
    },
    {
      id: 'rq-demo-2',
      student_id: studentId,
      question_id: 'l2-q1',
      concept_id: 'concept-force-components',
      concept_title: 'Resolving Force Components',
      consecutive_correct_count: 1,
      is_active: true,
      added_reason: 'missed_in_integration_quiz',
      created_at: now,
    },
    {
      id: 'rq-demo-3',
      student_id: studentId,
      question_id: 'l3-q1',
      concept_id: 'concept-friction-inclined',
      concept_title: 'Friction on Inclined Planes',
      consecutive_correct_count: 2,
      is_active: true,
      added_reason: 'mistake_rubric_diagnosed',
      created_at: now,
    },
  ];
}

/**
 * Helper to resolve concept display title from concept ID.
 */
function resolveConceptTitle(conceptId?: string | null, fallbackTopic?: string): string {
  if (!conceptId && fallbackTopic) return fallbackTopic;
  if (!conceptId) return 'Mechanics Core';

  const match = PRESEEDED_CHAPTER_LAWS_OF_MOTION.concepts.find(
    (c) => c.id.toLowerCase() === conceptId.toLowerCase()
  );
  if (match) return match.title;

  return conceptId
    .replace(/^concept-/, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Fetches all active review queue items for a student.
 * If not initialized in Demo Mode, pre-seeds 3 realistic items (0/3, 1/3, 2/3 strikes).
 */
export async function fetchActiveReviewQueue(studentId: string): Promise<ReviewQueueCardItem[]> {
  let rawList: RawReviewQueueEntry[] = [];

  // Try Supabase first if configured
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('student_review_queue')
        .select('*')
        .eq('student_id', studentId)
        .eq('is_active', true);

      if (!error && Array.isArray(data) && data.length > 0) {
        rawList = data.map((d: any) => ({
          id: d.id,
          student_id: d.student_id,
          question_id: d.question_id,
          concept_id: d.concept_id,
          consecutive_correct_count: d.consecutive_correct_count ?? 0,
          is_active: d.is_active ?? true,
          added_reason: d.added_reason,
          created_at: d.created_at || new Date().toISOString(),
        }));
      }
    } catch (err) {
      console.warn('[ReviewQueueAPI] Supabase review queue fetch error, falling back to local:', err);
    }
  }

  // Fallback to local AsyncStorage
  if (rawList.length === 0) {
    try {
      const stored = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
      if (stored) {
        const parsed: RawReviewQueueEntry[] = JSON.parse(stored);
        rawList = parsed.filter(
          (item) => item.student_id === studentId && item.is_active && item.consecutive_correct_count < 3
        );
      } else {
        // Pre-seed demo entries for immediate playability
        rawList = getPreSeededDemoEntries(studentId);
        await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(rawList));
      }
    } catch (err) {
      console.warn('[ReviewQueueAPI] Local storage review queue error:', err);
      rawList = getPreSeededDemoEntries(studentId);
    }
  }

  // Hydrate each active entry with full SessionQuestion details
  const hydratedItems: ReviewQueueCardItem[] = [];

  for (const entry of rawList) {
    if (!entry.is_active || entry.consecutive_correct_count >= 3) continue;

    const question = await fetchQuestionById(entry.question_id);
    if (question) {
      hydratedItems.push({
        id: entry.id,
        student_id: entry.student_id,
        question_id: entry.question_id,
        concept_id: entry.concept_id || question.concept_tags[0] || null,
        concept_title: resolveConceptTitle(
          entry.concept_id || question.concept_tags[0],
          question.topic
        ),
        consecutive_correct_count: entry.consecutive_correct_count,
        is_active: entry.is_active,
        added_reason: entry.added_reason,
        created_at: entry.created_at,
        question,
      });
    }
  }

  return hydratedItems;
}

/**
 * Returns breakdown counts of active review queue cards (0/3, 1/3, 2/3 strikes).
 */
export async function fetchReviewQueueCounts(studentId: string): Promise<ReviewQueueCounts> {
  const activeItems = await fetchActiveReviewQueue(studentId);
  return {
    totalActive: activeItems.length,
    zeroStrikes: activeItems.filter((i) => i.consecutive_correct_count === 0).length,
    oneStrike: activeItems.filter((i) => i.consecutive_correct_count === 1).length,
    twoStrikes: activeItems.filter((i) => i.consecutive_correct_count === 2).length,
  };
}

/**
 * Enrolls a missed question into the Review Queue with consecutive_correct_count = 0.
 */
export async function enrollQuestionInReviewQueue(
  studentId: string,
  questionId: string,
  conceptId?: string | null,
  reason?: string
): Promise<void> {
  // Update local storage
  try {
    const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
    const queue: RawReviewQueueEntry[] = rawQueue ? JSON.parse(rawQueue) : [];
    const existingIdx = queue.findIndex(
      (q) => q.question_id === questionId && q.student_id === studentId
    );

    if (existingIdx >= 0) {
      queue[existingIdx].consecutive_correct_count = 0;
      queue[existingIdx].is_active = true;
      if (conceptId) queue[existingIdx].concept_id = conceptId;
      if (reason) queue[existingIdx].added_reason = reason;
    } else {
      queue.push({
        id: `rq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        student_id: studentId,
        question_id: questionId,
        concept_id: conceptId || null,
        consecutive_correct_count: 0,
        is_active: true,
        added_reason: reason || 'missed_question',
        created_at: new Date().toISOString(),
      });
    }

    await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(queue));
  } catch (err) {
    console.warn('[ReviewQueueAPI] Error updating local review queue on enroll:', err);
  }

  // Update Supabase if configured
  if (isSupabaseConfigured) {
    try {
      await supabase.from('student_review_queue').upsert(
        {
          student_id: studentId,
          question_id: questionId,
          concept_id: conceptId || null,
          consecutive_correct_count: 0,
          is_active: true,
          added_reason: reason || 'missed_question',
        },
        { onConflict: 'student_id,question_id' }
      );
    } catch (err) {
      console.warn('[ReviewQueueAPI] Supabase review queue upsert error:', err);
    }
  }
}

/**
 * Records an attempt during a Review Deck session:
 * - Computes consecutive_correct_count transition via computeReviewQueueTransition.
 * - If unassisted correct and count reaches 3: sets is_active = false (cleared!).
 * - If incorrect or used hint: resets count to 0.
 */
export async function recordReviewQueueAttempt(params: {
  studentId: string;
  questionId: string;
  isCorrect: boolean;
  usedHint: boolean;
}): Promise<ReviewQueueTransitionResult> {
  const { studentId, questionId, isCorrect, usedHint } = params;

  // 1. Fetch current entry
  let currentEntry: RawReviewQueueEntry | undefined;
  let allEntries: RawReviewQueueEntry[] = [];

  try {
    const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
    allEntries = rawQueue ? JSON.parse(rawQueue) : [];
    currentEntry = allEntries.find(
      (e) => e.student_id === studentId && e.question_id === questionId
    );
  } catch (err) {
    console.warn('[ReviewQueueAPI] Error reading queue for transition:', err);
  }

  // 2. Compute transition result using pure logic engine
  const transition = computeReviewQueueTransition(
    currentEntry || { consecutive_correct_count: 0, is_active: true },
    isCorrect,
    usedHint
  );

  // 3. Persist updated entry in local storage
  if (currentEntry) {
    currentEntry.consecutive_correct_count = transition.consecutive_correct_count;
    currentEntry.is_active = transition.is_active;
  } else {
    allEntries.push({
      id: `rq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      student_id: studentId,
      question_id: questionId,
      concept_id: null,
      consecutive_correct_count: transition.consecutive_correct_count,
      is_active: transition.is_active,
      created_at: new Date().toISOString(),
    });
  }

  try {
    await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(allEntries));
  } catch (err) {
    console.warn('[ReviewQueueAPI] Error saving updated queue after attempt:', err);
  }

  // 4. Persist in Supabase if configured
  if (isSupabaseConfigured) {
    try {
      await supabase
        .from('student_review_queue')
        .update({
          consecutive_correct_count: transition.consecutive_correct_count,
          is_active: transition.is_active,
        })
        .eq('student_id', studentId)
        .eq('question_id', questionId);
    } catch (err) {
      console.warn('[ReviewQueueAPI] Supabase review queue update error:', err);
    }
  }

  return transition;
}

/**
 * Fetches all FSRS cards currently due (due_date <= NOW()) for a student.
 * Checks both @solvmate:student_card_fsrs and @solvmate:fsrs_cards, plus Stage 5 Evidence facts.
 */
export async function fetchDueFsrsCards(studentId: string): Promise<DueFsrsCardItem[]> {
  const now = new Date().toISOString();
  const dueItems: DueFsrsCardItem[] = [];

  // 1. Try Supabase first
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('student_card_fsrs')
        .select('*')
        .eq('student_id', studentId)
        .lte('due_date', now);

      if (!error && Array.isArray(data)) {
        for (const row of data) {
          const q = await fetchQuestionById(row.question_id);
          dueItems.push({
            id: row.id,
            student_id: row.student_id,
            question_id: row.question_id,
            card_state: {
              state: ((row.state as unknown as number) as 0 | 1 | 2 | 3) ?? 0,
              stability: row.stability,
              difficulty: row.difficulty,
              elapsed_days: row.elapsed_days,
              scheduled_days: row.scheduled_days,
              reps: row.reps,
              lapses: row.lapses,
              last_review: row.last_review,
              due_date: row.due_date,
            },
            due_date: row.due_date,
            question: q || undefined,
            isDue: true,
          });
        }
        return dueItems;
      }
    } catch (err) {
      console.warn('[ReviewQueueAPI] Supabase FSRS due cards error, checking local:', err);
    }
  }

  // 2. Check local storage keys
  const localKeys = [STORAGE_KEY_FSRS_CARDS, STORAGE_KEY_FSRS_CARDS_ALT];
  for (const key of localKeys) {
    try {
      const raw = await appStorage.getItem(key);
      if (raw) {
        const cardMap: Record<string, FsrsCardState> = JSON.parse(raw);
        for (const [cardKey, card] of Object.entries(cardMap)) {
          if (card.due_date && card.due_date <= now) {
            const questionId = cardKey.includes(':')
              ? cardKey.split(':')[1]
              : cardKey;
            const q = questionId ? await fetchQuestionById(questionId) : null;

            if (!dueItems.some((d) => d.question_id === questionId)) {
              dueItems.push({
                id: cardKey,
                student_id: studentId,
                question_id: questionId || cardKey,
                card_state: card,
                due_date: card.due_date,
                question: q || undefined,
                isDue: true,
              });
            }
          }
        }
      }
    } catch (err) {
      console.warn(`[ReviewQueueAPI] Error reading ${key}:`, err);
    }
  }

  return dueItems;
}
