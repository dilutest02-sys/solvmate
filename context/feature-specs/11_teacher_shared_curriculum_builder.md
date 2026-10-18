# Feature Spec 11: Teacher Shared Curriculum Builder, 5-Stage Chapter Path (Flow A) & Student Unlocks

## Goal
Build the Teacher's **Shared Curriculum Builder** (`app/(teacher)/curriculum/index.tsx`) and data layer (`lib/api/curriculum.ts`) enabling teachers to construct the standardized 3-level academic hierarchy (`Subject -> Chapter -> Concept/Subtopic`), author and manage the **5-Stage Sequential Chapter Path (Flow A)** for every chapter, configure content blocks and Zero-AI Higher-Order Thinking Core-Idea Anchors, author/manage Curriculum Lesson Practice and Cumulative Integration Quizzes with the **Auto-Routing Concept Checkbox Rule**, and control per-student curriculum unlocking (`student_curriculum_unlocks`).

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/curriculum.ts`: CRUD for subjects, chapters, concepts, content blocks, prerequisite items, procedures, analogies, evidence & reference items, curriculum-linked questions/quizzes, and student unlocks.
  - `app/(teacher)/curriculum/index.tsx`: Shared Curriculum tree management with 5-Stage Sequential Chapter progression:
    1. **Stage 1: Prerequisites & Chapter Scoping:** Prerequisite pills (title, formula/statement, and Prerequisite Micro-Page explanation + example) + 7–10m overview video URL and big-picture chapter map.
    2. **Stage 2: Concepts (`C`) + Cumulative Integration Quizzes (`1..N`):**
       - 4 stepping stones per concept: (1) YouTube Video URL, (2) Visual Notes & Examples, (3) Higher-Order Thinking Chat (prompt, core-idea anchors for Zero-AI 65% matcher, nudge clue, guided hint), (4) Single-Concept Practice Quiz.
       - Post-concept Cumulative Integration Quizzes (`1..N`).
    3. **Stage 3: Procedures (`P`) — Problem-Solving Recipes:** 2–10 procedures each with: (1) Video URL, (2) Step-by-Step Recipe & Worked Examples, (3) Higher-Order Thinking Chat prompt & anchors, (4) Practice Quiz.
    4. **Stage 4: Analogies (`A`) — Cross-Chapter & Pathway Connections:** Pathway connection notes and diagrams (Zero quizzes or testing).
    5. **Stage 5: Evidence & Reference (`E & R`):** High-yield facts, exact values, and constants configured for the 100% completion drill loop and automatic FSRS enrollment.
  - **Auto-Routing Concept Checkbox Rule:**
    - 1 Concept Checkbox selected: Auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`, `concept_id`).
    - 2+ Concept Checkboxes selected in a Chapter: System calculates $N = \max(\text{sequence\_order})$ among selected concepts and auto-routes to that Chapter's Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`, `up_to_concept_order = N`).
  - **Question Authoring Modal:** Visual Step-by-Step Question Studio (primary tab) + Bulk Paste V1/V2 Pipe Format (secondary tab).
  - `app/(teacher)/students/[studentId]/unlocks.tsx`: Per-student unlock manager screen.
- **Out of Scope (Do NOT Touch):**
  - Do NOT modify individual student Mind Maps when editing shared curriculum items.
  - Custom student homework/revision packs belong in the Decks tab (`deck_type = 'assigned_deck'`), not Curriculum.

## Technical Implementation

