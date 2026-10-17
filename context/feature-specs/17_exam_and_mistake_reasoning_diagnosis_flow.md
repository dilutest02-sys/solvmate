# Feature Spec 17: Multi-Concept Exam Error Diagnosis, "Help Me Understand My Mistake" & Concept Remediation Page

## Goal
Build the **Chapter/Multi-Chapter Exam Runner**, the **Two-Method Multi-Concept Error Diagnosis UI** (Structured MCQ Diagnostics + Opt-in `"Help me understand my mistake"` AI Step-by-Step Reasoning Evaluation), and the dedicated **Concept Remediation Page** (`app/(student)/concept/[id].tsx`) so students can see exact per-concept rubric scores (e.g., *100%, 100%, 50%, 0%*) and jump directly to relearn weak concepts[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `components/learning/MistakeReasoningSheet.tsx` (Opt-in step-by-step reasoning input + `needs_clarification` 1-step follow-up + Concept Rubric Breakdown card).
  - `app/(student)/curriculum/exam/[deckId].tsx` (Exam runner & post-question/post-exam Concept Error Diagnosis screen).
  - `app/(student)/concept/[id].tsx` (Dedicated Concept Remediation Page with `Open Lesson`, `Open Notes`, and `Start Focused Practice` workflows).
- **Out of Scope (Do NOT Touch):**
  - Do NOT call the Gemini Edge Function automatically on every wrong MCQ; only call it on `long_answer` submission OR when the student taps `"Help me understand my mistake"` and submits their written reasoning.

## Technical Implementation

### 1. Multi-Concept Error Diagnosis Component (`components/learning/MistakeReasoningSheet.tsx`)
Implements your locked **Option C (Staged, Cost-Effective Diagnosis)** flow:
1. **Path 1 — Structured MCQ Diagnostic (Zero AI Cost):**
   - If the student selects a wrong MCQ option mapped to a `linked_concept_id` / `misconception_note`, display the targeted misconception immediately.
   - If the wrong MCQ option is ambiguous and `question.diagnostic_followup_json` exists, render the short diagnostic follow-up question to isolate which concept failed.
2. **Path 2 — Opt-in `"Help me understand my mistake"` Written Reasoning Diagnosis:**
   - Button on any missed multi-concept question: `"Help me understand my mistake"`.
   - Opens a focused input card prompting: *"Explain step-by-step how you solved or approached this question (e.g., which formula you used first and how you substituted values)."*
   - Calls `evaluateAnswerWithAI` (`evaluationMode: 'mistake_reasoning_diagnosis'`, Spec `08`).
   - **Clarification Safeguard:** If `confidenceState === 'needs_clarification'`, display `clarificationQuestion` and a single short reply input rather than inventing fake concept percentages.
   - **Concept Rubric Breakdown UI:** When `confidenceState === 'sufficient_evidence'`, render:
     - **Earliest Error Step Banner:** Highlights the exact step where reasoning diverged.
     - **Per-Concept Score Bars:** For each linked concept in `conceptBreakdown`, render its title, percentage bar (`100%`, `50%`, `0%`, or `"Not enough evidence"`), supporting evidence note, and an `"Explore this concept"` button that routes to `/(student)/concept/[conceptId]`.
     - Automatically updates `student_concept_mastery` (`needs_reinforcement` for concepts `< 70%`) and adds the question + weak `concept_id` to `student_review_queue`.

### 2. Dedicated Concept Remediation Page (`app/(student)/concept/[id].tsx`)
When a student taps `"Explore this concept"` from an Exam Diagnosis, Cumulative Quiz, or Topics Mind Map:
- Loads the concept's metadata, chapter title, and current `ConceptMasteryPill` status without forcing the student to search through the chapter hierarchy.
- Provides 3 direct, self-contained remediation actions backed by saved database content:
  1. **`1. Relearn the Concept` (`Open Lesson`):** Opens the concept's video/diagram/teaching blocks.
  2. **`2. Review Notes` (`Open Notes`):** Filters directly to the concept's saved Markdown notes, formulas, and worked examples.
  3. **`3. Attempt Focused Practice` (`Start Practice`):** Launches a single-concept practice session (Spec `15`) filtered strictly to questions tagged only with this `concept_id`.

## Verification Checklist
- [ ] Ordinary wrong MCQs do NOT trigger an AI call unless the student taps `"Help me understand my mistake"` and submits reasoning.
- [ ] Submitting step-by-step reasoning evaluates against `question_rubric_criteria` and renders per-concept percentage bars (`100%`, `50%`, `0%`) or requests 1 clarification if evidence is insufficient.
- [ ] Clicking `"Explore this concept"` navigates directly to `/(student)/concept/[id]` with working `Open Lesson`, `Open Notes`, and `Start Practice` buttons.
- [ ] Weak concepts diagnosed in an exam transition to `'needs_reinforcement'` and queue into `student_review_queue`.
- [ ] `npx tsc --noEmit` passes with zero errors[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `17_exam_and_mistake_reasoning_diagnosis_flow.md` as `COMPLETE`[cite: 2].
