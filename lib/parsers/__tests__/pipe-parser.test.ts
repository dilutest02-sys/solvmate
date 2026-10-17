/**
 * Comprehensive Unit & Verification Tests for Pipe-Separated Question Import Parser.
 * Covers V1, V2, Escaped Delimiters, Activity-Specific Tag Constraints,
 * Row-Numbered Validation Errors, and Header Detection.
 */

import {
  parsePipeSeparatedQuestions,
  splitPipes,
  splitSemicolons,
  unescapeString,
  parseRubricCriterion,
  resolveQuestionDestinationFromConcepts,
} from '../pipe-parser';

// Lightweight, zero-dependency test runner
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

function assertStrictEqual<T>(actual: T, expected: T, message?: string): void {
  if (actual !== expected) {
    throw new Error(
      `${message || 'Expected values to be strictly equal'}\n  Expected: ${JSON.stringify(
        expected
      )}\n  Actual:   ${JSON.stringify(actual)}`
    );
  }
}

function assertDeepEqual<T>(actual: T, expected: T, message?: string): void {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);
  if (actualStr !== expectedStr) {
    throw new Error(
      `${message || 'Expected objects to be deeply equal'}\n  Expected: ${expectedStr}\n  Actual:   ${actualStr}`
    );
  }
}

// -------------------------------------------------------------
// Test Suites
// -------------------------------------------------------------

describe('Tokenizer & Escaping Helpers', () => {
  it('unescapes special character sequences correctly', () => {
    assertStrictEqual(unescapeString('a\\|b'), 'a|b');
    assertStrictEqual(unescapeString('a\\;b'), 'a;b');
    assertStrictEqual(unescapeString('Line 1\\nLine 2'), 'Line 1\nLine 2');
    assertStrictEqual(unescapeString('C:\\\\folder\\\\file'), 'C:\\folder\\file');
  });

  it('splits pipe-delimited fields while respecting escaped pipes and empty fields', () => {
    const raw = 'MCQ|Evaluate \\|x\\| for x=-3|3|3;-3|Exp|';
    const fields = splitPipes(raw);
    assertStrictEqual(fields.length, 6);
    assertStrictEqual(fields[0], 'MCQ');
    assertStrictEqual(fields[1], 'Evaluate \\|x\\| for x=-3');
    assertStrictEqual(fields[2], '3');
    assertStrictEqual(fields[3], '3;-3');
    assertStrictEqual(fields[4], 'Exp');
    assertStrictEqual(fields[5], '');
  });

  it('splits on pipe when preceding backslash was itself escaped (\\\\|)', () => {
    const raw = 'A\\\\|B';
    const fields = splitPipes(raw);
    assertStrictEqual(fields.length, 2);
    assertStrictEqual(fields[0], 'A\\\\');
    assertStrictEqual(fields[1], 'B');
  });

  it('splits semicolon lists while respecting escaped semicolons', () => {
    const raw = 'Option A;Note: a = 1\\; b = 2;Option C';
    const parts = splitSemicolons(raw);
    assertStrictEqual(parts.length, 3);
    assertStrictEqual(parts[0], 'Option A');
    assertStrictEqual(parts[1], 'Note: a = 1; b = 2');
    assertStrictEqual(parts[2], 'Option C');
  });

  it('parses rubric criteria with 1, 2, or 3 segments', () => {
    const threeParts = parseRubricCriterion('bio_mitosis::Identify stage::2');
    assert(threeParts.error === null, 'Should have no error');
    assertDeepEqual(threeParts.criterion, {
      conceptTag: 'bio_mitosis',
      criterionText: 'Identify stage',
      maxPoints: 2,
    });

    const twoParts = parseRubricCriterion('bio_mitosis::Identify stage');
    assert(twoParts.error === null, 'Should have no error');
    assertDeepEqual(twoParts.criterion, {
      conceptTag: 'bio_mitosis',
      criterionText: 'Identify stage',
      maxPoints: 1,
    });

    const onePart = parseRubricCriterion('Clear scientific explanation');
    assert(onePart.error === null, 'Should have no error');
    assertDeepEqual(onePart.criterion, {
      conceptTag: null,
      criterionText: 'Clear scientific explanation',
      maxPoints: 1,
    });

    const invalidPoints = parseRubricCriterion('tag::text::-5');
    assert(invalidPoints.error !== null, 'Should report negative points as error');
  });
});

