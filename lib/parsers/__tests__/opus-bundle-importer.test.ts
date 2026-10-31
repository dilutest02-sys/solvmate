import {
  buildOpusMasterPromptTemplate,
  parseAndValidateOpusChapterBundle,
} from '../opus-bundle-importer';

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

console.log('\n--- Opus 5.5 Master Prompt Template Builder ---');

it('builds master prompt template with custom counts and target grade', () => {
  const template = buildOpusMasterPromptTemplate({
    targetGrade: 'class_9',
    subjectTitle: 'Physics',
    chapterTitle: 'Laws of Motion',
    cloneCountPerConcept: 30,
    prereqPoolSize: 50,
  });

  assert(template.includes('CLASS 9'), 'Should include target grade');
  assert(template.includes('Physics'), 'Should include subject title');
  assert(template.includes('Laws of Motion'), 'Should include chapter title');
  assert(template.includes('SOLVMATE_OPUS_BUNDLE_V2'), 'Should reference bundle schema');
  assert(template.includes('30 "cloneQuestions"'), 'Should specify clone count');
  assert(template.includes('50 fast verification questions'), 'Should specify prereq pool count');
});

console.log('\n--- Opus Chapter Bundle Parser & Validator ---');

it('rejects empty paste box', () => {
  const result = parseAndValidateOpusChapterBundle('   ');
  assertEquals(result.isValid, false);
  assert(result.errors.length > 0, 'Should return error for empty paste box');
  assert(result.errors[0].includes('Paste box is empty'), 'Error message matches');
});

it('rejects invalid JSON syntax', () => {
  const result = parseAndValidateOpusChapterBundle('not a json string');
  assertEquals(result.isValid, false);
  assert(result.errors.length > 0, 'Should return parsing errors');
  assert(result.errors[0].includes('JSON Parse Error'), 'Should mention JSON Parse Error');
});

it('rejects schema version mismatch or missing core metadata', () => {
  const raw = JSON.stringify({
    schemaVersion: 'INVALID_VERSION',
    chapterTitle: '',
    subjectTitle: '',
  });
  const result = parseAndValidateOpusChapterBundle(raw);
  assertEquals(result.isValid, false);
  assert(result.errors.some((e) => e.includes('Expected schemaVersion')), 'Checks schemaVersion');
  assert(result.errors.some((e) => e.includes('Missing required "chapterTitle"')), 'Checks chapterTitle');
  assert(result.errors.some((e) => e.includes('Missing required "subjectTitle"')), 'Checks subjectTitle');
  assert(result.errors.some((e) => e.includes('Bundle must contain at least 1 unit')), 'Checks unit requirement');
});

it('strips markdown code fences (```json ... ```) automatically', () => {
  const jsonContent = JSON.stringify({
    schemaVersion: 'SOLVMATE_OPUS_BUNDLE_V2',
    subjectTitle: 'Chemistry',
    chapterTitle: 'Acids, Bases and Salts',
    units: [
      {
        tempId: 'c1',
        title: 'pH Scale',
        stageType: 'concept',
        subNotes: [],
        cloneQuestions: [],
      },
    ],
  });
  const wrapped = `\`\`\`json\n${jsonContent}\n\`\`\``;
  const result = parseAndValidateOpusChapterBundle(wrapped);
  assertEquals(result.isValid, true);
  assertEquals(result.bundle?.chapterTitle, 'Acids, Bases and Salts');
  assertEquals(result.bundle?.subjectTitle, 'Chemistry');
});

it('validates a complete, healthy Opus chapter bundle with warnings and stats', () => {
  const sampleBundle = {
    schemaVersion: 'SOLVMATE_OPUS_BUNDLE_V2',
    targetGrade: 'class_9',
    subjectTitle: 'Physics',
    chapterTitle: 'Force and Laws of Motion',
    chapterDescription: 'Newtonian dynamics and inertia.',
    prerequisites: [
      {
        tempId: 'prereq-1',
        title: 'Velocity and Acceleration',
        questionPool: [
          {
            id: 'pq-1',
            prompt_text: 'What is acceleration?',
            correct_answer: 'Rate of change of velocity',
            options_json: [
              { id: 'opt-a', text: 'Rate of change of velocity' },
              { id: 'opt-b', text: 'Total distance traveled' },
            ],
          },
        ],
      },
    ],
    units: [
      {
        tempId: 'unit-1',
        title: "Newton's First Law (Inertia)",
        stageType: 'concept',
        subNotes: [
          {
            tempId: 'sn-1',
            title: 'Concept of Inertia',
            contentMarkdown: 'An object remains at rest unless acted upon.',
            interactiveHtmlPayload: '<div>Interactive Inertia Demo</div>',
            subNoteType: 'interactive_html',
          },
        ],
        modelQuestion: {
          id: 'mq-1',
          prompt_text: 'A passenger lunges forward when a bus suddenly brakes. Why?',
          correct_answer: 'Inertia of motion keeps the upper body moving forward.',
          v2_format: 'single_mcq',
          step_by_step_reveal_json: [
            { stepNumber: 1, title: 'Identify State', content: 'Bus decelerates.' },
            { stepNumber: 2, title: 'Apply Law', content: 'Body tends to continue in motion.' },
          ],
        },
        cloneQuestions: [
          {
            id: 'clone-1',
            prompt_text: 'Why does dust fall off a carpet when beaten with a stick?',
            correct_answer: 'Inertia of rest',
            v2_format: 'single_mcq',
          },
          {
            id: 'clone-2',
            prompt_text: 'Which has more inertia: a cricket ball or a tennis ball of same size?',
            correct_answer: 'Cricket ball (greater mass)',
            v2_format: 'single_mcq',
          },
        ],
      },
    ],
    cumulativeQuestions: [
      {
        id: 'cum-1',
        prompt_text: 'Synthesize inertia and momentum for two colliding balls.',
        correct_answer: 'Momentum is conserved.',
        v2_format: 'single_mcq',
      },
    ],
    knowledgeGraphEdges: [
      {
        sourceConceptId: 'unit-1',
        targetConceptId: 'prereq-1',
        edgeType: 'prerequisite_of',
        strengthWeight: 1,
      },
    ],
  };

  const result = parseAndValidateOpusChapterBundle(JSON.stringify(sampleBundle));
  assertEquals(result.isValid, true);
  assertEquals(result.errors.length, 0);
  assert(result.bundle !== null, 'Bundle should not be null');
  assertEquals(result.stats.prerequisiteCount, 1);
  assertEquals(result.stats.prerequisiteQuestionCount, 1);
  assertEquals(result.stats.conceptUnitCount, 1);
  assertEquals(result.stats.subNoteCount, 1);
  assertEquals(result.stats.totalCloneQuestionCount, 2);
  assertEquals(result.stats.cumulativeQuestionCount, 1);
  assertEquals(result.stats.knowledgeEdgeCount, 1);
  // Expect warning about small prerequisite pool (< 5)
  assert(result.warnings.some((w) => w.includes('recommended: 5 to 50')), 'Contains warning about prereq pool size');
});

console.log('========================================');
console.log(`Opus Importer Tests Run:    ${testsRun}`);
console.log(`Opus Importer Tests Passed: ${testsPassed}`);
console.log(`Opus Importer Tests Failed: ${testsFailed}`);
console.log('========================================');

if (testsFailed > 0) {
  process.exit(1);
}
