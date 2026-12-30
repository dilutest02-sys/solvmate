# Feature Spec 05: Backward-Compatible V1 & V2 Pipe-Separated Question Import Parser

## Goal
Build a pure TypeScript, zero-UI parser and validator (`lib/parsers/pipe-parser.ts`) that supports both Solvmate's legacy **V1 (6-field)** and extended **V2 (9-field)** pipe-separated question import formats, including strict escaping rules, Cognitive Thinking Level (`1..5`) validation, Concept Tags, Rubric Criteria, and row-by-row error reporting for teacher preview.

## Scope & System Boundaries
- **In Scope:**
  - `lib/parsers/pipe-parser.ts`
  - `lib/parsers/__tests__/pipe-parser.test.ts` (Unit tests covering V1, V2, escaping, empty optional fields, and malformed rows).
- **Out of Scope (Do NOT Touch):**
  - Do NOT build the Teacher Deck Import UI screen in this spec (that is Spec `12`)[cite: 2].
  - Do NOT couple this file to React Native components or Supabase network calls.

## Technical Implementation

### 1. Supported Formats & Explicit Version Selection
The parser function `parsePipeSeparatedQuestions(rawInput: string, options: { formatVersion: 'V1' | 'V2', activityType?: 'concept_practice' | 'integration_quiz' | 'chapter_exam' | 'assigned_deck' })` must support:

- **Optional Header Marker:** If the first non-empty line is `#SOLVMATE_IMPORT_V1` or `#SOLVMATE_IMPORT_V2`, verify it matches `options.formatVersion` (or auto-select when mode is `'AUTO_HEADER'`). Never silently guess between V1 and V2 based on field count alone if a row has unescaped pipes.
- **V1 Legacy Format (Exactly 6 unescaped pipe-delimited fields):**
  `TYPE|Question|Answer|Options(;separated)|Explanation|Hints(;separated)`
  - Automatically defaults:
    - `thinkingLevel = 1`
    - `conceptTags = []`
    - `rubricCriteria = []`
- **V2 Extended Format (Exactly 9 unescaped pipe-delimited fields):**
  `TYPE|Question|Answer|Options(;separated)|Explanation|Hints(;separated)|ThinkingLevel|ConceptTags(;separated)|RubricCriteria(;separated)`

### 2. Escaping & Delimiter Rules
Implement a character-aware tokenizer (not a naive `.split('|')`) that honors:
- `\|` -> literal `|`
- `\;` -> literal `;` (inside semicolon-separated lists: `Options`, `Hints`, `ConceptTags`, `RubricCriteria`)
- `\n` -> literal newline `\n` inside `Question`, `Explanation`, or `Hints`
- `\\` -> literal backslash `\`
- Empty optional fields (`||`) must yield an empty string `""` or empty array `[]` without shifting subsequent field positions.

### 3. Field Validation Rules
For each non-empty, non-comment row (tracking 1-based `rowNumber` from the original input):
1. `TYPE` (case-insensitive, normalized):
   - Accepts `'MCQ'`, `'ONE_WORD'` (or `'ONEWORD'`), `'LONG_ANSWER'` (or `'LONG'`).
2. `Question` & `Answer`:
   - Must be non-empty after trimming.
3. `Options` (`;`-separated):
   - Required when `TYPE === 'MCQ'` (must have at least 2 non-empty options, and `Answer` must match one of the options or be a valid option index/text).
   - For `ONE_WORD`, semicolon-separated values in `Options` (if provided) are stored as `accepted_variations`.
4. `ThinkingLevel` (V2 Field 7):
   - If empty in V2, defaults to `1`. Otherwise must parse to an integer in `1, 2, 3, 4, 5`.
   - **Rule:** Number of concept tags never overrides `ThinkingLevel`.
5. `ConceptTags` (V2 Field 8, `;`-separated):
   - Parsed into `string[]` of trimmed non-empty concept tags.
   - If `options.activityType === 'concept_practice'` and `conceptTags.length > 1`, emit a validation error (`"Single-concept lesson practice questions can only have 1 ConceptTag"`).
   - If `options.activityType === 'integration_quiz'` and `conceptTags.length < 2`, emit a validation error (`"Cumulative integration quiz questions must integrate at least 2 ConceptTags"`).
6. `RubricCriteria` (V2 Field 9, `;`-separated):
   - Supports entries formatted either as `"ConceptTag::Criterion text::MaxPoints"` or `"Criterion text"` (defaulting `maxPoints = 1`).

### 4. Return Signature
```typescript
export interface ParsedRubricCriterion {
  conceptTag: string | null;
  criterionText: string;
  maxPoints: number;
}

export interface ParsedQuestionRow {
  rowNumber: number;
  questionType: 'mcq' | 'one_word' | 'long_answer';
  promptText: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
  hints: string[];
  thinkingLevel: 1 | 2 | 3 | 4 | 5;
  conceptTags: string[];
  rubricCriteria: ParsedRubricCriterion[];
}

export interface PipeImportRowError {
  rowNumber: number;
  rawLine: string;
  errors: string[];
}

export interface PipeImportParseResult {
  formatVersion: 'V1' | 'V2';
  validRows: ParsedQuestionRow[];
  invalidRows: PipeImportRowError[];
  isValid: boolean; // true only when invalidRows.length === 0 and validRows.length > 0
}

```

## Verification Checklist

* [ ] Valid 6-field V1 lines parse cleanly with `thinkingLevel = 1`, `conceptTags = []`, `rubricCriteria = []`.
* [ ] Valid 9-field V2 lines parse `thinkingLevel` (`1..5`), multiple `;`-separated `conceptTags`, and `rubricCriteria`.
* [ ] Escaped sequences (`\|`, `\;`, `\n`, `\\`) and empty optional fields (`||`) do not shift columns.
* [ ] Invalid rows return exact 1-based `rowNumber` and human-readable error messages.
* [ ] All unit tests in `lib/parsers/__tests__/pipe-parser.test.ts` and `npx tsc --noEmit` pass.


* [ ] Update `/context/progress-tracker.md` to mark `05_pipe_import_parser_v1_v2.md` as `COMPLETE`.