describe('V1 Legacy Format (6 Fields)', () => {
  it('parses valid 6-field V1 lines with correct defaults', () => {
    const input = [
      '#SOLVMATE_IMPORT_V1',
      'MCQ|Which organelle produces ATP?|Mitochondria|Mitochondria;Ribosome;Lysosome|Produces cellular energy|Powerhouse of the cell;Double membrane',
      'ONE_WORD|What is the SI unit of force?|Newton|newtons;n|Named after Isaac Newton|F=ma',
    ].join('\n');

    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'V1' });
    assertStrictEqual(result.isValid, true);
    assertStrictEqual(result.formatVersion, 'V1');
    assertStrictEqual(result.validRows.length, 2);
    assertStrictEqual(result.invalidRows.length, 0);

    const row1 = result.validRows[0];
    assertStrictEqual(row1.rowNumber, 2);
    assertStrictEqual(row1.questionType, 'mcq');
    assertStrictEqual(row1.promptText, 'Which organelle produces ATP?');
    assertStrictEqual(row1.correctAnswer, 'Mitochondria');
    assertDeepEqual(row1.options, ['Mitochondria', 'Ribosome', 'Lysosome']);
    assertStrictEqual(row1.explanation, 'Produces cellular energy');
    assertDeepEqual(row1.hints, ['Powerhouse of the cell', 'Double membrane']);
    // V1 defaults
    assertStrictEqual(row1.thinkingLevel, 1);
    assertDeepEqual(row1.conceptTags, []);
    assertDeepEqual(row1.rubricCriteria, []);

    const row2 = result.validRows[1];
    assertStrictEqual(row2.rowNumber, 3);
    assertStrictEqual(row2.questionType, 'one_word');
    assertDeepEqual(row2.options, ['newtons', 'n']);
  });

  it('preserves empty optional fields (||) without shifting columns in V1', () => {
    const input = 'MCQ|What is 2+2?|4|2;3;4;5||';
    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'V1' });
    assertStrictEqual(result.isValid, true);
    assertStrictEqual(result.validRows.length, 1);
    assertStrictEqual(result.validRows[0].explanation, '');
    assertDeepEqual(result.validRows[0].hints, []);
  });
});

