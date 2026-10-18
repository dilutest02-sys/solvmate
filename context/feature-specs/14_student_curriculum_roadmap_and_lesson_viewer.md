# Feature Spec 14: Student 5-Stage Curriculum Roadmap, Stepping-Stone Lessons & Zero-AI Higher-Order Thinking

## Goal
Build the Student's **Curriculum Tab** (`app/(student)/curriculum/index.tsx`) and chapter progression (`app/(student)/curriculum/chapter/[chapterId]/...`) delivering the gamified **5-Stage Sequential Chapter Path (Flow A)** (Duolingo-style stepping stones) with interactive prerequisites, structured concept/procedure lessons, the local **Zero-AI Higher-Order Thinking Evaluator**, analogies, and the 100% Evidence & Reference drill loop with automatic FSRS enrollment.

## Scope & System Boundaries
- **In Scope:**
  - `app/(student)/curriculum/index.tsx`: Subject and chapter progression roadmap.
  - `app/(student)/curriculum/chapter/[chapterId]/index.tsx`: 5-Stage stepping-stone chapter roadmap:
    1. **Stage 1: Prerequisites & Chapter Scoping:**
       - *Node 1.1 — Interactive Prerequisites Check:* Interactive prerequisite pills/buttons (e.g., `sin 0° = 0 & sin 30° = 1/2`, `Vector Resolution`). Student ticks `[✓]` what they know, or taps any pill to open a modal **Prerequisite Micro-Page** explaining the exact principle with an example before ticking it off.
       - *Node 1.2 — Full Chapter Scoping:* 7–10m overview video + visual big-picture map of the entire chapter. Completing Stage 1 unlocks Stage 2.
    2. **Stage 2: Concepts (`C`) + Cumulative Integration Quizzes (`1..N`):**
       - 4 stepping stones per concept:
         1. `Watch Video` (short 7–10m YouTube URL)
         2. `Visual Notes & Examples` (visual cards, diagrams, worked examples)
         3. `Higher-Order Thinking Chat` (text or keyboard voice dictation evaluated locally by Zero-AI 65% Core-Idea Anchor Matcher)
         4. `Single-Concept Practice Quiz` (Stage A Concept Isolation)
       - **Cumulative Integration Gate:** After `Concept 2`, must complete `Cumulative Integration Quiz (Concepts 1 + 2)` before unlocking `Concept 3`. After `Concept 3`, complete `Cumulative Integration Quiz (Concepts 1 + 2 + 3)`, continuing through `1..N`. Completing Stage 2 unlocks Stage 3.
    3. **Stage 3: Procedures (`P`) — Step-by-Step Problem-Solving Recipes:**
       - 2–10 chapter procedures each progressing through: (1) `Short Video` -> (2) `Visual Step-by-Step Recipe & Worked Examples` -> (3) `Higher-Order Thinking Chat` (Zero-AI 65% Core-Idea Matcher) -> (4) `Procedure Practice Quiz`. Completing Stage 3 unlocks Stage 4.
    4. **Stage 4: Analogies (`A`) — Cross-Chapter & Pathway Connections (Zero Quizzes):**
       - Visual connection notes & diagrams linking pathways in this chapter to previously studied chapters (e.g., fluid dynamics <-> cardiac output). **Zero quizzes or testing in Stage 4**—pure cognitive integration. Completing Stage 4 unlocks Stage 5.
    5. **Stage 5: Evidence & Reference (`E & R`) — 100% Drill + Direct Anki/FSRS Enrollment:**
       - High-yield facts, exact values, biological metrics, and constants students easily forget.
       - **100% Completion Loop:** Missed cards repeat in the session until the student answers **100% of them right**.
       - **Automatic FSRS Enrollment:** Every Evidence & Reference item is automatically enrolled into `student_card_fsrs` upon completion to schedule spaced-repetition reviews like Anki.
  - `lib/evaluation/higher-order-evaluator.ts`: Zero-AI Higher-Order Thinking Evaluator with 80% word-level fuzzy tolerance and 3-zone core-idea anchor grading.
- **Out of Scope (Do NOT Touch):**
  - AI Edge Function (`evaluate-answer`): Do NOT call Gemini for Stage 2 or Stage 3 thinking chats; Gemini is strictly reserved for Stage C Multi-Concept Exams.

## Technical Implementation

### 1. Zero-AI Higher-Order Thinking Evaluator (`lib/evaluation/higher-order-evaluator.ts`)
- Pure TypeScript engine operating client-side with zero network latency.
- **80% Word-Level Fuzzy Tolerance:** For normal words, exact match; for technical/scientific words (length >= 5), allows edit distance <= 1-2 (forgiving minor spelling or speech-to-text dictation errors).
- **3-Zone Core-Idea Anchor Grader (`65%` Threshold):**
  - `>= 65%` Core Idea Anchors matched: Returns `{ status: 'passed', matchedAnchors, missingAnchors, polishTip }`.
  - `40% to 64%` Core Idea Anchors matched: Returns `{ status: 'partial', matchedAnchors, missingAnchors, nudgePrompt }` (locks in matched ideas so the student does not re-type them, asks 1 targeted nudge for the missing anchor).
  - `< 40%` Core Idea Anchors matched: Returns `{ status: 'hint_required', matchedAnchors, missingAnchors, guidedHint }`.

### 2. Student Chapter Stepping-Stone Screen (`app/(student)/curriculum/chapter/[chapterId]/index.tsx`)
- Duolingo-style vertical stepping stone path rendering nodes for Stages 1 through 5.
- Nodes show: `locked` (grayed out with lock icon), `current` (active blue pulsing ring), and `completed` (teal checkmark).
- Stage gates enforce linear progression: Stage 1 must be completed before Stage 2; each Concept stepping stone (Video -> Notes -> Higher-Order Chat -> Practice) and Cumulative Quiz must be completed in order.

### 3. Stage 1 Prerequisite Micro-Page Modal
- Interactive pills showing prerequisite skills/equations.
- Tapping a pill opens a focused bottom sheet/card with a crisp 2-minute explanation + worked example, ending with `[✓ Got it — Mark Ready]`.

### 4. Stage 5 Evidence & Reference 100% Drill Runner
- Interactive flash-drill session pulling chapter high-yield cards.
- Tracks misses in a session queue; repeats missed cards until the user achieves 100% correctness in that session.
- Automatically inserts/updates `student_card_fsrs` records for all drilled items upon completion.

## Verification Checklist
- [ ] Chapter progresses strictly through the 5 stages (Stage 1 -> Stage 2 -> Stage 3 -> Stage 4 -> Stage 5).
- [ ] Stage 1 prerequisite pills open Prerequisite Micro-Pages before marking checked.
- [ ] Stage 2 concepts enforce the 4 stepping stones: Video -> Visual Notes -> Higher-Order Chat -> Practice.
- [ ] Zero-AI Higher-Order Thinking Evaluator correctly grades >= 65% (PASS + Polish), 40%–64% (Partial Lock-In + Nudge), and < 40% (Guided Hint) with 80% fuzzy tolerance.
- [ ] Stage 3 procedures follow: Video -> Recipe & Examples -> Higher-Order Chat -> Practice.
- [ ] Stage 4 analogies render visual cross-chapter connections with zero quizzes.
- [ ] Stage 5 Evidence & Reference enforces the 100% loop and enrolls cards into `student_card_fsrs`.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `14_student_curriculum_roadmap_and_lesson_viewer.md` as `COMPLETE`.
