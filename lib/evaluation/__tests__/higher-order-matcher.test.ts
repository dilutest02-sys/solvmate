/**
 * Unit tests for Zero-AI Higher-Order Thinking Matcher.
 * Tests:
 * 1. 80% fuzzy typo forgiveness on voice-dictated scientific words ("accelerashun", "inertya", "frictshun")
 * 2. Negation guard rejecting contradicted statements
 * 3. Auto-anchor fallback (extractDefaultAnchorsFromExpectedAnswer)
 * 4. First-time learner passing at >= 65% with polishTip
 * 5. Partial Lock-In at 40%..64% across turns
 */

import {
  CoreIdeaAnchor,
  damerauLevenshteinDistance,
  isFuzzyWordMatch,
  matchesKeyword,
  extractDefaultAnchorsFromExpectedAnswer,
  evaluateHigherOrderExplanation,
} from '../higher-order-matcher';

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

// -------------------------------------------------------------
// Test Fixtures
// -------------------------------------------------------------

const newtonSecondLawAnchors: CoreIdeaAnchor[] = [
  {
    id: 'anchor-fnet',
    label: 'Net external force causes acceleration',
    keywords: ['net force', 'f_net', 'external force', 'unbalanced force', 'push', 'pull'],
    nudgeQuestion: 'What causes the object to change its velocity in the first place?',
  },
  {
    id: 'anchor-proportional',
    label: 'Acceleration is directly proportional to force',
    keywords: ['directly proportional', 'proportional to force', 'increases with force', 'more force more acceleration'],
    nudgeQuestion: 'If you double the net force applied, what happens to the rate of acceleration?',
  },
  {
    id: 'anchor-mass',
    label: 'Acceleration is inversely proportional to mass',
    keywords: ['inversely proportional', 'inversely', 'mass resists', 'heavier less acceleration', 'inertia', 'more mass'],
    nudgeQuestion: 'How does the mass or inertia of the body resist this acceleration?',
  },
];

// -------------------------------------------------------------
// Test Suites
// -------------------------------------------------------------

describe('80% Word-Level Fuzzy Tolerance & Voice Dictation Slips', () => {
  it('correctly matches voice-dictation slips: accelerashun, inertya, and frictshun', () => {
    assert(isFuzzyWordMatch('acceleration', 'accelerashun'), 'accelerashun should match acceleration');
    assert(isFuzzyWordMatch('inertia', 'inertya'), 'inertya should match inertia');
    assert(isFuzzyWordMatch('friction', 'frictshun'), 'frictshun should match friction');
  });

  it('matches general scientific typos with Damerau distance', () => {
    assert(isFuzzyWordMatch('gravitation', 'gravitaiton'), 'gravitaiton should match gravitation');
    assert(isFuzzyWordMatch('proportional', 'proportinal'), 'proportinal should match proportional');
  });

  it('protects short words (<= 3 chars) from false-positive matches', () => {
    assert(!isFuzzyWordMatch('net', 'not'), 'net must NOT match not');
    assert(!isFuzzyWordMatch('law', 'low'), 'law must NOT match low');
    assert(isFuzzyWordMatch('net', 'net'), 'net matches net exactly');
  });

  it('protects 4-letter words with mismatched first characters', () => {
    assert(!isFuzzyWordMatch('mass', 'pass'), 'mass must NOT match pass');
    assert(isFuzzyWordMatch('mass', 'masss'), 'mass should match masss');
  });
});

describe('Negation Guard (Contradiction Rejection)', () => {
  it('rejects an anchor keyword when preceded by "not"', () => {
    const tokens = ['acceleration', 'is', 'not', 'directly', 'proportional', 'to', 'force'];
    const text = 'acceleration is not directly proportional to force';
    assert(!matchesKeyword('directly proportional', tokens, text), 'should reject match because preceded by "not"');
  });

  it('rejects an anchor keyword when preceded by "does not"', () => {
    const tokens = ['the', 'body', 'does', 'not', 'accelerate'];
    const text = 'the body does not accelerate';
    assert(!matchesKeyword('accelerate', tokens, text), 'should reject match when preceded by "does not"');
  });

  it('rejects an anchor keyword when preceded by "never"', () => {
    const tokens = ['net', 'force', 'never', 'causes', 'motion'];
    const text = 'net force never causes motion';
    assert(!matchesKeyword('causes motion', tokens, text), 'should reject match when preceded by "never"');
  });

  it('rejects an anchor keyword when preceded by "without"', () => {
    const tokens = ['motion', 'occurs', 'without', 'external', 'force'];
    const text = 'motion occurs without external force';
    assert(!matchesKeyword('external force', tokens, text), 'should reject match when preceded by "without"');
  });

  it('allows matching when keyword has NO preceding negation', () => {
    const tokens = ['acceleration', 'is', 'directly', 'proportional', 'to', 'net', 'force'];
    const text = 'acceleration is directly proportional to net force';
    assert(matchesKeyword('directly proportional', tokens, text), 'should match affirmative statement');
    assert(matchesKeyword('net force', tokens, text), 'should match affirmative net force');
  });
});