describe('V2 Extended Format (9 Fields)', () => {
  it('parses valid 9-field V2 lines with ThinkingLevel, ConceptTags, and RubricCriteria', () => {
    const input = [
      '#SOLVMATE_IMPORT_V2',
      'MCQ|What is the role of cyclin-dependent kinases?|A|Phosphorylates target proteins;Degrades DNA;Synthesizes lipids|CDKs regulate cell cycle checkpoints|Interacts with cyclins|3|bio_cell_cycle;bio_cdk|bio_cdk::Identifies kinase activity::2;Accurate terminology',
      'LONG_ANSWER|Explain the process of transcription in prokaryotes.|RNA polymerase binds to promoter...||Requires sigma factor|Initiation and elongation|4|bio_genetics;bio_transcription|bio_transcription::Mentions promoter and sigma factor::3;bio_transcription::Explains elongation phase::2',
    ].join('\n');

    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'V2' });
    assertStrictEqual(result.isValid, true);
    assertStrictEqual(result.formatVersion, 'V2');
    assertStrictEqual(result.validRows.length, 2);

    const row1 = result.validRows[0];
    assertStrictEqual(row1.thinkingLevel, 3);
    assertDeepEqual(row1.conceptTags, ['bio_cell_cycle', 'bio_cdk']);
    assertStrictEqual(row1.rubricCriteria.length, 2);
    assertDeepEqual(row1.rubricCriteria[0], {
      conceptTag: 'bio_cdk',
      criterionText: 'Identifies kinase activity',
      maxPoints: 2,
    });
    assertDeepEqual(row1.rubricCriteria[1], {
      conceptTag: null,
      criterionText: 'Accurate terminology',
      maxPoints: 1,
    });

    const row2 = result.validRows[1];
    assertStrictEqual(row2.questionType, 'long_answer');
    assertStrictEqual(row2.thinkingLevel, 4);
    assertStrictEqual(row2.rubricCriteria.length, 2);
  });

  it('defaults empty ThinkingLevel to 1 and empty optional fields to defaults in V2', () => {
    const input = 'MCQ|Quick check|B|Option A;Option B|Basic check||||';
    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'V2' });
    assertStrictEqual(result.isValid, true);
    const row = result.validRows[0];
    assertStrictEqual(row.thinkingLevel, 1);
    assertDeepEqual(row.conceptTags, []);
    assertDeepEqual(row.rubricCriteria, []);
    assertDeepEqual(row.hints, []);
  });
});

describe('Activity-Specific ConceptTag Validation', () => {
  it('enforces max 1 ConceptTag for concept_practice', () => {
    const input =
      'MCQ|Question text|A|A;B|Exp|Hint|2|tag_one;tag_two|tag_one::Text::1';
    const result = parsePipeSeparatedQuestions(input, {
      formatVersion: 'V2',
      activityType: 'concept_practice',
    });
    assertStrictEqual(result.isValid, false);
    assertStrictEqual(result.invalidRows.length, 1);
    assert(
      result.invalidRows[0].errors.includes(
        'Single-concept lesson practice questions can only have 1 ConceptTag'
      ),
      'Should report single-concept tag limit error'
    );
  });

  it('allows 1 ConceptTag for concept_practice', () => {
    const input = 'MCQ|Question text|A|A;B|Exp|Hint|2|tag_one|tag_one::Text::1';
    const result = parsePipeSeparatedQuestions(input, {
      formatVersion: 'V2',
      activityType: 'concept_practice',
    });
    assertStrictEqual(result.isValid, true);
    assertStrictEqual(result.validRows.length, 1);
  });

  it('enforces at least 2 ConceptTags for integration_quiz', () => {
    const input = 'MCQ|Question text|A|A;B|Exp|Hint|3|tag_one|tag_one::Text::1';
    const result = parsePipeSeparatedQuestions(input, {
      formatVersion: 'V2',
      activityType: 'integration_quiz',
    });
    assertStrictEqual(result.isValid, false);
    assertStrictEqual(result.invalidRows.length, 1);
    assert(
      result.invalidRows[0].errors.includes(
        'Cumulative integration quiz questions must integrate at least 2 ConceptTags'
      ),
      'Should report minimum 2 concept tags requirement'
    );
  });

  it('allows 2 or more ConceptTags for integration_quiz', () => {
    const input =
      'MCQ|Question text|A|A;B|Exp|Hint|3|tag_one;tag_two|tag_one::Text::1';
    const result = parsePipeSeparatedQuestions(input, {
      formatVersion: 'V2',
      activityType: 'integration_quiz',
    });
    assertStrictEqual(result.isValid, true);
    assertStrictEqual(result.validRows.length, 1);
  });
});

