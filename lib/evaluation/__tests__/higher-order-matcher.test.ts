/**
 * Unit tests for Zero-AI Higher-Order Thinking Matcher.
 * Tests 80% word-level fuzzy tolerance, multi-word phrases,
 * 3-zone grading (pass_and_polish, partial_lock_in, guided_hint),
 * and multi-turn anchor lock-in persistence.
 */

import {
  CoreIdeaAnchor,
  damerauLevenshteinDistance,
  isFuzzyWordMatch,
  matchesKeyword,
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

describe('Damerau-Levenshtein Distance & 80% Word-Level Fuzzy Tolerance', () => {
  it('correctly calculates distance for exact matches, deletions, and transpositions', () => {
    assertStrictEqual(damerauLevenshteinDistance('force', 'force'), 0);
    assertStrictEqual(damerauLevenshteinDistance('force', 'forces'), 1);
    // Adjacent transposition ('it' <-> 'ti') counts as 1 edit in Damerau
    assertStrictEqual(damerauLevenshteinDistance('inerita', 'inertia'), 1);
  });

  it('matches words with single spelling or voice-dictation slip on technical words (>= 80% similarity)', () => {
    assert(isFuzzyWordMatch('acceleration', 'accleration'), 'accleration should match acceleration');
    assert(isFuzzyWordMatch('gravitation', 'gravitaiton'), 'gravitaiton should match gravitation');
    assert(isFuzzyWordMatch('inertia', 'inerita'), 'inerita should match inertia');
    assert(isFuzzyWordMatch('proportional', 'proportinal'), 'proportinal should match proportional');
  });

  it('recognizes valid scientific morphological variants (stem matches)', () => {
    assert(isFuzzyWordMatch('accelerate', 'acceleration'), 'acceleration should match accelerate stem');
    assert(isFuzzyWordMatch('friction', 'frictional'), 'frictional should match friction stem');
    assert(isFuzzyWordMatch('proportional', 'proportionally'), 'proportionally should match proportional stem');
  });

  it('protects short words (<= 3 chars) from false-positive fuzzy matches', () => {
    assert(!isFuzzyWordMatch('net', 'not'), 'net should NOT match not');
    assert(!isFuzzyWordMatch('law', 'low'), 'law should NOT match low');
    assert(isFuzzyWordMatch('net', 'net'), 'net matches net exactly');
  });

  it('protects 4-letter words from mismatched first characters', () => {
    assert(!isFuzzyWordMatch('mass', 'pass'), 'mass should NOT match pass');
    assert(isFuzzyWordMatch('mass', 'masss'), 'mass should match masss with trailing extra letter');
  });
});

describe('Keyword & Multi-Word Phrase Matching', () => {
  it('matches multi-word phrases directly in student text', () => {
    const tokens = ['acceleration', 'is', 'directly', 'proportional', 'to', 'force'];
    const text = 'acceleration is directly proportional to force';
    assert(matchesKeyword('directly proportional', tokens, text), 'should match phrase "directly proportional"');
  });

  it('matches multi-word phrases with minor word typos in student text', () => {
    const tokens = ['it', 'is', 'directely', 'proportinal', 'to', 'applied', 'force'];
    const text = 'it is directely proportinal to applied force';
    assert(matchesKeyword('directly proportional', tokens, text), 'should match typo phrase');
  });

  it('matches single keyword synonyms regardless of surrounding grammar', () => {
    const tokens = ['the', 'unbalanced', 'forces', 'produce', 'motion'];
    const text = 'the unbalanced forces produce motion';
    assert(matchesKeyword('unbalanced force', tokens, text), 'should match unbalanced force');
  });
});

describe('3-Zone Core-Idea Anchor Grader', () => {
  it('assigns < 40% to Zone 3: Guided Hint when zero or minimal anchors match', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'The object moves because things tend to keep going.',
      anchors: newtonSecondLawAnchors,
      guidedHint: 'Remember Newton second law relating net force, mass, and acceleration.',
    });

    assertStrictEqual(result.zone, 'guided_hint');
    assertStrictEqual(result.passed, false);
    assertStrictEqual(result.scorePct, 0);
    assertStrictEqual(result.matchedAnchorIds.length, 0);
    assertStrictEqual(result.missingAnchors.length, 3);
    assertStrictEqual(result.polishTip, null);
    assertStrictEqual(result.nudgePrompt, 'Remember Newton second law relating net force, mass, and acceleration.');
  });

  it('assigns 40%..64% to Zone 2: Partial Lock-In with 1 targeted nudge question', () => {
    // 4-anchor pool to test exact 50% boundary
    const fourAnchors: CoreIdeaAnchor[] = [
      { id: 'a1', label: 'Idea 1', keywords: ['velocity'], nudgeQuestion: 'What about velocity?' },
      { id: 'a2', label: 'Idea 2', keywords: ['acceleration'], nudgeQuestion: 'What about acceleration?' },
      { id: 'a3', label: 'Idea 3', keywords: ['mass'], nudgeQuestion: 'What about mass?' },
      { id: 'a4', label: 'Idea 4', keywords: ['displacement'], nudgeQuestion: 'What about displacement?' },
    ];

    const result = evaluateHigherOrderExplanation({
      studentText: 'The velocity and acceleration both change together.',
      anchors: fourAnchors,
    });

    // Matched a1 and a2 (2 of 4 = 50%)
    assertStrictEqual(result.zone, 'partial_lock_in');
    assertStrictEqual(result.passed, false);
    assertStrictEqual(result.scorePct, 50);
    assert(result.matchedAnchorIds.includes('a1'), 'should lock in a1');
    assert(result.matchedAnchorIds.includes('a2'), 'should lock in a2');
    assertStrictEqual(result.missingAnchors.length, 2);
    // Nudge prompt must be the nudgeQuestion of the FIRST missing anchor (a3)
    assertStrictEqual(result.nudgePrompt, 'What about mass?');
    assertStrictEqual(result.polishTip, null);
  });

  it('assigns >= 65% to Zone 1: PASS + Polish when 2 of 3 anchors match (67%)', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'An external net force causes an acceleration that is directly proportional to that force.',
      anchors: newtonSecondLawAnchors,
    });

    assertStrictEqual(result.zone, 'pass_and_polish');
    assertStrictEqual(result.passed, true);
    assertStrictEqual(result.scorePct, 67);
    assert(result.matchedAnchorIds.includes('anchor-fnet'), 'should match fnet');
    assert(result.matchedAnchorIds.includes('anchor-proportional'), 'should match proportional');
    assertStrictEqual(result.missingAnchors.length, 1);
    assertStrictEqual(result.missingAnchors[0].id, 'anchor-mass');
    assertStrictEqual(result.nudgePrompt, null);
    // Polish tip is populated to teach the remaining detail
    assert(
      result.polishTip !== null && result.polishTip.includes('Acceleration is inversely proportional to mass'),
      'polish tip should mention the missing mass anchor'
    );
  });

  it('assigns >= 65% with polishTip = null when 100% of anchors match', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'A net force produces an acceleration that is directly proportional to the force, while the mass or inertia resists it inversely.',
      anchors: newtonSecondLawAnchors,
    });

    assertStrictEqual(result.zone, 'pass_and_polish');
    assertStrictEqual(result.passed, true);
    assertStrictEqual(result.scorePct, 100);
    assertStrictEqual(result.matchedAnchorIds.length, 3);
    assertStrictEqual(result.missingAnchors.length, 0);
    assertStrictEqual(result.nudgePrompt, null);
    assertStrictEqual(result.polishTip, null);
  });
});

