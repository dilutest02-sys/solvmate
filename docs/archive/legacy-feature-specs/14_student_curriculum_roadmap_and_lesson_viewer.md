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
       - Each Concept unit runs inside a distraction-free **Full-Screen 4-Phase Wizard** with a top segmented progress header (`[✕] ━━━ ━━━ ─── ─── Phase X of 4`) enforcing the **Strict "One Cognitive Action Per Screen" Rule** (NEVER stack video, notes, chat, and questions on a single scrollable page):
         1. **Phase 1 (`🎥 Watch`):** Dedicated screen showing ONLY the 7–10m YouTube video player/card, a 1-line learning objective, and a sticky bottom button: `"Continue to Interactive Notes →"`.
         2. **Phase 2 (`⚡ Interactive Visual Slides`):** Horizontal deck of Brilliant.org-style micro-slides (`Slide 1 of K`, `Slide 2 of K`...) where only ONE visual slide is visible on screen at a time, featuring automated interactive mechanics:
            - *Mechanic A (Blackboard Step-by-Step Reveal):* Step-by-step derivation/worked examples reveal Step 1 first; subsequent steps unlock via `"👆 Tap to reveal Step N"` buttons.
            - *Mechanic B (Tap-to-Uncover Formula/Key Term Pill):* Key formulas, definitions, and constants are masked with interactive tap-to-uncover highlight pills.
            - *Mechanic C (1-Tap Micro-Check Footer):* Slide footer has a 2-option micro-check or `"Got it! Unlock Next Slide →"` confirmation before unlocking the next slide.
            - *Zero Teacher Overhead:* Micro-slide mechanics are derived automatically from existing markdown and structured notes JSON.
         3. **Phase 3 (`🧠 Think & Explain`):** Dedicated screen showing ONLY the Teacher Bot Higher-Order Thinking Chat + live Core-Idea Anchor meter (`65%` threshold, Partial Lock-In, voice dictation support).
         4. **Phase 4 (`🎯 1-Question-at-a-Time Quiz`):** Dedicated screen displaying ONLY one question at a time (`Question 1 of M`) with a Duolingo-style slide-up feedback sheet at the bottom (Green for Correct / Red for Incorrect + Explanation + `"Continue →"`).
       - **Cumulative Integration Gate:** After `Concept 2`, must complete `Cumulative Integration Quiz (Concepts 1 + 2)` before unlocking `Concept 3`. After `Concept 3`, complete `Cumulative Integration Quiz (Concepts 1 + 2 + 3)`, continuing through `1..N`. Completing Stage 2 unlocks Stage 3.
    3. **Stage 3: Procedures (`P`) — Step-by-Step Problem-Solving Recipes:**
       - 2–10 chapter procedures each delivered via the same **Full-Screen 4-Phase Wizard**: (1) `Short Video` -> (2) `Interactive Recipe Slides (Blackboard Reveal)` -> (3) `Higher-Order Thinking Chat` (Zero-AI 65% Core-Idea Matcher) -> (4) `1-Question-at-a-Time Procedure Quiz`. Completing Stage 3 unlocks Stage 4.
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

