# SOLVMATE — CODE STANDARDS & ENGINEERING CONVENTIONS

## Production V1 database/server conventions

Prisma 7 schema/types and SQL migrations belong in `prisma/` and `lib/server/`; client modules must not import them, including transitive imports. Runtime DTOs will live outside server code. Keep `DATABASE_URL`/`DIRECT_URL` and provider secrets server-only. Use composite tenant/child keys, parameterized queries, named SQL constraints, immutable receipts/evidence and explicit database transactions. The server derives authorization scope from verified Clerk identity and current membership or Parent Account child-link permissions; a supplied ID is never authorization. Follow the accepted [account authorization design](account-authorization-design.md); historical parent capabilities do not define the target model.

Use the active Production V1 spec and accepted designs for provider policy. [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md) defines one Student experience, with voice and career features as standard capabilities. Regenerate database types from the pinned schema.

## Shared TypeScript & Expo conventions
- **Strict TypeScript:** `strict: true` must remain enabled in `tsconfig.json`. Never use `any`[cite: 2]. Use explicit interfaces or `unknown` with type guards[cite: 1].
- **Design Tokens Only:** Never hardcode hex values (`#1E3A8A`, `#FFFFFF`, etc.) inside screen or component files[cite: 2]. Always import tokens from `@/constants/theme` (`Colors`, `Spacing`, `Typography`, `Radii`, `Shadows`)[cite: 1, 2].
- **Safe Area & Screen Wrappers:** Every top-level tab and stack screen must use `SafeAreaView` from `react-native-safe-area-context` with explicit `edges={['top', 'left', 'right']}`[cite: 1] and `Colors.light.background`[cite: 1].
- **Separation of Concerns:**
  - Pure domain logic (`lib/fsrs`, `lib/mastery`, `lib/parsers`, `lib/evaluation`, `lib/reports`) must have ZERO React Native UI imports so they can be unit-tested in isolation.
  - Keep database queries and mutations behind typed service interfaces. Production database access belongs in server-only modules. Retained legacy client integrations use the existing typed `lib/api/` services.

## Retained prototype conventions

Apply the following rules when maintaining the existing Supabase importer and evaluator. Production V1 changes follow the server and authorization conventions above and the [architecture](architecture.md) and the active spec.

### Pipe-Separated (`|`) Parser Standards (`lib/parsers/pipe-parser.ts`)
- **Explicit Version Selection:** Support `V1` (6 fields) and `V2` (9 fields) via explicit import mode or `#SOLVMATE_IMPORT_V2` header. Do not silently guess when a row has malformed unescaped pipes.
- **Escaping Rules:**
  - `\|` -> literal pipe `|`
  - `\;` -> literal semicolon `;`
  - `\n` -> line break within question/explanation text
  - `\\` -> literal backslash `\`
- **Empty Optional Fields:** Consecutive pipes `||` represent an empty string/array for that column without shifting subsequent columns.
- **Validation Output:** Return `{ validRows: ParsedQuestionRow[], errors: { rowNumber: number, rawLine: string, message: string }[] }`. Never write to Supabase if the teacher hasn't confirmed the preview.

### Deterministic vs. AI Evaluation Standards (`lib/evaluation/` & `supabase/functions/`)
- **MCQs:** Checked 100% deterministically on client/database. If incorrect and the chosen option has a `linked_concept_id` or `diagnostic_followup_json`, trigger the structured diagnostic flow without calling AI.
- **One-Word Questions:** Checked via deterministic normalization (trim, lowercase, strip punctuation regex[cite: 1], compare against `correct_answer` and `accepted_variations`, plus bounded Levenshtein distance <= 1 for words >= 6 chars).
- **Protected Edge Function (`evaluate-answer`):**
  - Verify caller's Supabase JWT via `Authorization` header (`401 Unauthorized` if missing/invalid).
  - Enforce a 22-second server timeout (`AbortController`) and 25-second client timeout, plus maximum input length (`studentResponseText <= 2000` chars).
  - Prompt Gemini Flash to return strict JSON matching camelCase `EvaluateAnswerResponse`:
    - `confidenceState`: `'sufficient_evidence' | 'needs_clarification'`
    - `isOverallCorrect`: `boolean`
    - `overallScorePct`: `number | null`
    - `earliestErrorStep`: `string | null`
    - `misconceptionSummary`: `string`
    - `briefCorrection`: `string`
    - `clarificationQuestion`: `string | null` (populated when `confidenceState === 'needs_clarification'`)
    - `conceptBreakdown`: `Array<{ conceptId: string | null, conceptTag: string, scorePct: number | null, status: 'correct' | 'partial' | 'incorrect' | 'insufficient_evidence', evidence: string }>`
