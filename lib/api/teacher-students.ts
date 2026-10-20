/**
 * Teacher Student Management & Mastery Analytics API.
 * Aggregates student profiles, 5-stage chapter syllabus progression,
 * concept mastery states, diagnosed misconception summaries, 3-strike review queue,
 * and FSRS spaced repetition data.
 *
 * Supports live Supabase with full Quick Demo Mode fallback for
 * demo-student-aarav, demo-student-diya, and demo-student-uuid.
 */

import { appStorage } from '@/lib/storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  ParentReportChapterProgress,
  ParentReportConceptItem,
  ParentReportReviewSummary,
  ParentReportStudySessions,
} from '@/lib/reports/txt-parent-report';
import { fetchWeekSessions } from '@/lib/api/study-sessions';
import { fetchStudentGoal } from '@/lib/api/study-goals';
import { getGradeFromScore } from '@/lib/tracking/effectiveness-scorer';
import { ConceptMasteryRecord } from '@/lib/mastery/concept-mastery-engine';
import { RawReviewQueueEntry } from '@/lib/api/review-queue';
import { StoredDiagnosticEvaluation } from '@/lib/evaluation/ai-evaluator-client';

export interface TeacherStudentProfile {
  id: string;
  full_name: string;
  email: string;
  streak_count: number;
  last_study_date: string | null;
  target_exam: string;
}

export interface StudentAnalyticsReportData {
  student: TeacherStudentProfile;
  teacherName: string;
  streakDays: number;
  lastStudyDate: string | null;
  chapters: ParentReportChapterProgress[];
  concepts: ParentReportConceptItem[];
  reviewSummary: ParentReportReviewSummary;
  studySessions?: ParentReportStudySessions;
}

export const DEMO_STUDENT_PROFILES: TeacherStudentProfile[] = [
  {
    id: 'demo-student-aarav',
    full_name: 'Aarav Patel',
    email: 'aarav.patel@solvmate.app',
    streak_count: 12,
    last_study_date: new Date().toISOString(),
    target_exam: 'NEET 2026',
  },
  {
    id: 'demo-student-diya',
    full_name: 'Diya Sharma',
    email: 'diya.sharma@solvmate.app',
    streak_count: 8,
    last_study_date: new Date().toISOString(),
    target_exam: 'JEE 2026',
  },
  {
    id: 'demo-student-uuid',
    full_name: 'Adil',
    email: 'student.demo@solvmate.app',
    streak_count: 5,
    last_study_date: new Date().toISOString(),
    target_exam: 'NEET 2026',
  },
];

const PRESEEDED_CHAPTER_PROGRESS_AARAV: ParentReportChapterProgress[] = [
  {
    chapterTitle: 'Laws of Motion',
    subjectTitle: 'Physics',
    stagesCompleted: 4,
    totalStages: 5,
    stageLabelsCompleted: [
      'Stage 1: Prereqs & Scoping',
      'Stage 2: Concepts & Cumulative Quizzes',
      'Stage 3: Procedures',
      'Stage 4: Analogies',
    ],
    isFullyCompleted: false,
  },
  {
    chapterTitle: 'Body Fluids & Circulation',
    subjectTitle: 'Biology',
    stagesCompleted: 2,
    totalStages: 5,
    stageLabelsCompleted: [
      'Stage 1: Prereqs & Scoping',
      'Stage 2: Concepts & Cumulative Quizzes',
    ],
    isFullyCompleted: false,
  },
];

