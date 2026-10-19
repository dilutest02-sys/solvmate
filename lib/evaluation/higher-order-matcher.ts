/**
 * Zero-AI Higher-Order Thinking Matcher (Pure TypeScript).
 * ZERO React Native UI imports — 100% offline-capable, $0 Gemini API cost, 0ms network latency.
 *
 * Evaluates typed or voice-dictated student explanations locally using:
 * 1. 80% Word-Level Fuzzy Tolerance (Damerau-Levenshtein distance, phonetic dictation normalization, stem matching)
 * 2. Negation Guard: Rejects contradicted keywords when preceded within 2 words by a negative token
 * 3. Auto-Anchor Fallback: Extracts 2–4 CoreIdeaAnchors from higher_order_expected_answer when manual anchors are omitted
 * 4. Cumulative Partial Lock-In: Persists locked-in anchors across turns
 * 5. 3-Zone Core-Idea Anchor Grader:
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
  previouslyMatchedAnchorIds?: string[];
  previouslyLockedAnchorIds?: string[];
  guidedHint?: string | null;
  customPolishTip?: string | null;
}

const NEGATION_WORDS = new Set([
  'not',
  'never',
  'no',
  'doesnt',
  "doesn't",
  'dont',
  "don't",
  'cannot',
  'cant',
  "can't",
  'without',
  'isnt',
  "isn't",
  'arent',
  "aren't",
  'neither',
  'nor',
  'hardly',
  'fails',
]);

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
 * Normalizes a word for comparison: converts to lower case, strips non-alphanumeric edges,
 * and harmonizes common voice dictation / speech-to-text phonetic endings.
 */
export function cleanWord(raw: string): string {
  let w = raw
    .toLowerCase()
    .replace(/^[^a-z0-9_]+|[^a-z0-9_]+$/gi, '')
    .trim();

  // Voice dictation & common scientific phonetics normalization
  w = w.replace(/shun$/g, 'tion');
  w = w.replace(/ya$/g, 'ia');
  w = w.replace(/ph/g, 'f');
  return w;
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
 * Calculates normalized similarity between two words (0.0 to 1.0)
 * accounting for scientific terminology, speech-to-text dictation slips,
 * and morphological stem variations.
 */
export function wordSimilarity(targetWord: string, candidateWord: string): number {
  const a = cleanWord(targetWord);
  const b = cleanWord(candidateWord);

  if (!a || !b) return 0;
  if (a === b) return 1.0;

  // Short words (<= 3 chars): strictly exact match (avoids false-matching "net" with "not")
  if (Math.min(a.length, b.length) <= 3) {
    return 0;
  }

  // 4-letter words: allow at most distance 1 if first char matches (e.g., "mass" vs "mase")
  if (Math.min(a.length, b.length) === 4) {
    if (a.charAt(0) !== b.charAt(0)) return 0;
    return damerauLevenshteinDistance(a, b) <= 1 ? 0.8 : 0;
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
        return 0.9;
      }
    }
  }

  // Bounded Damerau-Levenshtein similarity
  const maxLen = Math.max(a.length, b.length);
  const dist = damerauLevenshteinDistance(a, b);
  return Math.max(0, 1 - dist / maxLen);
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
  return wordSimilarity(targetWord, candidateWord) >= threshold;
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
 * Checks if a keyword or multi-word phrase matches within the student tokens,
 * enforcing the Negation Guard: rejects match if preceded within 2 words by a negative token.
 */