describe('Multi-Turn Lock-In Persistence', () => {
  it('preserves previously locked anchors across chat turns and passes on incremental completion', () => {
    // Turn 1: Student mentions only net force
    const turn1Result = evaluateHigherOrderExplanation({
      studentText: 'An external push or pull acts on the body.',
      anchors: newtonSecondLawAnchors,
    });

    // 1 of 3 = 33% -> guided hint
    assertStrictEqual(turn1Result.zone, 'guided_hint');
    assertStrictEqual(turn1Result.matchedAnchorIds.length, 1);
    assert(turn1Result.matchedAnchorIds.includes('anchor-fnet'), 'should match fnet');

    // Turn 2: Student receives nudge and provides the remaining two mechanisms
    // Student does NOT repeat "net force" or "push/pull", only typing the rest!
    const turn2Result = evaluateHigherOrderExplanation({
      studentText: 'This acceleration is directly proportional to it, but inversely proportional to mass.',
      anchors: newtonSecondLawAnchors,
      previouslyLockedAnchorIds: turn1Result.matchedAnchorIds, // Persistence from Turn 1!
    });

    // Turn 2 should lock in all 3 anchors!
    assertStrictEqual(turn2Result.zone, 'pass_and_polish');
    assertStrictEqual(turn2Result.passed, true);
    assertStrictEqual(turn2Result.scorePct, 100);
    assert(turn2Result.matchedAnchorIds.includes('anchor-fnet'), 'preserved from Turn 1');
    assert(turn2Result.matchedAnchorIds.includes('anchor-proportional'), 'matched in Turn 2');
    assert(turn2Result.matchedAnchorIds.includes('anchor-mass'), 'matched in Turn 2');
    assertStrictEqual(turn2Result.missingAnchors.length, 0);
  });
});

describe('Edge Cases & Resiliency', () => {
  it('handles empty anchors gracefully with 100% pass', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'anything',
      anchors: [],
    });
    assertStrictEqual(result.passed, true);
    assertStrictEqual(result.scorePct, 100);
  });

  it('handles empty student text gracefully without crashing', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: '',
      anchors: newtonSecondLawAnchors,
    });
    assertStrictEqual(result.passed, false);
    assertStrictEqual(result.scorePct, 0);
    assertStrictEqual(result.zone, 'guided_hint');
  });

  it('preserves custom polish tip when provided', () => {
    const result = evaluateHigherOrderExplanation({
      studentText: 'Net force produces an acceleration directly proportional to the force.',
      anchors: newtonSecondLawAnchors,
      customPolishTip: 'Custom teacher tip: Remember Newton second law formula F = ma.',
    });
    assertStrictEqual(result.polishTip, 'Custom teacher tip: Remember Newton second law formula F = ma.');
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