describe('Header & Mode Handling', () => {
  it('auto-detects V1 and V2 in AUTO_HEADER mode', () => {
    const v1Input = '#SOLVMATE_IMPORT_V1\nMCQ|Prompt|Ans|Ans;Opt2|Exp|Hint';
    const v1Result = parsePipeSeparatedQuestions(v1Input, { formatVersion: 'AUTO_HEADER' });
    assertStrictEqual(v1Result.isValid, true);
    assertStrictEqual(v1Result.formatVersion, 'V1');

    const v2Input =
      '#SOLVMATE_IMPORT_V2\nMCQ|Prompt|Ans|Ans;Opt2|Exp|Hint|2|tag1|tag1::Test::1';
    const v2Result = parsePipeSeparatedQuestions(v2Input, { formatVersion: 'AUTO_HEADER' });
    assertStrictEqual(v2Result.isValid, true);
    assertStrictEqual(v2Result.formatVersion, 'V2');
  });

  it('emits error if AUTO_HEADER mode lacks header marker', () => {
    const input = 'MCQ|Prompt|Ans|Ans;Opt2|Exp|Hint';
    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'AUTO_HEADER' });
    assertStrictEqual(result.isValid, false);
    assertStrictEqual(result.invalidRows.length, 1);
    assert(
      result.invalidRows[0].errors[0].includes('Missing format header marker'),
      'Should report missing header error'
    );
  });

  it('emits error on header version mismatch', () => {
    const input = '#SOLVMATE_IMPORT_V2\nMCQ|Prompt|Ans|Ans;Opt2|Exp|Hint';
    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'V1' });
    assertStrictEqual(result.isValid, false);
    assertStrictEqual(result.invalidRows.length, 1);
    assert(
      result.invalidRows[0].errors[0].includes('does not match selected format version'),
      'Should report header mismatch error'
    );
  });
});

describe('Validation Error Reporting & Line Numbering', () => {
  it('correctly tracks 1-based rowNumber with empty lines and comments', () => {
    const input = [
      '#SOLVMATE_IMPORT_V2',
      '# This is a comment',
      '',
      'MCQ|Valid question|A|A;B|Exp|Hint|2|tag1|tag1::Test::1',
      '',
      '# Another comment',
      'MCQ|Malformed question (too few fields)|A|A;B',
    ].join('\n');

    const result = parsePipeSeparatedQuestions(input, { formatVersion: 'V2' });
    assertStrictEqual(result.validRows.length, 1);
    assertStrictEqual(result.validRows[0].rowNumber, 4);

    assertStrictEqual(result.invalidRows.length, 1);
    assertStrictEqual(result.invalidRows[0].rowNumber, 7);
    assert(
      result.invalidRows[0].errors[0].includes('Expected 9 fields for V2 format, found 4'),
      'Should report field count mismatch'
    );
  });

  it('validates MCQ options and answers (letter, numeric index, or text match)', () => {
    // Valid text match
    const textMatch = parsePipeSeparatedQuestions(
      'MCQ|Question|Option B|Option A;Option B|Exp|Hint|1||',
      { formatVersion: 'V2' }
    );
    assertStrictEqual(textMatch.isValid, true);

    // Valid letter index 'A'
    const letterMatch = parsePipeSeparatedQuestions(
      'MCQ|Question|A|First Option;Second Option|Exp|Hint|1||',
      { formatVersion: 'V2' }
    );
    assertStrictEqual(letterMatch.isValid, true);

    // Invalid answer match
    const invalidAns = parsePipeSeparatedQuestions(
      'MCQ|Question|Unrelated Answer|Option A;Option B|Exp|Hint|1||',
      { formatVersion: 'V2' }
    );
    assertStrictEqual(invalidAns.isValid, false);
    assert(
      invalidAns.invalidRows[0].errors.some((e) =>
        e.includes('does not match any provided options')
      ),
      'Should report unmatched answer error'
    );

    // MCQ with fewer than 2 options
    const singleOption = parsePipeSeparatedQuestions(
      'MCQ|Question|Opt|Opt|Exp|Hint|1||',
      { formatVersion: 'V2' }
    );
    assertStrictEqual(singleOption.isValid, false);
    assert(
      singleOption.invalidRows[0].errors.some((e) =>
        e.includes('must have at least 2 options')
      ),
      'Should report < 2 options error'
    );
  });

  it('validates ThinkingLevel is an integer between 1 and 5', () => {
    const invalidLevel = parsePipeSeparatedQuestions(
      'MCQ|Question|A|A;B|Exp|Hint|6|tag1|tag1::Test::1',
      { formatVersion: 'V2' }
    );
    assertStrictEqual(invalidLevel.isValid, false);
    assert(
      invalidLevel.invalidRows[0].errors.some((e) =>
        e.includes('ThinkingLevel must be an integer between 1 and 5')
      ),
      'Should reject thinkingLevel 6'
    );

    const nonInteger = parsePipeSeparatedQuestions(
      'MCQ|Question|A|A;B|Exp|Hint|High|tag1|tag1::Test::1',
      { formatVersion: 'V2' }
    );
    assertStrictEqual(nonInteger.isValid, false);
  });
});

