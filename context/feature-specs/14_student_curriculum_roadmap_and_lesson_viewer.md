# Feature Spec 14: Student Curriculum Roadmap, Content Block Reader & Active Recall

## Goal
Build the Student's **Curriculum Tab** (`app/(student)/curriculum/index.tsx` and `chapter/[chapterId]/concept/[conceptId].tsx`) featuring the gamified shared learning path (`locked`, `current`, `completed` states based on `student_curriculum_unlocks` and mastery), the structured Content Block reader (Markdown notes, images, videos), and the active recall warm-up prompt.

## Scope & System Boundaries
- **In Scope:**
  - `app/(student)/curriculum/index.tsx` (Subject -> Chapter -> Concept roadmap view).
  - `app/(student)/curriculum/chapter/[chapterId]/concept/[conceptId].tsx` (Concept lesson reader and active recall trigger).
- **Out of Scope (Do NOT Touch):**
  - Cumulative integration quizzes and exam evaluation flows (those belong in Specs `16` and `17`).

## Technical Implementation

### 1. Curriculum Roadmap Screen (`app/(student)/curriculum/index.tsx`)
- Displays unlocked subjects and chapters.
- For each concept in a chapter, render roadmap node states:
  - `locked` (Grayed out, lock icon, unclickable until teacher unlocks).
  - `current` (Active blue border, ready to study).
  - `completed` (Teal checkmark badge, accessible for review).

### 2. Concept Lesson Reader (`app/(student)/curriculum/chapter/[chapterId]/concept/[conceptId].tsx`)
- Renders curriculum content blocks sequentially (Markdown notes via `react-native-markdown-display`, embedded video players, and zoomable images/diagrams from Supabase Storage).
- **Active Recall Prompt:** At the end of the content blocks, show an unskippable active recall card: *"Close your eyes or look away and recall the core principle of this concept in your own words before proceeding to practice."*
- Completing the lesson updates `student_concept_mastery` status to `'learning_in_progress'` (via the state machine in Spec `07`) and unlocks the single-concept practice session.

## Verification Checklist
- [ ] Locked chapters/concepts are inaccessible to students until unlocked by the teacher.
- [ ] Content blocks render notes, videos, and images correctly.
- [ ] Completing lesson reading updates mastery status to `'learning_in_progress'` and unlocks practice.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `14_student_curriculum_roadmap_and_lesson_viewer.md` as `COMPLETE`.
