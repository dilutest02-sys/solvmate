# Feature Spec 08: Supabase Edge Function (`evaluate-answer`) for Long Answers & Mistake Reasoning Diagnosis

## Goal
Build the protected Supabase Edge Function (`supabase/functions/evaluate-answer/index.ts`) calling **Gemini Flash** (`gemini-2.5-flash`) and its typed client wrapper (`lib/evaluation/ai-evaluator-client.ts`) to support two bounded, cost-controlled workflows:
1. **Long-Answer Rubric Evaluation**
2. **"Help me understand my mistake" Step-by-Step Reasoning Diagnosis** for complex multi-concept questions[cite: 1, 2].

## Scope & System Boundaries
- **In Scope:**
  - `supabase/functions/evaluate-answer/index.ts`
  - `lib/evaluation/ai-evaluator-client.ts` (Client invoker with `AbortController` timeout, retry guard, and structured fallback).
- **Out of Scope (Do NOT Touch):**
  - Do NOT use OpenRouter, Trigger.dev, or audio transcription[cite: 1, 2].
  - Do NOT call this Edge Function for ordinary MCQ answer checking.

## Technical Implementation

### 1. Edge Function Security & Request Validation (`supabase/functions/evaluate-answer/index.ts`)
Modeled on the authenticated Supabase Edge Function pattern[cite: 1]:
1. Handle `OPTIONS` CORS preflight[cite: 1].
2. Validate `Authorization` header using `supabaseClient.auth.getUser()`[cite: 1]. Return `401 Unauthorized` if no valid session exists[cite: 1].
3. Parse and validate request payload:
   ```typescript
   interface EvaluateAnswerRequest {
     questionId: string;
     evaluationMode: 'long_answer_rubric' | 'mistake_reasoning_diagnosis';
     promptText: string;
     expectedAnswer: string;
     studentResponseText: string; // Student's long answer OR step-by-step reasoning explanation
     selectedWrongOptionText?: string;
     rubricCriteria: Array<{
       criterionId?: string;
       conceptId: string | null;
       conceptTag: string;
       criterionText: string;
       maxPoints: number;
     }>;
   }

```

4. Enforce input guardrails:
* Reject empty `studentResponseText` (`< 5` chars) with `400 Bad Request`.
* Truncate/cap `studentResponseText` at `2000` chars to bound token cost.
* Read `GEMINI_API_KEY` from `Deno.env.get('GEMINI_API_KEY')` (never from client).



### 2. Gemini Flash Prompt & Strict JSON Schema Output

Call the Gemini `generateContent` REST endpoint (`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`) with a 22-second `AbortController` timeout and `responseMimeType: "application/json"`:

* System Instruction rules:
* Compare `studentResponseText` against `promptText`, `expectedAnswer`, and `rubricCriteria`.
* Identify the **earliest incorrect reasoning step** (`earliestErrorStep`).
* Explain the specific misconception concisely (`misconceptionSummary`) and provide a brief constructive correction (`briefCorrection`).
* Evaluate each rubric criterion. If the student's written working is too vague or brief to judge whether they understood a concept, set `confidenceState: "needs_clarification"` and provide ONE short, targeted question in `clarificationQuestion` instead of guessing certainty.


* Normalized JSON Response structure:
```typescript
export interface EvaluateAnswerResponse {
  confidenceState: 'sufficient_evidence' | 'needs_clarification';
  isOverallCorrect: boolean;
  overallScorePct: number | null;
  earliestErrorStep: string | null;
  misconceptionSummary: string;
  briefCorrection: string;
  clarificationQuestion: string | null;
  conceptBreakdown: Array<{
    conceptId: string | null;
    conceptTag: string;
    scorePct: number | null; // null if insufficient evidence for this concept
    status: 'correct' | 'partial' | 'incorrect' | 'insufficient_evidence';
    evidence: string;
  }>;
}

```


* Persist the result into `public.diagnostic_evaluations` before returning `200 OK`.



### 3. Client Wrapper (`lib/evaluation/ai-evaluator-client.ts`)

* Invoke `supabase.functions.invoke('evaluate-answer', { body })` with a 25-second client timeout and at most 1 retry on transient network error.


* If the network or AI service is unavailable, return a clean typed error result `{ ok: false, errorMessage: 'AI evaluation is temporarily unavailable. Your answer has been saved—please try again shortly.' }` so the student never loses progress.

## Verification Checklist

* [ ] Unauthenticated requests to `evaluate-answer` return `401`.


* [ ] `GEMINI_API_KEY` is read exclusively via `Deno.env.get` inside `supabase/functions/`.
* [ ] Ambiguous/one-line reasoning ("I guessed B") returns `confidenceState: 'needs_clarification'` and a `clarificationQuestion` rather than fake concept percentages.
* [ ] Step-by-step physics/chemistry reasoning returns `earliestErrorStep` and per-concept `scorePct` breakdown.
* [ ] `npx tsc --noEmit` passes on client wrapper.


* [ ] Update `/context/progress-tracker.md` to mark `08_edge_function_ai_reasoning_evaluator.md` as `COMPLETE`.