describe('Auto-Routing Concept Checkbox Resolution (resolveQuestionDestinationFromConcepts)', () => {
  it('returns chapter_exam when isChapterExam is true regardless of concepts', () => {
    const resNoConcepts = resolveQuestionDestinationFromConcepts([], true);
    assertDeepEqual(resNoConcepts, {
      targetDeckType: 'chapter_exam',
      conceptId: null,
      upToConceptOrder: null,
      label: 'Chapter Exam',
    });

    const resWithConcepts = resolveQuestionDestinationFromConcepts(
      [{ id: 'c1', title: 'Cell Cycle', sequence_order: 1 }],
      true
    );
    assertDeepEqual(resWithConcepts, {
      targetDeckType: 'chapter_exam',
      conceptId: null,
      upToConceptOrder: null,
      label: 'Chapter Exam',
    });
  });

  it('auto-routes to concept_practice when exactly 1 concept is selected', () => {
    const res = resolveQuestionDestinationFromConcepts([
      { id: 'concept-mitosis', title: 'Mitosis Phases', sequence_order: 2 },
    ]);
    assertDeepEqual(res, {
      targetDeckType: 'concept_practice',
      conceptId: 'concept-mitosis',
      upToConceptOrder: 2,
      label: 'Lesson 2 Practice (Mitosis Phases)',
    });
  });

  it('auto-routes to integration_quiz with max sequence_order when 2 or more concepts are selected', () => {
    const twoConcepts = resolveQuestionDestinationFromConcepts([
      { id: 'c1', title: '1D Kinematics', sequence_order: 1 },
      { id: 'c3', title: 'Friction and Inclined Planes', sequence_order: 3 },
    ]);
    assertDeepEqual(twoConcepts, {
      targetDeckType: 'integration_quiz',
      conceptId: null,
      upToConceptOrder: 3,
      label: 'Cumulative Integration Quiz (Lessons 1..3)',
    });

    const fourConcepts = resolveQuestionDestinationFromConcepts([
      { id: 'c1', title: '1D Kinematics', sequence_order: 1 },
      { id: 'c2', title: 'Newton Laws', sequence_order: 2 },
      { id: 'c5', title: 'Circular Motion', sequence_order: 5 },
      { id: 'c4', title: 'Work-Energy Theorem', sequence_order: 4 },
    ]);
    assertDeepEqual(fourConcepts, {
      targetDeckType: 'integration_quiz',
      conceptId: null,
      upToConceptOrder: 5,
      label: 'Cumulative Integration Quiz (Lessons 1..5)',
    });
  });

  it('falls back to assigned_deck when 0 concepts are selected and not a chapter exam', () => {
    const res = resolveQuestionDestinationFromConcepts([]);
    assertDeepEqual(res, {
      targetDeckType: 'assigned_deck',
      conceptId: null,
      upToConceptOrder: null,
      label: 'Custom Practice Pack',
    });
  });
});

// Final report
console.log('\n========================================');
console.log(`Tests Run:    ${testsRun}`);
console.log(`Tests Passed: ${testsPassed}`);
console.log(`Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