export function matchesKeyword(
  keyword: string,
  studentTokens: string[],
  fullNormalizedText: string
): boolean {
  const cleanedKeyword = cleanWord(keyword);
  const normalizedKeyword = keyword.toLowerCase().trim().replace(/\s+/g, ' ');
  const kwWords = normalizedKeyword.split(/\s+/).map(cleanWord).filter(Boolean);

  // Check if keyword itself intentionally incorporates negation (e.g. "without friction", "not at rest")
  const keywordHasNegation = kwWords.some((w) => NEGATION_WORDS.has(w));

  // Multi-word phrase matching
  if (kwWords.length > 1) {
    for (let i = 0; i <= studentTokens.length - kwWords.length; i++) {
      let matchedPhrase = true;
      for (let j = 0; j < kwWords.length; j++) {
        if (!isFuzzyWordMatch(kwWords[j], studentTokens[i + j])) {
          matchedPhrase = false;
          break;
        }
      }
      if (matchedPhrase) {
        // Negation guard: check 1-2 words preceding the phrase start
        if (!keywordHasNegation) {
          const prev1 = i > 0 ? studentTokens[i - 1] : null;
          const prev2 = i > 1 ? studentTokens[i - 2] : null;
          if ((prev1 && NEGATION_WORDS.has(prev1)) || (prev2 && NEGATION_WORDS.has(prev2))) {
            // Contradicted by negation, skip this occurrence
            continue;
          }
        }
        return true;
      }
    }
    return false;
  }

  // Single-word matching against student tokens
  if (cleanedKeyword) {
    for (let i = 0; i < studentTokens.length; i++) {
      if (isFuzzyWordMatch(cleanedKeyword, studentTokens[i])) {
        // Negation guard: check 1-2 words preceding the matched word
        if (!keywordHasNegation) {
          const prev1 = i > 0 ? studentTokens[i - 1] : null;
          const prev2 = i > 1 ? studentTokens[i - 2] : null;
          if ((prev1 && NEGATION_WORDS.has(prev1)) || (prev2 && NEGATION_WORDS.has(prev2))) {
            // Contradicted by negation, skip this token
            continue;
          }
        }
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
 * Auto-Anchor Fallback:
 * If a teacher only provided a higher_order_expected_answer without entering manual anchors,
 * automatically extracts 2–4 scientific CoreIdeaAnchors.
 */
export function extractDefaultAnchorsFromExpectedAnswer(
  expectedAnswer: string
): CoreIdeaAnchor[] {
  if (!expectedAnswer || expectedAnswer.trim().length === 0) {
    return [];
  }

  const STOP_WORDS = new Set([
    'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'to', 'of', 'in', 'for',
    'on', 'with', 'at', 'by', 'from', 'up', 'about', 'into', 'over', 'after',
    'that', 'this', 'these', 'those', 'it', 'its', 'they', 'them', 'their',
    'can', 'could', 'shall', 'should', 'will', 'would', 'may', 'might', 'must',
    'which', 'who', 'whom', 'whose', 'when', 'where', 'why', 'how', 'all', 'both',
  ]);

  // Split by sentence terminators, semicolons, and clausal conjunctions
  let rawClauses = expectedAnswer
    .split(/(?:[.;!?]|\s+(?:and|while|whereas|because|since|whereby|such\s+that)\s+)/gi)
    .map((c) => c.trim())
    .filter((c) => c.length >= 8);

  // If fewer than 2 clauses, try splitting by comma
  if (rawClauses.length < 2) {
    rawClauses = expectedAnswer
      .split(/[,;]/)
      .map((c) => c.trim())
      .filter((c) => c.length >= 8);
  }

  // If still fewer than 2, split content words in halves
  if (rawClauses.length < 2) {
    const words = tokenizeWords(expectedAnswer);
    if (words.length >= 6) {
      const mid = Math.floor(words.length / 2);
      rawClauses = [
        words.slice(0, mid).join(' '),
        words.slice(mid).join(' '),
      ];
    } else {
      rawClauses = [expectedAnswer.trim()];
    }
  }

  // Bound to 2..4 anchors
  const selectedClauses = rawClauses.slice(0, 4);

  return selectedClauses.map((clause, idx) => {
    const clauseTokens = tokenizeWords(clause);
    const contentWords = clauseTokens.filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
    const label = clause.charAt(0).toUpperCase() + clause.slice(1);

    const keywordsSet = new Set<string>();
    for (const w of contentWords) {
      keywordsSet.add(w);
    }
    if (clause.length < 45) {
      keywordsSet.add(clause.toLowerCase());
    }

    const nudgeQuestion = `Can you explain the key principle regarding "${label}"?`;

    return {
      id: `auto-anchor-${idx + 1}`,
      label,
      keywords: Array.from(keywordsSet),
      nudgeQuestion,
    };
  });
}

/**
 * Main evaluation function for Higher-Order Thinking Chat.
 * Deterministically grades student explanations against Core Idea Anchors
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
    previouslyMatchedAnchorIds,
    previouslyLockedAnchorIds,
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

  // 1. Restore previously locked anchors (supporting both property names)
  const priorLocked = previouslyMatchedAnchorIds || previouslyLockedAnchorIds || [];
  for (const prevId of priorLocked) {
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
