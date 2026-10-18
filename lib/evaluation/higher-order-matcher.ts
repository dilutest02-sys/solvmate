/**
 * Zero-AI Higher-Order Thinking Matcher (Pure TypeScript).
 * ZERO React Native UI imports — 100% offline-capable, $0 Gemini API cost, 0ms network latency.
 *
 * Evaluates typed or voice-dictated student explanations locally using:
 * 1. 80% Word-Level Fuzzy Tolerance (Damerau-Levenshtein distance + stem/inflection recognition)
 * 2. 3-Zone Core-Idea Anchor Grader:
 *    - >= 65%: PASS + Polish
 *    - 40%..64%: Partial Lock-In + 1 Nudge
 *    - < 40%: Guided Hint
 */

export interface CoreIdeaAnchor {
  id: string;
  label: string;          // e.g., "Force increases acceleration"
  keywords: string[];     // Synonyms/phrases: ["force", "push", "pull", "f_net", "directly proportional"]
  nudgeQuestion: string;  // Asked when this anchor is missing in Partial Lock-In mode
}

export interface HigherOrderEvaluationResult {
  zone: 'pass_and_polish' | 'partial_lock_in' | 'guided_hint';
  passed: boolean;
  scorePct: number;                     // 0..100
  matchedAnchorIds: string[];           // Locked-in anchors (persisted across turns!)
  missingAnchors: CoreIdeaAnchor[];
  feedbackMessage: string;
  nudgePrompt: string | null;           // Populated in 'partial_lock_in' (40%..64%) or 'guided_hint' (<40%)
  polishTip: string | null;             // Populated when passed with 65%..95% to teach the remaining detail
}

export interface HigherOrderEvaluationInput {
  studentText: string;
  anchors: CoreIdeaAnchor[];
  previouslyLockedAnchorIds?: string[];
  guidedHint?: string | null;
  customPolishTip?: string | null;
}

/**
 * Computes Damerau-Levenshtein distance between two strings,
 * accounting for insertions, deletions, substitutions, and adjacent transpositions.
 */
export function damerauLevenshteinDistance(a: string, b: string): number {
  const an = a.length;
  const bn = b.length;
  if (an === 0) return bn;
  if (bn === 0) return an;

  const matrix: number[][] = [];
  for (let i = 0; i <= bn; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= an; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= bn; i++) {
    for (let j = 1; j <= an; j++) {
      const cost = b.charAt(i - 1) === a.charAt(j - 1) ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,       // deletion
        matrix[i][j - 1] + 1,       // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );

      // Transposition check
      if (
        i > 1 &&
        j > 1 &&
        b.charAt(i - 1) === a.charAt(j - 2) &&
        b.charAt(i - 2) === a.charAt(j - 1)
      ) {
        matrix[i][j] = Math.min(matrix[i][j], matrix[i - 2][j - 2] + 1);
      }
    }
  }

  return matrix[bn][an];
}

/**
 * Normalizes a word for comparison: converts to lower case and strips non-alphanumeric edges.
 */
export function cleanWord(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^[^a-z0-9_]+|[^a-z0-9_]+$/gi, '')
    .trim();
}

/**
 * Splits text into cleaned words (tokens).
 */
export function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .map(cleanWord)
    .filter((w) => w.length > 0);
}

/**
 * Checks if candidate word matches target word with 80% fuzzy tolerance,
 * accounting for scientific terminology, speech-to-text dictation slips,
 * and standard suffixes (e.g., -ing, -ed, -s, -tion, -ally).
 */
export function isFuzzyWordMatch(
  targetWord: string,
  candidateWord: string,
  threshold: number = 0.8
): boolean {
  const a = cleanWord(targetWord);
  const b = cleanWord(candidateWord);

  if (!a || !b) return false;
  if (a === b) return true;

  // Short words (<= 3 chars): strictly exact match (avoids false-matching "net" with "not")
  if (Math.min(a.length, b.length) <= 3) {
    return false;
  }

  // 4-letter words: allow at most distance 1 if first char matches (e.g., "mass" vs "mase")
  if (Math.min(a.length, b.length) === 4) {
    if (a.charAt(0) !== b.charAt(0)) return false;
    return damerauLevenshteinDistance(a, b) <= 1;
  }

  // Common scientific stem check: if one word starts with the core stem of the other
  // e.g. "accelerate" vs "acceleration", "friction" vs "frictional"
  const minStemLen = 5;
  if (a.length >= minStemLen && b.length >= minStemLen) {
    const commonPrefixLen = getCommonPrefixLength(a, b);
    if (commonPrefixLen >= minStemLen) {
      const remainingA = a.slice(commonPrefixLen);
      const remainingB = b.slice(commonPrefixLen);
      // Valid morphological variations
      if (remainingA.length <= 4 && remainingB.length <= 4) {
        return true;
      }
    }
  }

  // Bounded Damerau-Levenshtein similarity
  const maxLen = Math.max(a.length, b.length);
  const dist = damerauLevenshteinDistance(a, b);
  const similarity = 1 - dist / maxLen;

  return similarity >= threshold;
}

function getCommonPrefixLength(a: string, b: string): number {
  let len = 0;
  const max = Math.min(a.length, b.length);
  while (len < max && a.charAt(len) === b.charAt(len)) {
    len++;
  }
  return len;
}

/**
 * Checks if a keyword or multi-word phrase matches within the student text.
 */
