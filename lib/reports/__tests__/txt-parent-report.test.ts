/**
 * Unit tests for Plain-Text (.txt) Parent Progress Report Generator.
 * ZERO React Native UI imports — 100% testable in isolation.
 */

import {
  generateParentProgressReportTxt,
  ParentReportInput,
} from '../txt-parent-report';

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function describe(suiteName: string, fn: () => void): void {
  console.log(`\n--- ${suiteName} ---`);
  fn();
}

function it(testName: string, fn: () => void): void {
  testsRun++;
  try {
    fn();
    testsPassed++;
    console.log(`  ✓ ${testName}`);
  } catch (error) {
    testsFailed++;
    console.error(`  ✗ ${testName}`);
    console.error(`    `, error instanceof Error ? error.message : error);
  }
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

describe('Pure TypeScript Parent Report Generator (lib/reports/txt-parent-report.ts)', () => {
  const sampleInput: ParentReportInput = {
    studentName: 'Aarav Patel',
    studentEmail: 'aarav.patel@solvmate.app',
    teacherName: 'Dr. Vikram Sen',
    generatedAtIso: '2026-10-20T10:00:00.000Z',
    streakDays: 12,
    lastStudyDate: '2026-10-20T08:30:00.000Z',
    chapters: [
      {
        chapterTitle: 'Laws of Motion',
        subjectTitle: 'Physics',
        stagesCompleted: 4,
        totalStages: 5,
        stageLabelsCompleted: ['Stage 1: Prereqs & Scoping', 'Stage 2: Concepts', 'Stage 3: Procedures', 'Stage 4: Analogies'],
        isFullyCompleted: false,
      },
      {
        chapterTitle: 'Body Fluids & Circulation',
        subjectTitle: 'Biology',
        stagesCompleted: 2,
        totalStages: 5,
        stageLabelsCompleted: ['Stage 1: Prereqs & Scoping', 'Stage 2: Concepts'],
        isFullyCompleted: false,
      },
    ],
    concepts: [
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
        latestMisconceptionNote: 'Confused net force with individual applied force and forgot friction opposing motion.',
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
        latestMisconceptionNote: 'Used cos(theta) instead of sin(theta) along the inclined plane axis.',
      },
      {
        conceptTitle: 'Friction on Inclined Planes',
        chapterTitle: 'Laws of Motion',
        status: 'learning_in_progress',
        accuracyScore: 65,
        totalAttempts: 2,
        higherOrderPassed: false,
      },
    ],
    reviewSummary: {
      activeThreeStrikeCount: 2,
      clearedThreeStrikeCount: 7,
      dueFsrsCount: 5,
      totalFsrsEnrolled: 24,
      activeMistakeTopics: ["Newton's Second Law (F = ma)", 'Resolving Force Components'],
    },
    customTeacherNote: 'Aarav is showing disciplined daily commitment. Please support 15 mins daily review on force components resolution.',
  };

  it('generates a full report containing the primary Solvmate title and student overview', () => {
    const report = generateParentProgressReportTxt(sampleInput);

    assert(report.includes('SOLVMATE — STUDENT LEARNING & MASTERY REPORT'), 'Must contain title');
    assert(report.includes('Student Name : Aarav Patel'), 'Must include student name');
    assert(report.includes('Student Email: aarav.patel@solvmate.app'), 'Must include student email');
    assert(report.includes('Teacher      : Dr. Vikram Sen'), 'Must include teacher name');
    assert(report.includes('Report Date  : 2026-10-20'), 'Must include date');
    assert(report.includes('Study Streak : 12 days'), 'Must include streak days');
    assert(report.includes('Last Active  : 2026-10-20'), 'Must include last active date');
  });

  it('formats ASCII dividers cleanly without distortion', () => {
    const report = generateParentProgressReportTxt(sampleInput);
    assert(report.includes('========================================'), 'Contains major divider');
    assert(report.includes('----------------------------------------'), 'Contains minor divider');
  });

  it('formats Section 1 chapter syllabus progression with stage checkboxes', () => {
    const report = generateParentProgressReportTxt(sampleInput);

    assert(report.includes('SECTION 1 — 5-STAGE CHAPTER PROGRESSION'), 'Must contain Section 1 header');
    assert(report.includes('* [Physics] Laws of Motion'), 'Must list chapter with subject');
    assert(report.includes('Progress: [4/5 Stages Complete]'), 'Must show chapter stage count');
    assert(report.includes('[✓] Stage 1: Prereqs & Scoping'), 'Must show Stage 1 completed');
    assert(report.includes('[✓] Stage 4: Analogies'), 'Must show Stage 4 completed');
    assert(report.includes('[ ] Stage 5: Evidence & Reference'), 'Must show Stage 5 pending');
  });

  it('groups demonstrated concept mastery into all 4 categories with accuracy and diagnosed gaps', () => {
    const report = generateParentProgressReportTxt(sampleInput);

    assert(report.includes('SECTION 2 — DEMONSTRATED CONCEPT MASTERY'), 'Must contain Section 2 header');
    assert(report.includes('✓ RETAINED MASTERY (Verified Across Time) [1]:'), 'Must show Retained Mastery group');
    assert(report.includes("Newton's First Law & Inertia (Laws of Motion)"), 'Must include retained concept title');
    assert(report.includes('Accuracy: 92% | Attempts: 5 | Higher-Order Passed ✓'), 'Must show accuracy stats');

    assert(report.includes('◐ PROVISIONAL MASTERY (Passed Lesson & Higher-Order Check; Awaiting Delayed Recall) [1]:'), 'Must show Provisional Mastery group');
    assert(report.includes("Newton's Third Law & Action-Reaction Pairs"), 'Must include provisional concept title');

    assert(report.includes('! NEEDS REINFORCEMENT (Action Required) [2]:'), 'Must show Needs Reinforcement group');
    assert(report.includes("Newton's Second Law (F = ma)"), 'Must include reinforcement concept');
    assert(
      report.includes('Diagnosed Gap: "Confused net force with individual applied force and forgot friction opposing motion."'),
      'Must include diagnosed misconception gap'
    );

    assert(report.includes('○ IN PROGRESS / NOT YET ASSESSED [1]:'), 'Must show In Progress group');
    assert(report.includes('Friction on Inclined Planes (Laws of Motion) — In Progress'), 'Must list in-progress concept');
  });

  it('formats Section 3 mistake review deck and FSRS memory metrics', () => {
    const report = generateParentProgressReportTxt(sampleInput);

    assert(report.includes('SECTION 3 — MISTAKE REVIEW DECK & LONG-TERM MEMORY (FSRS)'), 'Must contain Section 3 header');
    assert(report.includes('- Active 3-Strike Mistakes : 2 questions pending review'), 'Must show active 3-strike count');
    assert(report.includes('- Cleared Mistakes (3/3)   : 7 questions permanently cleared'), 'Must show cleared 3-strike count');
    assert(report.includes('- Due FSRS Spaced Reviews  : 5 cards due today'), 'Must show due FSRS count');
    assert(report.includes('- Total FSRS Memory Cards  : 24 Stage 5 facts & cards enrolled'), 'Must show total FSRS count');
    assert(report.includes("- Active Mistake Topics    : Newton's Second Law (F = ma), Resolving Force Components"), 'Must show mistake topics');
  });

  it('includes custom teacher note when provided in input', () => {
    const report = generateParentProgressReportTxt(sampleInput);

    assert(report.includes("SECTION 4 — TEACHER'S NOTE & RECOMMENDED NEXT STEPS"), 'Must contain Section 4 header');
    assert(report.includes('Aarav is showing disciplined daily commitment. Please support 15 mins daily review on force components resolution.'), 'Must include custom note');
  });

  it('generates an intelligent default teacher recommendation when custom note is omitted', () => {
    const inputWithoutCustomNote: ParentReportInput = {
      ...sampleInput,
      customTeacherNote: undefined,
    };
    const report = generateParentProgressReportTxt(inputWithoutCustomNote);

    assert(report.includes('Priority Focus: Reinforce diagnosed concept gaps in "Newton\'s Second Law (F = ma)", "Resolving Force Components"'), 'Default note prioritizes needs reinforcement concepts');
    assert(report.includes('Complete targeted 3-strike review queue questions'), 'Recommends 3-strike review queue');
  });

  it('handles empty chapters and empty concepts gracefully', () => {
    const emptyInput: ParentReportInput = {
      studentName: 'Diya Sharma',
      teacherName: 'Dr. Sen',
      streakDays: 0,
      chapters: [],
      concepts: [],
      reviewSummary: {
        activeThreeStrikeCount: 0,
        clearedThreeStrikeCount: 0,
        dueFsrsCount: 0,
        totalFsrsEnrolled: 0,
        activeMistakeTopics: [],
      },
    };
    const report = generateParentProgressReportTxt(emptyInput);

    assert(report.includes('Student Name : Diya Sharma'), 'Has student name');
    assert(report.includes('No chapter progression recorded yet.'), 'Handles 0 chapters');
    assert(report.includes('(No concepts verified yet)'), 'Handles 0 retained');
    assert(report.includes('(No concepts requiring urgent reinforcement)'), 'Handles 0 needs reinforcement');
    assert(report.includes('Strong Demonstrated Understanding: All assessed concepts meet provisional or retained mastery standards.'), 'Generates positive default note');
  });

  it('includes Section 3.5 Weekly Study Habits when studySessions is provided', () => {
    const inputWithSessions: ParentReportInput = {
      ...sampleInput,
      studySessions: {
        totalSessionsThisWeek: 12,
        totalActiveMinutesThisWeek: 585, // 9h 45m
        totalIdleMinutesThisWeek: 80,   // 1h 20m
        averageEffectivenessScore: 72,
        averageGrade: 'B',
        dailyGoalTargetMinutes: 120,    // 2h 00m
        daysGoalMet: 5,
        bestSessionDate: 'Oct 18',
        bestSessionScore: 85,
      },
    };

    const report = generateParentProgressReportTxt(inputWithSessions);

    assert(report.includes('SECTION 3.5: WEEKLY STUDY HABITS'), 'Must contain Section 3.5 header');
    assert(report.includes('Daily Study Goal:         2h 00m / day'), 'Formats daily goal as 2h 00m');
    assert(report.includes('Days Goal Met This Week:  5 / 7 ✓'), 'Includes days goal met');
    assert(report.includes('Total Active Study Time:  9h 45m'), 'Formats active study time');
    assert(report.includes('Total Idle/Distracted:    1h 20m'), 'Formats idle time');
    assert(report.includes('Total Sessions:           12'), 'Includes total session count');
    assert(report.includes('Avg. Effectiveness:       B (72/100)'), 'Includes avg effectiveness');
    assert(report.includes('Best Session:             Oct 18 — Grade B (85/100)'), 'Includes best session');
  });

  it('skips Section 3.5 completely when studySessions is omitted for backward compatibility', () => {
    const inputWithoutSessions: ParentReportInput = {
      ...sampleInput,
      studySessions: undefined,
    };

    const report = generateParentProgressReportTxt(inputWithoutSessions);

    assert(!report.includes('SECTION 3.5'), 'Must NOT contain Section 3.5 when studySessions is undefined');
    assert(!report.includes('WEEKLY STUDY HABITS'), 'Must NOT contain weekly study habits header');
    assert(report.includes('SECTION 3 — MISTAKE REVIEW DECK'), 'Still contains Section 3');
    assert(report.includes("SECTION 4 — TEACHER'S NOTE"), 'Still contains Section 4');
  });

  it('accurately calculates and formats engagement rate in report text', () => {
    const inputWithEngagement: ParentReportInput = {
      ...sampleInput,
      studySessions: {
        totalSessionsThisWeek: 5,
        totalActiveMinutesThisWeek: 440, // 440 / 500 = 88%
        totalIdleMinutesThisWeek: 60,
        averageEffectivenessScore: 85,
        averageGrade: 'A',
        dailyGoalTargetMinutes: 90,
        daysGoalMet: 4,
      },
    };

    const report = generateParentProgressReportTxt(inputWithEngagement);

    assert(report.includes('Engagement Rate:          88%'), 'Calculates 88% engagement rate');
    assert(report.includes('88% of the time they had the app open.'), 'Includes child engagement summary sentence');
  });
});

console.log('\n========================================');
console.log(`Parent Report Tests Run:    ${testsRun}`);
console.log(`Parent Report Tests Passed: ${testsPassed}`);
console.log(`Parent Report Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