### 1. Curriculum Data Service (`lib/api/curriculum.ts`)
- `fetchSharedCurriculum()`: Loads all subjects, chapters nested with concepts, 5-stage chapter data, content blocks, and curriculum question counts.
- `createSubject`, `createChapter`, `createConcept` (automatically calculating `sequence_order` within the chapter to power cumulative integration quizzes).
- `upsertPrerequisiteItem({ chapterId, title, statement, microPageContent, exampleText })`: Manages Stage 1 prerequisite pills and micro-page explanations.
- `upsertContentBlock({ conceptId, blockType, title, contentText, mediaUri, sortOrder })`: Uploads local media/diagrams to Supabase Storage bucket (`curriculum-media`) before saving the record.
- `upsertHigherOrderPrompt({ targetId, prompt, coreIdeaAnchors, nudgeClue, guidedHint })`: Stores prompt and core-idea anchors for Zero-AI Higher-Order Thinking evaluation on Concepts (Stage 2) and Procedures (Stage 3).
- `upsertProcedure({ chapterId, title, videoUrl, recipeMarkdown, sortOrder })`: Manages Stage 3 problem-solving recipes.
- `upsertAnalogy({ chapterId, title, connectedChapterTitle, contentMarkdown, diagramUrl })`: Manages Stage 4 cross-chapter pathway analogies.
- `upsertEvidenceReferenceItem({ chapterId, prompt, exactValue, unit, contextText })`: Manages Stage 5 high-yield drill items.
- `saveCurriculumQuestion({ chapterId, selectedConceptIds, questionData })`: Implements Auto-Routing Concept Checkbox Rule (routes to `concept_practice` for 1 concept; routes to `integration_quiz` with $N = \max(\text{sequence\_order})$ for 2+ concepts).
- `setStudentCurriculumUnlock({ studentId, subjectId, chapterId, conceptId, unlocked })`: Grants or revokes student access in `student_curriculum_unlocks`.

### 2. Teacher Curriculum Screen (`app/(teacher)/curriculum/index.tsx`)
- Accordion/collapsible tree layout: Subjects -> Chapters -> 5 Sequential Stages.
- Stage-specific authoring drawers/modals:
  - **Stage 1 Drawer:** Manage prerequisite checklist pills + micro-page explainers; set 7-10m overview video URL & chapter scoping map.
  - **Stage 2 Drawer:** Concepts list with sequence order (`1..N`). Per concept: manage video URL, visual notes/cards, Higher-Order Thinking Chat anchors (minimum 3 key scientific ideas for the 65% matcher), and single-concept practice questions.
  - **Stage 3 Drawer:** Procedures list with recipe steps, video URL, Higher-Order Thinking anchors, and practice quiz questions.
  - **Stage 4 Drawer:** Analogy cards and cross-chapter pathway diagrams (no quiz authoring).
  - **Stage 5 Drawer:** Evidence & Reference flash-drill pairs.
- Chapter-Level Action: **"Add Question / Cumulative Quiz"**:
  - Opens Unified Question Modal with concept multi-select checkboxes.
  - Tab 1: **Visual Step-by-Step Question Studio** (Prompt, Cognitive Level L1–L5, Options with Distractor Notes, Hints, Explanation, Concept Checkboxes).
  - Tab 2: **Bulk Paste (V1/V2 Pipe Format)** with real-time validation preview.
  - Automatically routes question based on selected concepts without teacher manual deck configuration.

### 3. Student Unlocks Screen (`app/(teacher)/students/[studentId]/unlocks.tsx`)
- Displays the full shared curriculum tree with toggle switches next to each chapter/stage/concept to manage individual student unlocks.

## Verification Checklist
- [ ] Teachers can create and reorder subjects, chapters, and sequenced concepts.
- [ ] Teachers can author Stage 1 prerequisites (with micro-page explanations) and chapter overview video/scoping map.
- [ ] Teachers can author Stage 2 concepts across all 4 stepping stones including Higher-Order Thinking Core-Idea Anchors.
- [ ] Teachers can author Stage 3 procedures, Stage 4 analogies (zero quizzes), and Stage 5 evidence & reference items.
- [ ] Content blocks (notes, diagrams) save correctly and upload media to Supabase Storage.
- [ ] Selecting 1 concept checkbox auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`).
- [ ] Selecting 2+ concept checkboxes in a chapter computes $N = \max(\text{sequence\_order})$ and auto-routes to Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`).
- [ ] Question Modal provides Visual Studio (Tab 1) and Bulk Pipe Paste (Tab 2).
- [ ] Student unlock toggles update `student_curriculum_unlocks` in real-time.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `11_teacher_shared_curriculum_builder.md` as `COMPLETE`.
