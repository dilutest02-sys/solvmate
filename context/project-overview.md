# SOLVMATE — PROJECT OVERVIEW & SCOPE LOCK

## Current Production V1 scope

The flagship course is **How to Learn Effectively (Practiced on High-Yield +1 & +2 Concepts)**. The initial product has one Owner, one Student experience and signed-in, independently revocable Parent Accounts linked to one child each. Every Owner-published Lesson belongs to the required Course Path. Voice and career features are standard capabilities. First completion can award XP once and a new replay earns zero XP. Completion and mastery measure different outcomes.

Follow [ADR 0001](../docs/adr/0001-single-student-experience-and-required-course-path.md) for the required Course Path and single Student experience, the [accepted authorization design](account-authorization-design.md) for account roles and access, and the [Course Path and Lesson Player design](course-path-and-study-session-design.md) for publication and playback. The Regular/VIP split, co-teacher capability, bearer-link Parent access and optional Side Quests are superseded by ADR 0001.

The Owner authors each Learning Skill and its entry-level practice session. Students progress through Learning Skills and subject topic practice along their Course Path, without a separate 2+5 reinforcement schedule. The [production architecture plan](v1-production-architecture-plan.md) provides approved sequencing and dependencies. Clerk, Prisma/PostgreSQL, Expo API Routes, Blob, Trigger.dev, voice and AI, rewards and prizes, and published career PDFs are in scope. Use the [Progress Tracker](progress-tracker.md) to find the current implementation state and the active feature spec for the unit's boundaries.

## 1. Core Objective (North Star — Highest Priority)
**Learning that lasts. Understanding that transfers.**
Solvmate helps NEET/JEE coaching students study more effectively, achieve durable long-term retention, and stay on track with their syllabus through a structured, teacher-guided learning experience.

A student is NEVER considered to have mastered a concept merely because they read notes, watched a video, completed a lesson, or answered a familiar question once. Mastery must be demonstrated through evidence that the student can **recall, explain, apply, analyze, and independently transfer** the concept across time.

## 2. Pedagogical and prototype reference

Use the general learning principles below where they agree with Production V1. The older tab layouts, chapter flow, content grading rules and provider restrictions document the prototype. Follow the current designs and active spec for Production V1 implementation.

### A. The 6-Step Solvmate Learning Cycle
1. **Learn:** Study teacher-approved notes, videos, diagrams, and concept explanations.
2. **Recall:** Retrieve information without looking at the material (Recognition -> Recall phases).
3. **Test Deeply:** Answer progressively harder questions across 5 Thinking Levels and explain reasoning.
4. **Apply & Transfer:** Solve unfamiliar problems, analyze scenarios, and connect multiple concepts.
5. **Verify Mastery:** Evaluate correctness, reasoning, independence (hint usage), and consistency via the Concept Mastery Engine.
6. **Retain Over Time:** Schedule FSRS spaced-repetition reviews, revisit weaknesses in the Review Deck, and verify delayed recall.

### B. The 5 Cognitive Thinking Levels (Shared Documented Framework)
The number of concept tags does NOT automatically determine the Thinking Level. Every question uses this shared 1–5 definition:
- **Level 1 — Recall:** Retrieve facts, formulas, or definitions directly from memory without seeing the answer.
- **Level 2 — Understanding:** Explain a concept in own words, interpret diagrams, and identify common misconceptions.
- **Level 3 — Application:** Use the concept or formula to solve a standard numerical or situational problem.
- **Level 4 — Higher-Order Thinking:** Analyze experimental data, compare mechanisms, evaluate competing explanations, and solve unfamiliar problems.
- **Level 5 — Independent Transfer:** Combine multiple concepts and apply them independently in a novel, multi-step scenario without hints.

### C. The 5-Stage Sequential Chapter Path (Flow A — Per-Chapter Unlock Progression)
Every unlocked Chapter in the Shared Curriculum progresses linearly through 5 discrete pedagogical stages (Duolingo-style stepping stones):
1. **Stage 1: Prerequisites & Chapter Scoping ("Before Class" Warm-Up):**
   - **Node 1.1 — Interactive Prerequisites Check:** Displays teacher-uploaded prerequisite pills/buttons (e.g., `sin 0° = 0 & sin 30° = 1/2`, `Vector Resolution`). Students tick `[✓]` what they know, or tap any prerequisite button to open a **Prerequisite Micro-Page** that explains that exact basic concept with a concrete example before ticking it off.
   - **Node 1.2 — Full Chapter Scoping:** Brief 7–10m overview YouTube video + visual big-picture map of the whole chapter. Completing Stage 1 unlocks Stage 2.
