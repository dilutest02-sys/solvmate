/**
 * Pure TypeScript Plain-Text (.txt) Parent Progress Report Generator.
 * ZERO React Native UI imports — 100% testable in isolation.
 *
 * Formats a clean, WhatsApp-friendly and .txt-exportable plain-text report
 * containing demonstrated concept mastery, 5-stage syllabus progress,
 * 3-strike mistake queue status, FSRS spaced repetition, and teacher recommendations.
 */

import { MasteryStatus } from '@/types/database';

export interface ParentReportChapterProgress {
  chapterTitle: string;
  subjectTitle: string;
  stagesCompleted: number; // 0..5
  totalStages: number;     // 5
  stageLabelsCompleted: string[];
  isFullyCompleted: boolean;
}

export interface ParentReportConceptItem {
  conceptTitle: string;
  chapterTitle: string;
  status: MasteryStatus;
  accuracyScore: number;
  totalAttempts: number;
  higherOrderPassed: boolean;
  latestMisconceptionNote?: string | null;
}

export interface ParentReportReviewSummary {
  activeThreeStrikeCount: number;
  clearedThreeStrikeCount: number;
  dueFsrsCount: number;
  totalFsrsEnrolled: number;
  activeMistakeTopics: string[];
}

export interface ParentReportStudySessions {
  totalSessionsThisWeek: number;
  totalActiveMinutesThisWeek: number;
  totalIdleMinutesThisWeek: number;
  averageEffectivenessScore: number; // 0-100
  averageGrade: string; // 'S' | 'A' | 'B' | 'C' | 'D' | 'F'
  dailyGoalTargetMinutes: number;
  daysGoalMet: number; // out of 7
  bestSessionDate?: string;
  bestSessionScore?: number;
}

export interface ParentReportInput {
  studySessions?: ParentReportStudySessions;
  studentName: string;
  studentEmail?: string;
  teacherName: string;
  generatedAtIso?: string;
  streakDays: number;
  lastStudyDate?: string | null;
  chapters: ParentReportChapterProgress[];
  concepts: ParentReportConceptItem[];
  reviewSummary: ParentReportReviewSummary;
  customTeacherNote?: string;
}

const DIVIDER_MAJOR = '========================================';
const DIVIDER_MINOR = '----------------------------------------';

