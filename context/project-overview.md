# SOLVMATE — PROJECT OVERVIEW & SCOPE LOCK

## 1. Core Objective (North Star — Highest Priority)
**Learning that lasts. Understanding that transfers.**
Solvmate helps NEET/JEE coaching students study more effectively, achieve durable long-term retention, and stay on track with their syllabus through a structured, teacher-guided learning experience.

A student is NEVER considered to have mastered a concept merely because they read notes, watched a video, completed a lesson, or answered a familiar question once. Mastery must be demonstrated through evidence that the student can **recall, explain, apply, analyze, and independently transfer** the concept across time.

## 2. Core Pedagogical Systems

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

### C. Concept Isolation, Cumulative Integration & Cost-Effective Exam Diagnosis
- **Stage A — Concept Isolation (Lesson Practice):** Each lesson teaches ONE specific concept (`Concept N`). Its practice questions test ONLY `Concept N`.
- **Stage B — Cumulative Integration Quizzes:** After `Lesson N` (`N >= 2`), the Integration Quiz strictly integrates the `N` concepts taught so far (`Concept 1` through `Concept N`), testing how they work together without introducing untaught concepts.
- **Stage C — Two-Method Multi-Concept Error Diagnosis (Cost-Controlled V1):**
  1. **Structured MCQ Diagnostics (Deterministic First):** Teachers can map incorrect MCQ options (distractors) to specific misconceptions/concepts, or attach a short targeted diagnostic follow-up question when a student picks an ambiguous wrong option. AI is NEVER called automatically on every wrong MCQ.
  2. **AI Reasoning & Written-Working Diagnosis ("Help me understand my mistake"):** For long-answer questions or when a student clicks **"Help me understand my mistake"** after missing a complex multi-concept question, the student types their step-by-step reasoning/calculation. A protected Supabase Edge Function (`evaluate-answer`) compares their reasoning against the question, expected solution, and teacher-defined **Concept Rubric Criteria** to identify:
     - The **earliest incorrect reasoning step**
     - The **likely misconception & supporting evidence**
     - Concept-level rubric breakdown (or `"insufficient_evidence"`—never guessing certainty when working is too brief, prompting one short targeted clarification instead)
     - Direct deep-link buttons (`Open Lesson`, `Open Notes`, `Start Focused Practice`) to the weak concept.

### D. Strict Separation: Topics (Individual Mind Map) vs. Curriculum (Shared Path) vs. Decks (Practice Packs)
- **Topics Tab (Individualized Student Mind Map):** An expandable, hierarchical tree/node list (`Root -> Topic -> Nested Subtopics` with flexible depth) customized per student by their teacher. Displays evidence-based Mastery Badges (`Needs Reinforcement`, `Provisional Mastery`, `Retained Mastery`). Editing a student's Mind Map NEVER modifies the shared Curriculum.
- **Curriculum Tab (Shared Learning Path & Curriculum Question Hub):** Standardized 3-level hierarchy (`Subject -> Chapter -> Subtopic/Concept Lesson`) containing shared notes, videos, diagrams, and teacher-controlled per-student unlocks (`locked`, `current`, `completed`). **All Lesson Practice questions and Chapter Cumulative Integration Quizzes are authored and managed directly here** inside `Subject -> Chapter`.
- **Decks Tab ("Practice Packs & Question Bank"):** Dedicated hub for teachers to curate, assemble, and assign custom homework, revision, and targeted practice packs (`deck_type = 'assigned_deck'`) to students from the question bank.

### E. Auto-Routing Concept Checkbox Rule (Zero Teacher Confusion)
Teachers are never asked to manually choose between `concept_practice` vs `integration_quiz`, or calculate `up_to_concept_order`:
- **1 Concept Selected:** When a teacher selects exactly 1 Concept checkbox within a Chapter, the question auto-routes to that Concept Lesson's Stage A Practice (`deck_type = 'concept_practice'`, `concept_id`).
- **2 or More Concepts Selected:** When a teacher selects 2 or more Concepts within a Chapter, the system automatically computes $N = \max(\text{sequence\_order})$ among the selected concepts and auto-routes the question into that Chapter's Post-Lesson $N$ Cumulative Integration Quiz (`deck_type = 'integration_quiz'`, `up_to_concept_order = N`).

### F. Question Creation Studio & Bulk Import
Every question creation workflow (in both Curriculum and Decks) exposes a unified modal with two tabs:
1. **Visual Step-by-Step Question Studio (Primary):** Interactive form for prompt, options, cognitive level (L1–L5), distractor misconception notes, hints, explanation, concept checkboxes, and rubric criteria.
2. **Bulk Paste V1/V2 Pipe Format (Secondary):** Rapid bulk question entry supporting character-aware escaping (`\|`, `\;`, `\n`) with instant row-by-row validation preview:
   - **V1 Legacy Format (6 fields):**
     `TYPE|Question|Answer|Options(;separated)|Explanation|Hints(;separated)`
     *(Defaults applied automatically: `ThinkingLevel = 1`, `ConceptTags = []`, `RubricCriteria = []`)*
   - **V2 Extended Format (9 fields):**
     `TYPE|Question|Answer|Options(;separated)|Explanation|Hints(;separated)|ThinkingLevel|ConceptTags(;separated)|RubricCriteria(;separated)`

## 3. Version 1 Scope Lock
- **In Scope:** Auth & RLS, Teacher Student Management, Individual Expandable Tree Mind Map, Shared 3-Level Curriculum + Unlocks, V1/V2 Pipe Importer with Preview, Deterministic MCQ & Fuzzy One-Word Evaluator, Protected Gemini Flash Edge Function for Long Answers & "Help me understand my mistake" Step-by-Step Reasoning Diagnosis, FSRS Spaced Repetition, Review Deck (3-consecutive-correct exit rule), Teacher Analytics, and `.txt` Parent Progress Report.
- **Explicitly Forbidden in V1:** Autonomous AI teacher assistants, bulk AI content generation, voice/audio transcription/TTS, payments/paywalls, leaderboards/XP shops, parent login portals, Liveblocks/multiplayer, full offline SQLite sync queues, push notifications, full Malayalam translation catalogs, PDF report engines, and Trigger.dev background queues.