2. **Stage 2: Concepts (`C`) + Cumulative Integration Quizzes (`1..N`):**
   - Each Concept (`Concept 1`, `Concept 2`, ..., `Concept N`) contains 4 stepping-stone nodes:
     1. `Watch Video` (short 7–10m YouTube URL)
     2. `Visual Notes & Examples` (visual cards, diagrams, worked examples)
     3. `Higher-Order Thinking Chat` (text or keyboard voice dictation graded locally by our Zero-AI 65% Core-Idea Anchor Matcher)
     4. `Single-Concept Practice Quiz` (Stage A Concept Isolation)
   - **Cumulative Integration Gate:** After `Concept 2`, the student must complete `Cumulative Integration Quiz (Concepts 1 + 2)` before advancing to `Concept 3`. After `Concept 3`, complete `Cumulative Integration Quiz (Concepts 1 + 2 + 3)`, continuing through `1..N`. Completing Stage 2 unlocks Stage 3.
3. **Stage 3: Procedures (`P`) — Step-by-Step Problem-Solving Recipes:**
   - Contains 2–10 chapter procedures (algorithmic and problem-solving recipes). Each Procedure follows 4 stepping-stone nodes:
     1. `Short Video`
     2. `Visual Step-by-Step Recipe & Worked Examples`
     3. `Higher-Order Thinking Chat` (graded locally by Zero-AI 65% Core-Idea Anchor Matcher)
     4. `Procedure Practice Quiz`. Completing Stage 3 unlocks Stage 4.
4. **Stage 4: Analogies (`A`) — Cross-Chapter & Pathway Connections (Zero Quizzes):**
   - Visual connection notes & diagrams linking pathways in this chapter to previously studied chapters (e.g., breathing pathways <-> heart circulation pathways, kinematics <-> rotational dynamics).
   - **Zero quizzes or testing in Stage 4**—pure cognitive integration and visual schema building. Completing Stage 4 unlocks Stage 5.
5. **Stage 5: Evidence & Reference (`E & R`) — 100% Drill + Direct Anki/FSRS Enrollment:**
   - High-yield facts, exact values, biological metrics, and constants students easily forget (e.g., liters pumped by heart per day, standard electromotive potentials, normal BP).
   - **100% Completion Loop:** Missed cards repeat in the session until the student answers **100% of them right**.
   - **Automatic FSRS Enrollment:** Every Evidence & Reference item is automatically enrolled into `student_card_fsrs` upon completion so it schedules spaced-repetition reviews like Anki.

### D. Zero-AI Higher-Order Thinking Evaluator ($0 Cost for Concepts & Procedures)
- Evaluates typed or keyboard voice-dictated student explanations locally in pure TypeScript with zero network latency and $0 Gemini API cost:
  - **80% Word-Level Fuzzy Tolerance:** Bounded Levenshtein distance forgiving 1–2 letter spelling or keyboard speech-to-text dictation slips on technical/scientific terminology.
  - **3-Zone Core-Idea Anchor Grader (`65%` Threshold):**
    - `>= 65%` Core Idea Anchors matched -> **PASS + Polish** (marks node passed, praises matched anchors, and shows a pro-tip polish note for any minor missing anchor).
    - `40% to 64%` Core Idea Anchors matched -> **Partial Lock-In + 1 Nudge** (locks in matched anchors so the student never has to re-type them, and delivers 1 targeted nudge prompt focusing on the missing anchor).
    - `< 40%` Core Idea Anchors matched -> **Guided Hint** (reveals a helpful guiding clue and prompts student retry).

