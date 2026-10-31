import {
  CAREER_DOMAIN_LABELS,
  DEFAULT_CAREER_DISCOVERY_QUESTIONS,
  generateLongitudinalCareerAndStreamReport,
  selectNextCareerMicroQuestion,
  SubjectAptitudeSnapshot,
} from '../career-discovery-engine';

let testsRun = 0;
let testsPassed = 0;
let testsFailed = 0;

function it(description: string, fn: () => void): void {
  testsRun++;
  try {
    fn();
    testsPassed++;
    console.log(`  ✓ ${description}`);
  } catch (err: unknown) {
    testsFailed++;
    const message = err instanceof Error ? err.message : String(err);
    console.error(`  ✗ ${description}`);
    console.error(`    ${message}`);
  }
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEquals<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      `${message ?? 'Assertion failed'}: expected ${JSON.stringify(
        expected
      )}, got ${JSON.stringify(actual)}`
    );
  }
}

console.log('\n--- Career Micro-Question Selector (selectNextCareerMicroQuestion) ---');

it('selects first unanswered question from default starter pool', () => {
  const nextQ = selectNextCareerMicroQuestion({
    studentGrade: 'class_8',
    answeredQuestionIds: [],
  });
  assertEquals(nextQ.id, 'career-q-01');
});

it('skips already answered questions and picks the next unseen one', () => {
  const nextQ = selectNextCareerMicroQuestion({
    studentGrade: 'class_9',
    answeredQuestionIds: ['career-q-01'],
  });
  assertEquals(nextQ.id, 'career-q-02');
});

it('gracefully cycles when all questions in the pool have been answered', () => {
  const poolIds = DEFAULT_CAREER_DISCOVERY_QUESTIONS.map((q) => q.id);
  const nextQ = selectNextCareerMicroQuestion({
    studentGrade: 'class_10',
    answeredQuestionIds: poolIds,
  });
  // Pool length is 3, 3 % 3 = 0 -> career-q-01
  assertEquals(nextQ.id, 'career-q-01');
});

console.log('\n--- Longitudinal Career & Stream Report Generator ---');

const baseAptitude: SubjectAptitudeSnapshot = {
  physicsAccuracyPct: 85,
  chemistryAccuracyPct: 75,
  biologyAccuracyPct: 60,
  mathsAccuracyPct: 92,
};

it('determines dataMaturityLevel based on response count', () => {
  // Early discovery: < 10 responses
  const earlyReport = generateLongitudinalCareerAndStreamReport({
    studentName: 'Aarav',
    studentGrade: 'class_8',
    recordedDomainWeights: [{ computational_ai: 3 }],
    detectedPassions: ['Coding'],
    hobbies: ['Robotics'],
    aptitude: baseAptitude,
  });
  assertEquals(earlyReport.dataMaturityLevel, 'early_discovery');
  assertEquals(earlyReport.totalResponsesAnalyzed, 1);

  // Developing profile: 10 to 49 responses
  const devWeights = Array.from({ length: 15 }, () => ({ computational_ai: 3 }));
  const devReport = generateLongitudinalCareerAndStreamReport({
    studentName: 'Aarav',
    studentGrade: 'class_9',
    recordedDomainWeights: devWeights,
    detectedPassions: ['Coding'],
    hobbies: ['Robotics'],
    aptitude: baseAptitude,
  });
  assertEquals(devReport.dataMaturityLevel, 'developing_profile');
  assertEquals(devReport.totalResponsesAnalyzed, 15);

  // High confidence 1-year: >= 50 responses
  const highWeights = Array.from({ length: 55 }, () => ({ computational_ai: 3 }));
  const highReport = generateLongitudinalCareerAndStreamReport({
    studentName: 'Aarav',
    studentGrade: 'class_10',
    recordedDomainWeights: highWeights,
    detectedPassions: ['Coding'],
    hobbies: ['Robotics'],
    aptitude: baseAptitude,
  });
  assertEquals(highReport.dataMaturityLevel, 'high_confidence_1yr');
  assertEquals(highReport.totalResponsesAnalyzed, 55);
});

it('integrates high maths and computational passion into CS & Maths stream fit', () => {
  const report = generateLongitudinalCareerAndStreamReport({
    studentName: 'Devika',
    studentGrade: 'class_10',
    recordedDomainWeights: [
      { computational_ai: 9, engineering_systems: 5 },
      { computational_ai: 6 },
    ],
    detectedPassions: ['Algorithms', 'Logic'],
    hobbies: ['Chess', 'Competitive Programming'],
    aptitude: {
      physicsAccuracyPct: 88,
      chemistryAccuracyPct: 80,
      biologyAccuracyPct: 50,
      mathsAccuracyPct: 95,
    },
  });

  // Computer Science & Maths stream should rank #1
  assertEquals(report.recommendedPostTenthStreams[0].streamId, 'computer_science_maths_pcm_cs');
  assert(
    report.recommendedPostTenthStreams[0].fitPercentage >=
      report.recommendedPostTenthStreams[1].fitPercentage,
    'Top stream fit percentage must be highest'
  );

  // AI & ML Systems Architect should be the top career pathway match
  assertEquals(report.topCareerPathways[0].careerTitle, 'AI & Machine Learning Systems Architect');
  assertEquals(report.topCareerPathways[0].domainTag, 'computational_ai');

  // Verify parent guidance summary includes student name and recommended stream
  assert(report.parentGuidanceSummary.includes('Devika'), 'Summary mentions student name');
  assert(report.parentGuidanceSummary.includes('Computer Science & Maths'), 'Summary mentions recommended stream');
});

it('integrates high biology and medical passion into Biology Science stream fit', () => {
  const report = generateLongitudinalCareerAndStreamReport({
    studentName: 'Ananya',
    studentGrade: 'class_9',
    recordedDomainWeights: [
      { biomedical_life: 12, pure_research: 6 },
      { biomedical_life: 8 },
    ],
    detectedPassions: ['Medicine', 'Genetics'],
    hobbies: ['Nature Journaling', 'Microscopy'],
    aptitude: {
      physicsAccuracyPct: 70,
      chemistryAccuracyPct: 88,
      biologyAccuracyPct: 96,
      mathsAccuracyPct: 65,
    },
  });

  // Biology Science should rank #1
  assertEquals(report.recommendedPostTenthStreams[0].streamId, 'biology_science_pcb_pcmb');
  assertEquals(report.topCareerPathways[0].careerTitle, 'Clinical Physician / Biomedical Researcher (MD / Biotech)');
  assertEquals(report.topCareerPathways[0].domainTag, 'biomedical_life');
  assert(report.parentGuidanceSummary.includes('Biology Science'), 'Guidance highlights Biology Science');
});

console.log('========================================');
console.log(`Career Engine Tests Run:    ${testsRun}`);
console.log(`Career Engine Tests Passed: ${testsPassed}`);
console.log(`Career Engine Tests Failed: ${testsFailed}`);
console.log('========================================');

if (testsFailed > 0) {
  process.exit(1);
}