### 1. Zero-AI Higher-Order Thinking Evaluator (`lib/evaluation/higher-order-matcher.ts`)
- Pure TypeScript engine operating client-side with zero network latency.
- **80% Word-Level Fuzzy Tolerance:** Damerau-Levenshtein distance and morphological keyword matching forgiving minor spelling or speech-to-text dictation errors.
- **3-Zone Core-Idea Anchor Grader (`65%` Threshold):**
  - `>= 65%` Core Idea Anchors matched: Returns `{ zone: 'pass_and_polish', passed: true, matchedAnchorIds, missingAnchors, polishTip }`.
  - `40% to 64%` Core Idea Anchors matched: Returns `{ zone: 'partial_lock_in', passed: false, matchedAnchorIds, missingAnchors, nudgePrompt }` (locks in matched ideas across turns so the student doesn't re-type them, asks 1 targeted nudge for the missing anchor).
  - `< 40%` Core Idea Anchors matched: Returns `{ zone: 'guided_hint', passed: false, matchedAnchorIds, missingAnchors, nudgePrompt }`.

### 2. Full-Screen 4-Phase Lesson Wizard (`app/(student)/curriculum/lesson-unit.tsx`)
- Replaces scrollable single-page lesson layouts with a distraction-free 4-phase modal wizard (`[✕] ━━━ ━━━ ─── ─── Phase X of 4`).
- **Phase 1 (Watch):** YouTube player card + 1-sentence learning objective + sticky bottom continue CTA (`"Continue to Interactive Notes →"`).
- **Phase 2 (Interactive Visual Slides):** Horizontal micro-slide deck with Brilliant.org mechanics:
  - *Mechanic A (Blackboard Step-by-Step Reveal):* For multi-step derivations/examples, step 1 is visible initially; subsequent steps reveal on tapping `"👆 Tap to reveal Step N"`.
  - *Mechanic B (Tap-to-Uncover Formula/Key Term Pill):* Formulas/definitions covered with a highlight pill that the student taps to reveal.
  - *Mechanic C (1-Tap Micro-Check Footer):* Slide footer contains a 2-option micro-check or `"Got it! Unlock Next Slide →"` confirmation.
  - *Zero Teacher Overhead:* Derived automatically from markdown and structured notes JSON.
- **Phase 3 (Think & Explain):** Distraction-free Teacher Bot chat + dynamic Core Idea Anchor meter + keyboard voice dictation assistance.
- **Phase 4 (1-Question-at-a-Time Quiz):** Individual question presentation (`Question 1 of M`) with Duolingo-style bottom slide-up sheets (Green correct / Red incorrect + explanation + continue button).

### 3. Student Chapter Stepping-Stone Screen (`app/(student)/curriculum/index.tsx`)
- Duolingo-style vertical stepping stone path rendering nodes for Stages 1 through 5.
- Nodes show: `locked` (grayed out with lock icon), `current` (active blue pulsing ring), and `completed` (teal checkmark).
- Stage gates enforce linear progression: Stage 1 must be completed before Stage 2; each Concept stepping stone and Cumulative Quiz must be completed in order.

### 4. Stage 1 Prerequisite Micro-Page Modal (`app/(student)/curriculum/prereq-scoping.tsx`)
- Interactive pills showing prerequisite skills/equations.
- Tapping a pill opens a focused bottom sheet/card with a crisp 2-minute explanation + worked example, ending with `[✓ Got it — Mark Ready]`.

### 5. Stage 5 Evidence & Reference 100% Drill Runner (`app/(student)/curriculum/evidence-drill.tsx`)
- Interactive flash-drill session pulling chapter high-yield cards.
- Tracks misses in a session queue; repeats missed cards until the user achieves 100% correctness in that session.
- Automatically inserts/updates `student_card_fsrs` records for all drilled items upon completion.

## Verification Checklist
- [ ] Strictly adheres to "One Cognitive Action Per Screen" (never stack video, notes, chat, and quiz on one scrollable page).
- [ ] Every Concept (Stage 2) and Procedure (Stage 3) runs inside the Full-Screen 4-Phase Wizard with segmented progress indicator.
- [ ] Phase 1 shows ONLY video + 1-line objective + sticky continue button.
- [ ] Phase 2 renders Brilliant.org auto-interactive micro-slides (Blackboard Step Reveal, Tap-to-Uncover Formula Pill, Micro-Check footer) with zero teacher overhead.
- [ ] Phase 3 isolates the Higher-Order Thinking Chat + Zero-AI Anchor Matcher (65% pass, partial lock-in, guided hint).
- [ ] Phase 4 presents 1 question at a time with Duolingo slide-up feedback sheets.
- [ ] Stage 1 prerequisite pills open Prerequisite Micro-Pages before marking checked.
- [ ] Stage 4 analogies render visual cross-chapter connections with zero quizzes.
- [ ] Stage 5 Evidence & Reference enforces the 100% loop and enrolls cards into `student_card_fsrs`.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to reflect the Pattern 2 + Pattern 3 Hybrid UX architectural decision.