### E. Multi-Concept Exam Error Diagnosis (Stage C — Gemini Flash Reserved)
- Structured MCQ Diagnostics (Deterministic First): Distractor misconception notes and follow-ups.
- Gemini Flash Edge Function (`evaluate-answer`): Reserved strictly for Stage C Multi-Concept Exams and opt-in "Help me understand my mistake" written working diagnosis / clarification requests.

### F. Strict Separation: Topics (Individual Mind Map) vs. Curriculum (Shared Path) vs. Decks (Practice Packs)
- **Topics Tab (Individualized Student Mind Map):** An expandable, hierarchical tree/node list (`Root -> Topic -> Nested Subtopics` with flexible depth) customized per student by their teacher. Displays evidence-based Mastery Badges (`Needs Reinforcement`, `Provisional Mastery`, `Retained Mastery`). Editing a student's Mind Map NEVER modifies the shared Curriculum.
- **Curriculum Tab (Shared Learning Path & Curriculum Question Hub):** Standardized 3-level hierarchy (`Subject -> Chapter -> Subtopic/Concept Lesson`) structured by the **5-Stage Sequential Chapter Path (Flow A)** with teacher-controlled per-student unlocks (`student_curriculum_unlocks`). All Lesson Practice, Cumulative Integration Quizzes, and Procedures are authored and managed directly here.
- **Decks Tab ("Practice Packs & Question Bank"):** Dedicated hub for teachers to curate, assemble, and assign custom homework, revision, and targeted practice packs (`deck_type = 'assigned_deck'`) to students from the question bank.

### G. Auto-Routing Concept Checkbox Rule (Zero Teacher Confusion)
Teachers are never asked to manually choose between `concept_practice` vs `integration_quiz`, or calculate `up_to_concept_order`:
- **1 Concept Selected:** When a teacher selects exactly 1 Concept checkbox within a Chapter, the question auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`, `concept_id`).
- **2 or More Concepts Selected:** When a teacher selects 2 or more Concepts within a Chapter, the system automatically computes $N = \max(\text{sequence\_order})$ among the selected concepts and auto-routes the question into that Chapter's Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`, `up_to_concept_order = N`).

### H. Question Creation Studio & Bulk Import
Every question creation workflow (in both Curriculum and Decks) exposes a unified modal with two tabs:
1. **Visual Step-by-Step Question Studio (Primary):** Interactive form for prompt, options, cognitive level (L1–L5), distractor misconception notes, hints, explanation, concept checkboxes, and rubric criteria.
2. **Bulk Paste V1/V2 Pipe Format (Secondary):** Rapid bulk question entry supporting character-aware escaping (`\|`, `\;`, `\n`) with instant row-by-row validation preview:
   - **V1 Legacy Format (6 fields):**
     `TYPE|Question|Answer|Options(;separated)|Explanation|Hints(;separated)`
     *(Defaults applied automatically: `ThinkingLevel = 1`, `ConceptTags = []`, `RubricCriteria = []`)*
   - **V2 Extended Format (9 fields):**
     `TYPE|Question|Answer|Options(;separated)|Explanation|Hints(;separated)|ThinkingLevel|ConceptTags(;separated)|RubricCriteria(;separated)`

## 3. Historical prototype scope (superseded by Production V1 above)
- **In Scope:** Auth & RLS, Teacher Student Management, Individual Expandable Tree Mind Map, Shared 3-Level Curriculum + 5-Stage Sequential Chapter Path (Flow A) with Unlocks, Zero-AI Higher-Order Thinking Evaluator (80% fuzzy, 65% anchor grader), V1/V2 Pipe Importer with Preview, Deterministic MCQ & Fuzzy One-Word Evaluator, Protected Gemini Flash Edge Function for Long Answers & "Help me understand my mistake" Multi-Concept Exam Diagnosis, FSRS Spaced Repetition (with 100% E&R drill loop), Review Deck (3-consecutive-correct exit rule), Teacher Analytics, and `.txt` Parent Progress Report.
- **Explicitly Forbidden in V1:** Autonomous AI teacher assistants, bulk AI content generation, voice/audio transcription/TTS services (relies on native device keyboard dictation), payments/paywalls, leaderboards/XP shops, parent login portals, Liveblocks/multiplayer, full offline SQLite sync queues, push notifications, full Malayalam translation catalogs, PDF report engines, and Trigger.dev background queues.