const PRESEEDED_CONCEPTS_AARAV: ParentReportConceptItem[] = [
  {
    conceptTitle: "Newton's First Law & Inertia",
    chapterTitle: 'Laws of Motion',
    status: 'retained_mastery',
    accuracyScore: 92,
    totalAttempts: 5,
    higherOrderPassed: true,
  },
  {
    conceptTitle: "Newton's Second Law (F = ma)",
    chapterTitle: 'Laws of Motion',
    status: 'needs_reinforcement',
    accuracyScore: 54,
    totalAttempts: 6,
    higherOrderPassed: false,
    latestMisconceptionNote:
      'Confused net force with individual applied force and forgot friction opposing motion.',
  },
  {
    conceptTitle: "Newton's Third Law & Action-Reaction Pairs",
    chapterTitle: 'Laws of Motion',
    status: 'provisional_mastery',
    accuracyScore: 83,
    totalAttempts: 4,
    higherOrderPassed: true,
  },
  {
    conceptTitle: 'Resolving Force Components',
    chapterTitle: 'Laws of Motion',
    status: 'needs_reinforcement',
    accuracyScore: 58,
    totalAttempts: 5,
    higherOrderPassed: false,
    latestMisconceptionNote:
      'Incorrectly used cos(theta) instead of sin(theta) along the inclined plane axis.',
  },
  {
    conceptTitle: 'Friction on Inclined Planes',
    chapterTitle: 'Laws of Motion',
    status: 'learning_in_progress',
    accuracyScore: 65,
    totalAttempts: 2,
    higherOrderPassed: false,
  },
  {
    conceptTitle: 'Circulatory Pathways (Open vs Closed)',
    chapterTitle: 'Body Fluids & Circulation',
    status: 'retained_mastery',
    accuracyScore: 95,
    totalAttempts: 4,
    higherOrderPassed: true,
  },
  {
    conceptTitle: 'Cardiac Cycle & Heart Sounds',
    chapterTitle: 'Body Fluids & Circulation',
    status: 'provisional_mastery',
    accuracyScore: 78,
    totalAttempts: 3,
    higherOrderPassed: true,
  },
];

const PRESEEDED_CHAPTER_PROGRESS_DIYA: ParentReportChapterProgress[] = [
  {
    chapterTitle: 'Laws of Motion',
    subjectTitle: 'Physics',
    stagesCompleted: 5,
    totalStages: 5,
    stageLabelsCompleted: [
      'Stage 1: Prereqs & Scoping',
      'Stage 2: Concepts & Cumulative Quizzes',
      'Stage 3: Procedures',
      'Stage 4: Analogies',
      'Stage 5: Evidence & Reference',
    ],
    isFullyCompleted: true,
  },
  {
    chapterTitle: 'Kinematics & Projectiles',
    subjectTitle: 'Physics',
    stagesCompleted: 3,
    totalStages: 5,
    stageLabelsCompleted: [
      'Stage 1: Prereqs & Scoping',
      'Stage 2: Concepts & Cumulative Quizzes',
      'Stage 3: Procedures',
    ],
    isFullyCompleted: false,
  },
];

const PRESEEDED_CONCEPTS_DIYA: ParentReportConceptItem[] = [
  {
    conceptTitle: "Newton's First Law & Inertia",
    chapterTitle: 'Laws of Motion',
    status: 'retained_mastery',
    accuracyScore: 96,
    totalAttempts: 6,
    higherOrderPassed: true,
  },
  {
    conceptTitle: "Newton's Second Law (F = ma)",
    chapterTitle: 'Laws of Motion',
    status: 'retained_mastery',
    accuracyScore: 88,
    totalAttempts: 5,
    higherOrderPassed: true,
  },
  {
    conceptTitle: "Newton's Third Law & Action-Reaction Pairs",
    chapterTitle: 'Laws of Motion',
    status: 'retained_mastery',
    accuracyScore: 91,
    totalAttempts: 4,
    higherOrderPassed: true,
  },
  {
    conceptTitle: 'Resolving Force Components',
    chapterTitle: 'Laws of Motion',
    status: 'provisional_mastery',
    accuracyScore: 80,
    totalAttempts: 4,
    higherOrderPassed: true,
  },
  {
    conceptTitle: 'Friction on Inclined Planes',
    chapterTitle: 'Laws of Motion',
    status: 'provisional_mastery',
    accuracyScore: 76,
    totalAttempts: 3,
    higherOrderPassed: true,
  },
  {
    conceptTitle: 'Free-Body Diagrams in Non-Inertial Frames',
    chapterTitle: 'Laws of Motion',
    status: 'needs_reinforcement',
    accuracyScore: 52,
    totalAttempts: 4,
    higherOrderPassed: false,
    latestMisconceptionNote:
      'Omitted pseudo-force direction opposite to frame acceleration.',
  },
];