function formatDurationHhMm(totalMinutes: number): string {
  const h = Math.floor(Math.max(0, totalMinutes) / 60);
  const m = Math.max(0, totalMinutes) % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

const STAGE_NAMES = [
  'Stage 1: Prereqs & Scoping',
  'Stage 2: Concepts & Cumulative Quizzes',
  'Stage 3: Procedures',
  'Stage 4: Analogies',
  'Stage 5: Evidence & Reference',
];

/**
 * Generates a constructive default recommendation based on Needs Reinforcement
 * concepts and active 3-strike items when no custom note is provided.
 */
function buildDefaultTeacherRecommendation(
  needsReinforcementConcepts: ParentReportConceptItem[],
  activeThreeStrikeCount: number
): string {
  if (needsReinforcementConcepts.length > 0) {
    const conceptNames = needsReinforcementConcepts
      .slice(0, 3)
      .map((c) => `"${c.conceptTitle}"`)
      .join(', ');
    const extraCount = needsReinforcementConcepts.length - 3;
    const extraLabel = extraCount > 0 ? ` and ${extraCount} other topic(s)` : '';

    return (
      `Priority Focus: Reinforce diagnosed concept gaps in ${conceptNames}${extraLabel}. ` +
      `Complete targeted 3-strike review queue questions and practice quiz checks before advancing to next chapter stages.`
    );
  }

  if (activeThreeStrikeCount > 0) {
    return (
      `Active Remediation: ${activeThreeStrikeCount} mistake card(s) remaining in the 3-strike review deck. ` +
      `Encourage student to achieve 3 consecutive unassisted correct answers to permanently clear them.`
    );
  }

  return (
    'Strong Demonstrated Understanding: All assessed concepts meet provisional or retained mastery standards. ' +
    'Maintain daily study streak and review due Stage 5 Evidence facts to protect long-term retention.'
  );
}

/**
 * Generates a clean, WhatsApp-friendly, pure plain-text (.txt) progress report.
 */
export function generateParentProgressReportTxt(input: ParentReportInput): string {
  const lines: string[] = [];

  const reportDate = input.generatedAtIso
    ? input.generatedAtIso.split('T')[0]
    : new Date().toISOString().split('T')[0];

  const lastActiveStr = input.lastStudyDate
    ? input.lastStudyDate.split('T')[0]
    : 'None';

  // 1. Header & Student Overview
  lines.push(DIVIDER_MAJOR);
  lines.push('SOLVMATE — STUDENT LEARNING & MASTERY REPORT');
  lines.push(DIVIDER_MAJOR);
  lines.push(`Student Name : ${input.studentName}`);
  if (input.studentEmail) {
    lines.push(`Student Email: ${input.studentEmail}`);
  }
  lines.push(`Teacher      : ${input.teacherName}`);
  lines.push(`Report Date  : ${reportDate}`);
  lines.push(`Study Streak : ${input.streakDays} days`);
  lines.push(`Last Active  : ${lastActiveStr}`);
  lines.push('');

  // 2. Section 1 — 5-Stage Syllabus & Chapter Progression
  lines.push(DIVIDER_MINOR);
  lines.push('SECTION 1 — 5-STAGE CHAPTER PROGRESSION');
  lines.push(DIVIDER_MINOR);

  if (input.chapters.length === 0) {
    lines.push('No chapter progression recorded yet.');
  } else {
    input.chapters.forEach((chapter) => {
      const completionLabel = chapter.isFullyCompleted
        ? 'Fully Completed'
        : `${chapter.stagesCompleted}/${chapter.totalStages || 5} Stages Complete`;

      lines.push(`* [${chapter.subjectTitle}] ${chapter.chapterTitle}`);
      lines.push(`  Progress: [${chapter.stagesCompleted}/${chapter.totalStages || 5} Stages Complete] (${completionLabel})`);

      STAGE_NAMES.forEach((stageName, idx) => {
        const stageNum = idx + 1;
        const isDone =
          chapter.stagesCompleted >= stageNum ||
          chapter.stageLabelsCompleted.some(
            (label) =>
              label.toLowerCase().includes(`stage ${stageNum}`) ||
              label.toLowerCase().includes(stageName.toLowerCase())
          );
        const marker = isDone ? '[✓]' : '[ ]';
        lines.push(`  ${marker} ${stageName}`);
      });
      lines.push('');
    });
    // Remove trailing blank if present
    if (lines[lines.length - 1] === '') {
      lines.pop();
    }
  }
  lines.push('');

  // 3. Section 2 — Demonstrated Concept Mastery Breakdown
  lines.push(DIVIDER_MINOR);
  lines.push('SECTION 2 — DEMONSTRATED CONCEPT MASTERY');
  lines.push(DIVIDER_MINOR);

  const retained = input.concepts.filter((c) => c.status === 'retained_mastery');
  const provisional = input.concepts.filter((c) => c.status === 'provisional_mastery');
  const needsReinforcement = input.concepts.filter((c) => c.status === 'needs_reinforcement');
  const inProgressOrNotAssessed = input.concepts.filter(
    (c) => c.status === 'learning_in_progress' || c.status === 'not_assessed'
  );

  // Group A: Retained Mastery
  lines.push(`✓ RETAINED MASTERY (Verified Across Time) [${retained.length}]:`);
  if (retained.length === 0) {
    lines.push('  (No concepts verified yet)');
  } else {
    retained.forEach((c) => {
      const hoLabel = c.higherOrderPassed ? 'Higher-Order Passed ✓' : 'Higher-Order Pending';
      lines.push(`  * ${c.conceptTitle} (${c.chapterTitle})`);
      lines.push(`    Accuracy: ${Math.round(c.accuracyScore)}% | Attempts: ${c.totalAttempts} | ${hoLabel}`);
    });
  }
  lines.push('');

  // Group B: Provisional Mastery
  lines.push(`◐ PROVISIONAL MASTERY (Passed Lesson & Higher-Order Check; Awaiting Delayed Recall) [${provisional.length}]:`);
  if (provisional.length === 0) {
    lines.push('  (No provisional concepts)');
  } else {
    provisional.forEach((c) => {
      const hoLabel = c.higherOrderPassed ? 'Higher-Order Passed ✓' : 'Higher-Order Pending';
      lines.push(`  * ${c.conceptTitle} (${c.chapterTitle})`);
      lines.push(`    Accuracy: ${Math.round(c.accuracyScore)}% | Attempts: ${c.totalAttempts} | ${hoLabel}`);
    });
  }
  lines.push('');

  // Group C: Needs Reinforcement
  lines.push(`! NEEDS REINFORCEMENT (Action Required) [${needsReinforcement.length}]:`);
  if (needsReinforcement.length === 0) {
    lines.push('  (No concepts requiring urgent reinforcement)');
  } else {
    needsReinforcement.forEach((c) => {
      const hoLabel = c.higherOrderPassed ? 'Higher-Order Passed ✓' : 'Higher-Order Pending';
      lines.push(`  * ${c.conceptTitle} (${c.chapterTitle})`);
      lines.push(`    Accuracy: ${Math.round(c.accuracyScore)}% | Attempts: ${c.totalAttempts} | ${hoLabel}`);
      if (c.latestMisconceptionNote) {
        lines.push(`    Diagnosed Gap: "${c.latestMisconceptionNote.trim()}"`);
      }
    });
  }
  lines.push('');

  // Group D: In Progress / Not Assessed
  lines.push(`○ IN PROGRESS / NOT YET ASSESSED [${inProgressOrNotAssessed.length}]:`);
  if (inProgressOrNotAssessed.length === 0) {
    lines.push('  (All concepts assessed)');
  } else {
    inProgressOrNotAssessed.forEach((c) => {
      const statusLabel = c.status === 'learning_in_progress' ? 'In Progress' : 'Not Assessed';
      lines.push(`  * ${c.conceptTitle} (${c.chapterTitle}) — ${statusLabel} (${Math.round(c.accuracyScore)}% accuracy, ${c.totalAttempts} attempts)`);
    });
  }
  lines.push('');

  // 4. Section 3 — Mistake Review Deck (3-Strike Rule) & Long-Term Memory (FSRS)
  lines.push(DIVIDER_MINOR);
  lines.push('SECTION 3 — MISTAKE REVIEW DECK & LONG-TERM MEMORY (FSRS)');
  lines.push(DIVIDER_MINOR);
  lines.push(`- Active 3-Strike Mistakes : ${input.reviewSummary.activeThreeStrikeCount} questions pending review`);
  lines.push(`- Cleared Mistakes (3/3)   : ${input.reviewSummary.clearedThreeStrikeCount} questions permanently cleared (3/3 consecutive unassisted correct)`);
  lines.push(`- Due FSRS Spaced Reviews  : ${input.reviewSummary.dueFsrsCount} cards due today`);
  lines.push(`- Total FSRS Memory Cards  : ${input.reviewSummary.totalFsrsEnrolled} Stage 5 facts & cards enrolled`);

  if (input.reviewSummary.activeMistakeTopics.length > 0) {
    lines.push(`- Active Mistake Topics    : ${input.reviewSummary.activeMistakeTopics.join(', ')}`);
  }
  lines.push('');

  // 4.5 Section 3.5 — Weekly Study Habits & Active Engagement (V1.5)
  if (input.studySessions) {
    const s = input.studySessions;
    const totalMins = s.totalActiveMinutesThisWeek + s.totalIdleMinutesThisWeek;
    const engagementPct =
      totalMins > 0 ? Math.round((s.totalActiveMinutesThisWeek / totalMins) * 100) : 0;

    lines.push(DIVIDER_MAJOR);
    lines.push('SECTION 3.5: WEEKLY STUDY HABITS');
    lines.push(DIVIDER_MAJOR);
    lines.push('');
    lines.push(`Daily Study Goal:         ${formatDurationHhMm(s.dailyGoalTargetMinutes)} / day`);
    lines.push(`Days Goal Met This Week:  ${s.daysGoalMet} / 7 ✓`);
    lines.push('');
    lines.push(`Total Active Study Time:  ${formatDurationHhMm(s.totalActiveMinutesThisWeek)}`);
    lines.push(`Total Idle/Distracted:    ${formatDurationHhMm(s.totalIdleMinutesThisWeek)}`);
    lines.push(`Engagement Rate:          ${engagementPct}%`);
    lines.push('');
    lines.push(`Total Sessions:           ${s.totalSessionsThisWeek}`);
    lines.push(`Avg. Effectiveness:       ${s.averageGrade} (${Math.round(s.averageEffectivenessScore)}/100)`);
    if (s.bestSessionDate && s.bestSessionScore !== undefined) {
      lines.push(`Best Session:             ${s.bestSessionDate} — Grade ${s.averageGrade} (${Math.round(s.bestSessionScore)}/100)`);
    }
    lines.push('');
    lines.push(DIVIDER_MINOR);
    lines.push('This means your child was actively engaged');
    lines.push(`${engagementPct}% of the time they had the app open.`);
    lines.push(DIVIDER_MINOR);
    lines.push('');
  }

  // 5. Section 4 — Teacher's Note & Recommended Next Steps
  lines.push(DIVIDER_MINOR);
  lines.push("SECTION 4 — TEACHER'S NOTE & RECOMMENDED NEXT STEPS");
  lines.push(DIVIDER_MINOR);

  const teacherNote =
    input.customTeacherNote && input.customTeacherNote.trim().length > 0
      ? input.customTeacherNote.trim()
      : buildDefaultTeacherRecommendation(needsReinforcement, input.reviewSummary.activeThreeStrikeCount);

  lines.push(teacherNote);
  lines.push(DIVIDER_MAJOR);

  return lines.join('\n');
}