describe('Auto-Anchor Fallback (extractDefaultAnchorsFromExpectedAnswer)', () => {
  it('extracts 2–4 meaningful CoreIdeaAnchors from a teacher expected answer string', () => {
    const expected =
      'A net external force produces an acceleration directly proportional to the force and inversely proportional to the mass.';
    const anchors = extractDefaultAnchorsFromExpectedAnswer(expected);

    assert(anchors.length >= 2 && anchors.length <= 4, `expected 2..4 anchors, got ${anchors.length}`);
    for (const a of anchors) {
      assert(a.id.startsWith('auto-anchor-'), 'id must start with auto-anchor-');
      assert(a.label.length > 5, 'label must be non-empty');
      assert(a.keywords.length > 0, 'keywords must contain significant words');
      assert(a.nudgeQuestion.length > 10, 'nudge question must be populated');
    }
  });

  it('handles empty string gracefully', () => {
    const anchors = extractDefaultAnchorsFromExpectedAnswer('');
    assertStrictEqual(anchors.length, 0);
  });
});

describe('3-Zone Core-Idea Anchor Grader', () => {
  it('assigns < 40% to Zone 3: Guided Hint when minimal anchors match', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'Things just move randomly without any rules.',
      anchors: newtonSecondLawAnchors,
      guidedHint: 'Remember Newton second law relating net force, mass, and acceleration.',
    });

    assertStrictEqual(result.zone, 'guided_hint');
    assertStrictEqual(result.passed, false);
    assertStrictEqual(result.scorePct, 0);
    assertStrictEqual(result.nudgePrompt, 'Remember Newton second law relating net force, mass, and acceleration.');
  });

  it('assigns 40%..64% to Zone 2: Partial Lock-In with 1 targeted nudge question', () => {
    // 3 anchors: 1 matched = 33% (guided hint), but with 4 anchors 2 matched = 50% (partial lock in)
    const fourAnchors: CoreIdeaAnchor[] = [
      { id: 'a1', label: 'Force', keywords: ['force'], nudgeQuestion: 'What about force?' },
      { id: 'a2', label: 'Acceleration', keywords: ['acceleration'], nudgeQuestion: 'What about acceleration?' },
      { id: 'a3', label: 'Mass', keywords: ['mass'], nudgeQuestion: 'What about mass?' },
      { id: 'a4', label: 'Direction', keywords: ['direction'], nudgeQuestion: 'What about direction?' },
    ];

    const result = evaluateHigherOrderExplanation({
      studentText: 'The applied force causes a rapid acceleration.',
      anchors: fourAnchors,
    });

    assertStrictEqual(result.zone, 'partial_lock_in');
    assertStrictEqual(result.passed, false);
    assertStrictEqual(result.scorePct, 50);
    assert(result.matchedAnchorIds.includes('a1'), 'should lock in a1');
    assert(result.matchedAnchorIds.includes('a2'), 'should lock in a2');
    assertStrictEqual(result.nudgePrompt, 'What about mass?');
  });

  it('assigns >= 65% to Zone 1: PASS + Polish with polishTip for remaining anchor', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'A net external force produces an acceleration that is directly proportional to that force.',
      anchors: newtonSecondLawAnchors,
    });

    assertStrictEqual(result.zone, 'pass_and_polish');
    assertStrictEqual(result.passed, true);
    assertStrictEqual(result.scorePct, 67);
    assert(result.matchedAnchorIds.includes('anchor-fnet'), 'should match fnet');
    assert(result.matchedAnchorIds.includes('anchor-proportional'), 'should match proportional');
    assert(result.polishTip !== null, 'polishTip must be present');
    assert(
      result.polishTip!.includes('Acceleration is inversely proportional to mass'),
      'polish tip must teach the remaining detail'
    );
  });

  it('assigns 100% to Zone 1 with polishTip = null when all anchors match', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'An external net force creates acceleration directly proportional to the force, while the mass resists it inversely.',
      anchors: newtonSecondLawAnchors,
    });

    assertStrictEqual(result.zone, 'pass_and_polish');
    assertStrictEqual(result.passed, true);
    assertStrictEqual(result.scorePct, 100);
    assertStrictEqual(result.polishTip, null);
  });
});

describe('Multi-Turn Cumulative Partial Lock-In', () => {
  it('combines Turn 1 locked anchors with Turn 2 text to achieve 67% Pass', () => {
    // Turn 1: Student mentions only net force
    const turn1Result = evaluateHigherOrderExplanation({
      studentText: 'An external push or pull acts on the body.',
      anchors: newtonSecondLawAnchors,
    });

    // 1 of 3 = 33% -> guided hint, anchor-fnet locked
    assert(turn1Result.matchedAnchorIds.includes('anchor-fnet'), 'Turn 1 must lock anchor-fnet');

    // Turn 2: Student receives nudge and provides directly proportional
    const turn2Result = evaluateHigherOrderExplanation({
      studentText: 'The acceleration is directly proportional to it.',
      anchors: newtonSecondLawAnchors,
      previouslyMatchedAnchorIds: turn1Result.matchedAnchorIds, // Cumulative lock-in!
    });

    // 2 of 3 = 67% -> PASS + Polish!
    assertStrictEqual(turn2Result.zone, 'pass_and_polish');
    assertStrictEqual(turn2Result.passed, true);
    assertStrictEqual(turn2Result.scorePct, 67);
    assert(turn2Result.matchedAnchorIds.includes('anchor-fnet'), 'retains anchor-fnet from Turn 1');
    assert(turn2Result.matchedAnchorIds.includes('anchor-proportional'), 'adds anchor-proportional from Turn 2');
  });
});

// -------------------------------------------------------------
// Test Summary
// -------------------------------------------------------------
console.log('\n========================================');
console.log(`Higher-Order Matcher Tests Run:    ${testsRun}`);
console.log(`Higher-Order Matcher Tests Passed: ${testsPassed}`);
console.log(`Higher-Order Matcher Tests Failed: ${testsFailed}`);
console.log('========================================\n');

if (testsFailed > 0) {
  process.exit(1);
}