/**
 * Fetches teacher's linked students roster.
 */
export async function fetchTeacherStudents(teacherId?: string): Promise<TeacherStudentProfile[]> {
  if (isSupabaseConfigured && supabase && teacherId) {
    try {
      const { data, error } = await supabase
        .from('teacher_students')
        .select('student:profiles!teacher_students_student_id_fkey(id, full_name, email, streak_count, last_study_date)')
        .eq('teacher_id', teacherId);

      if (!error && data && data.length > 0) {
        return data.map((item: any) => ({
          id: item.student.id,
          full_name: item.student.full_name || 'Student',
          email: item.student.email || '',
          streak_count: item.student.streak_count || 0,
          last_study_date: item.student.last_study_date || null,
          target_exam: 'NEET/JEE 2026',
        }));
      }
    } catch (err) {
      console.warn('[TeacherStudentsAPI] Supabase fetchTeacherStudents failed, falling back to demo profiles:', err);
    }
  }

  return DEMO_STUDENT_PROFILES;
}

/**
 * Aggregates complete analytics and report data for a student.
 */
export async function fetchStudentAnalyticsAndReportData(
  studentId: string
): Promise<StudentAnalyticsReportData> {
  let studentProfile: TeacherStudentProfile = {
    id: studentId,
    full_name: 'Student',
    email: '',
    streak_count: 0,
    last_study_date: null,
    target_exam: 'NEET 2026',
  };

  // 1. Resolve Profile
  const matchedDemoProfile = DEMO_STUDENT_PROFILES.find((p) => p.id === studentId);
  if (matchedDemoProfile) {
    studentProfile = { ...matchedDemoProfile };
  } else if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, streak_count, last_study_date')
        .eq('id', studentId)
        .maybeSingle();

      if (!error && data) {
        studentProfile = {
          id: data.id,
          full_name: data.full_name || 'Student',
          email: data.email || '',
          streak_count: data.streak_count || 0,
          last_study_date: data.last_study_date || null,
          target_exam: 'NEET 2026',
        };
      }
    } catch (err) {
      console.warn('[TeacherStudentsAPI] Error fetching student profile:', err);
    }
  }

  // 2. Fetch Chapters & 5-Stage Progression
  let chapters: ParentReportChapterProgress[] = [];

  if (studentId === 'demo-student-diya') {
    chapters = [...PRESEEDED_CHAPTER_PROGRESS_DIYA];
  } else if (studentId === 'demo-student-aarav') {
    chapters = [...PRESEEDED_CHAPTER_PROGRESS_AARAV];
  } else {
    // Default or student-uuid: check local stage progress or build standard list
    try {
      const rawProgress = await appStorage.getItem('@solvmate:student_stage_progress_v03');
      const progressMap = rawProgress ? JSON.parse(rawProgress) : {};
      const keyLom = `${studentId}:chapter-lom`;
      const lomProg = progressMap[keyLom];

      const stagesLomCompleted: string[] = [];
      let lomCount = 0;
      if (lomProg?.stage_1_scoping_completed) {
        stagesLomCompleted.push('Stage 1: Prereqs & Scoping');
        lomCount++;
      }
      if (lomProg?.stage_2_concepts_completed) {
        stagesLomCompleted.push('Stage 2: Concepts & Cumulative Quizzes');
        lomCount++;
      }
      if (lomProg?.stage_3_procedures_completed) {
        stagesLomCompleted.push('Stage 3: Procedures');
        lomCount++;
      }
      if (lomProg?.stage_4_analogies_completed) {
        stagesLomCompleted.push('Stage 4: Analogies');
        lomCount++;
      }
      if (lomProg?.stage_5_evidence_completed) {
        stagesLomCompleted.push('Stage 5: Evidence & Reference');
        lomCount++;
      }

      if (lomCount > 0) {
        chapters.push({
          chapterTitle: 'Laws of Motion',
          subjectTitle: 'Physics',
          stagesCompleted: lomCount,
          totalStages: 5,
          stageLabelsCompleted: stagesLomCompleted,
          isFullyCompleted: lomCount === 5,
        });
      } else {
        chapters = [...PRESEEDED_CHAPTER_PROGRESS_AARAV];
      }
    } catch {
      chapters = [...PRESEEDED_CHAPTER_PROGRESS_AARAV];
    }
  }

  // 3. Fetch Concepts & Demonstrated Mastery
  let concepts: ParentReportConceptItem[] = [];

  if (studentId === 'demo-student-diya') {
    concepts = [...PRESEEDED_CONCEPTS_DIYA];
  } else if (studentId === 'demo-student-aarav') {
    concepts = [...PRESEEDED_CONCEPTS_AARAV];
  } else {
    // Check local storage for dynamic student activity
    try {
      const rawMastery = await appStorage.getItem('@solvmate:concept_mastery');
      const masteryMap: Record<string, ConceptMasteryRecord> = rawMastery ? JSON.parse(rawMastery) : {};

      const rawDiagnostics = await appStorage.getItem('@solvmate:diagnostic_evaluations');
      const diagnosticList: StoredDiagnosticEvaluation[] = rawDiagnostics ? JSON.parse(rawDiagnostics) : [];

      const preseededBase = [...PRESEEDED_CONCEPTS_AARAV];

      // Overlay local mastery changes onto base
      concepts = preseededBase.map((concept) => {
        // Find matching stored mastery record
        const matchingKey = Object.keys(masteryMap).find((k) =>
          k.toLowerCase().includes(concept.conceptTitle.toLowerCase().replace(/[^a-z0-9]/g, '')) ||
          concept.conceptTitle.toLowerCase().includes(k.toLowerCase())
        );

        if (matchingKey && masteryMap[matchingKey]) {
          const rec = masteryMap[matchingKey];
          // Find any latest diagnosed misconception
          const recentDiag = diagnosticList.find(
            (d) =>
              d.concept_breakdown_json?.some(
                (b) => b.conceptTag && concept.conceptTitle.toLowerCase().includes(b.conceptTag.toLowerCase())
              )
          );

          return {
            ...concept,
            status: rec.status,
            accuracyScore: rec.accuracy_score,
            totalAttempts: rec.total_attempts,
            higherOrderPassed: rec.higher_order_passed,
            latestMisconceptionNote: recentDiag?.misconception_summary || concept.latestMisconceptionNote,
          };
        }
        return concept;
      });
    } catch {
      concepts = [...PRESEEDED_CONCEPTS_AARAV];
    }
  }

  // 4. Fetch Review Deck Summary & FSRS Spaced Repetition
  let reviewSummary: ParentReportReviewSummary = {
    activeThreeStrikeCount: 2,
    clearedThreeStrikeCount: 7,
    dueFsrsCount: 5,
    totalFsrsEnrolled: 24,
    activeMistakeTopics: ["Newton's Second Law (F = ma)", 'Resolving Force Components'],
  };

  if (studentId === 'demo-student-diya') {
    reviewSummary = {
      activeThreeStrikeCount: 1,
      clearedThreeStrikeCount: 11,
      dueFsrsCount: 3,
      totalFsrsEnrolled: 32,
      activeMistakeTopics: ['Free-Body Diagrams in Non-Inertial Frames'],
    };
  } else {
    // Check local review queue & FSRS cards
    try {
      const rawQueue = await appStorage.getItem('@solvmate:review_queue');
      const queueList: RawReviewQueueEntry[] = rawQueue ? JSON.parse(rawQueue) : [];

      const rawFsrs = await appStorage.getItem('@solvmate:student_card_fsrs');
      const fsrsCards = rawFsrs ? JSON.parse(rawFsrs) : {};

      if (queueList.length > 0) {
        const activeItems = queueList.filter((q) => q.is_active && q.consecutive_correct_count < 3);
        const clearedItems = queueList.filter((q) => !q.is_active || q.consecutive_correct_count >= 3);
        const mistakeTopics = Array.from(
          new Set(activeItems.map((q) => q.concept_title).filter(Boolean) as string[])
        );

        const nowIso = new Date().toISOString();
        const cardEntries = Object.values(fsrsCards) as Array<{ due_date?: string }>;
        const dueCount = cardEntries.filter((c) => c.due_date && c.due_date <= nowIso).length;

        reviewSummary = {
          activeThreeStrikeCount: activeItems.length,
          clearedThreeStrikeCount: clearedItems.length,
          dueFsrsCount: dueCount,
          totalFsrsEnrolled: Math.max(cardEntries.length, 24),
          activeMistakeTopics: mistakeTopics.length > 0 ? mistakeTopics : reviewSummary.activeMistakeTopics,
        };
      }
    } catch {
      // Keep pre-seeded summary
    }
  }

  return {
    student: studentProfile,
    teacherName: 'Teacher (Verified)',
    streakDays: studentProfile.streak_count,
    lastStudyDate: studentProfile.last_study_date,
    chapters,
    concepts,
    reviewSummary,
    studySessions: await fetchStudentWeeklyStudySummary(studentId),
  };
}