export function matchesKeyword(keyword: string, studentTokens: string[], fullNormalizedText: string): boolean {
  const cleanedKeyword = cleanWord(keyword);

  // 1. Direct substring match on normalized text
  const normalizedKeyword = keyword.toLowerCase().trim().replace(/\s+/g, ' ');
  if (normalizedKeyword.length > 0 && fullNormalizedText.includes(normalizedKeyword)) {
    return true;
  }

  // 2. Multi-word phrase matching
  const kwWords = normalizedKeyword.split(/\s+/).map(cleanWord).filter(Boolean);
  if (kwWords.length > 1) {
    // Check if consecutive or nearly-consecutive tokens match each word in the phrase
    for (let i = 0; i <= studentTokens.length - kwWords.length; i++) {
      let matchedPhrase = true;
      for (let j = 0; j < kwWords.length; j++) {
        if (!isFuzzyWordMatch(kwWords[j], studentTokens[i + j])) {
          matchedPhrase = false;
          break;
        }
      }
      if (matchedPhrase) {
        return true;
      }
    }
    return false;
  }

  // 3. Single-word matching against all student tokens
  if (cleanedKeyword) {
    for (const token of studentTokens) {
      if (isFuzzyWordMatch(cleanedKeyword, token)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Checks if a specific CoreIdeaAnchor is satisfied by the student's text.
 */
export function isAnchorMatched(
  anchor: CoreIdeaAnchor,
  studentTokens: string[],
  fullNormalizedText: string
): boolean {
  for (const kw of anchor.keywords) {
    if (matchesKeyword(kw, studentTokens, fullNormalizedText)) {
      return true;
    }
  }
  return false;
}

/**
 * Main evaluation function for Higher-Order Thinking Chat.
 * Deterministically grades student explanations against teacher-defined Core Idea Anchors
 * into one of 3 pedagogical zones:
 * - >= 65%: PASS + Polish
 * - 40%..64%: Partial Lock-In + 1 Nudge
 * - < 40%: Guided Hint
 */
export function evaluateHigherOrderExplanation(
  input: HigherOrderEvaluationInput
): HigherOrderEvaluationResult {
  const {
    studentText,
    anchors,
    previouslyLockedAnchorIds = [],
    guidedHint = null,
    customPolishTip = null,
  } = input;

  // Handle edge case: empty anchors definition
  if (!anchors || anchors.length === 0) {
    return {
      zone: 'pass_and_polish',
      passed: true,
      scorePct: 100,
      matchedAnchorIds: [],
      missingAnchors: [],
      feedbackMessage: 'Great job! Concept criteria fulfilled.',
      nudgePrompt: null,
      polishTip: null,
    };
  }

  const normalizedText = (studentText || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const studentTokens = tokenizeWords(studentText || '');

  // Track matched anchors
  const matchedSet = new Set<string>();

  // 1. Restore previously locked anchors
  for (const prevId of previouslyLockedAnchorIds) {
    if (anchors.some((a) => a.id === prevId)) {
      matchedSet.add(prevId);
    }
  }

  // 2. Evaluate current student text against all anchors
  for (const anchor of anchors) {
    if (matchedSet.has(anchor.id)) {
      continue; // Already locked in
    }
    if (isAnchorMatched(anchor, studentTokens, normalizedText)) {
      matchedSet.add(anchor.id);
    }
  }

  const matchedAnchorIds = Array.from(matchedSet);
  const matchedAnchors = anchors.filter((a) => matchedSet.has(a.id));
  const missingAnchors = anchors.filter((a) => !matchedSet.has(a.id));

  const totalCount = anchors.length;
  const matchedCount = matchedAnchorIds.length;
  const scorePct = Math.round((matchedCount / totalCount) * 100);

  // 3-Zone Classification
  if (scorePct >= 65) {
    // Zone 1: Pass & Polish
    const passed = true;
    const isPerfect = missingAnchors.length === 0;

    let polishTip: string | null = null;
    if (!isPerfect) {
      if (customPolishTip) {
        polishTip = customPolishTip;
      } else {
        const missingLabels = missingAnchors.map((a) => a.label).join('; ');
        polishTip = `Pro-Tip: To make your answer NEET/JEE exam-ready, also connect: ${missingLabels}.`;
      }
    }

    const matchedLabels = matchedAnchors.map((a) => a.label).join(', ');
    const feedbackMessage = isPerfect
      ? `Outstanding explanation! You mastered all ${totalCount} core scientific mechanism anchors.`
      : `Solid understanding! You nailed the core principle (${matchedLabels}).`;

    return {
      zone: 'pass_and_polish',
      passed,
      scorePct,
      matchedAnchorIds,
      missingAnchors,
      feedbackMessage,
      nudgePrompt: null,
      polishTip,
    };
  } else if (scorePct >= 40) {
    // Zone 2: Partial Lock-In + 1 Nudge
    const passed = false;
    const nextMissing = missingAnchors[0];
    const matchedLabels = matchedAnchors.map((a) => a.label).join(', ');

    const feedbackMessage = `Good progress! Locked in: "${matchedLabels}". Let's complete the remaining mechanism.`;
    const nudgePrompt = nextMissing ? nextMissing.nudgeQuestion : null;

    return {
      zone: 'partial_lock_in',
      passed,
      scorePct,
      matchedAnchorIds,
      missingAnchors,
      feedbackMessage,
      nudgePrompt,
      polishTip: null,
    };
  } else {
    // Zone 3: Guided Hint (< 40%)
    const passed = false;
    const nextMissing = missingAnchors[0];
    const feedbackMessage =
      matchedCount > 0
        ? `You've touched on one part, but the core scientific mechanism needs a clearer explanation.`
        : `Let's break this down. Focus on the core cause-and-effect relationship.`;

    const nudgePrompt =
      guidedHint ||
      (nextMissing
        ? nextMissing.nudgeQuestion
        : 'Think about how the forces and properties directly interact.');

    return {
      zone: 'guided_hint',
      passed,
      scorePct,
      matchedAnchorIds,
      missingAnchors,
      feedbackMessage,
      nudgePrompt,
      polishTip: null,
    };
  }
}