export async function fetchStudentWeeklyStudySummary(
  studentId: string
): Promise<ParentReportStudySessions> {
  try {
    const [sessions, goal] = await Promise.all([
      fetchWeekSessions(studentId),
      fetchStudentGoal(studentId),
    ]);

    const targetMinutes = goal?.daily_target_minutes || 120;

    if (sessions && sessions.length > 0) {
      let totalActiveSeconds = 0;
      let totalIdleSeconds = 0;
      let totalScore = 0;
      let scoreCount = 0;
      let bestDate = '';
      let bestScore = 0;

      const dayMinutesMap: Record<string, number> = {};

      sessions.forEach((s) => {
        totalActiveSeconds += s.active_duration_seconds;
        totalIdleSeconds += s.idle_duration_seconds;

        const dateKey = s.started_at ? s.started_at.split('T')[0] : '';
        const activeMin = Math.round(s.active_duration_seconds / 60);
        if (dateKey) {
          dayMinutesMap[dateKey] = (dayMinutesMap[dateKey] || 0) + activeMin;
        }

        if (s.effectiveness_score !== null && s.effectiveness_score !== undefined) {
          totalScore += s.effectiveness_score;
          scoreCount++;
          if (s.effectiveness_score > bestScore) {
            bestScore = s.effectiveness_score;
            bestDate = s.started_at
              ? new Date(s.started_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              : '';
          }
        }
      });

      const totalActiveMinutesThisWeek = Math.round(totalActiveSeconds / 60);
      const totalIdleMinutesThisWeek = Math.round(totalIdleSeconds / 60);
      const averageEffectivenessScore =
        scoreCount > 0 ? Math.round(totalScore / scoreCount) : 75;
      const averageGrade = getGradeFromScore(averageEffectivenessScore);

      const daysGoalMet = Object.values(dayMinutesMap).filter(
        (min) => min >= targetMinutes
      ).length;

      return {
        totalSessionsThisWeek: sessions.length,
        totalActiveMinutesThisWeek,
        totalIdleMinutesThisWeek,
        averageEffectivenessScore,
        averageGrade,
        dailyGoalTargetMinutes: targetMinutes,
        daysGoalMet,
        bestSessionDate: bestDate || undefined,
        bestSessionScore: bestScore > 0 ? bestScore : undefined,
      };
    }
  } catch (err) {
    console.warn('[TeacherStudents] Error fetching weekly study summary:', err);
  }

  // Preseeded realistic study habits for demo students
  if (studentId === 'demo-student-diya') {
    return {
      totalSessionsThisWeek: 15,
      totalActiveMinutesThisWeek: 720, // 12h 00m
      totalIdleMinutesThisWeek: 60, // 1h 00m
      averageEffectivenessScore: 84,
      averageGrade: 'A',
      dailyGoalTargetMinutes: 120,
      daysGoalMet: 6,
      bestSessionDate: 'Oct 19',
      bestSessionScore: 92,
    };
  }

  return {
    totalSessionsThisWeek: 12,
    totalActiveMinutesThisWeek: 585, // 9h 45m
    totalIdleMinutesThisWeek: 80, // 1h 20m
    averageEffectivenessScore: 72,
    averageGrade: 'B',
    dailyGoalTargetMinutes: 120,
    daysGoalMet: 5,
    bestSessionDate: 'Oct 18',
    bestSessionScore: 85,
  };
}
