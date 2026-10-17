# Feature Spec 09: Teacher Student Management & Student Detail Overview

## Goal
Build the Teacher's **Students Tab** (`app/(teacher)/students/index.tsx`) and **Student Detail Hub** (`app/(teacher)/students/[studentId]/index.tsx`) along with their data service (`lib/api/teacher-students.ts`) so teachers can view their linked students, link a registered student by email/code, inspect a student's overall study streak and concept mastery summary, and navigate to that student's Mind Map, Curriculum Unlocks, Assigned Decks, or Analytics[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/teacher-students.ts`
  - `app/(teacher)/students/index.tsx` (Teacher Student Roster + Link Student modal)
  - `app/(teacher)/students/[studentId]/index.tsx` (Student Detail Hub with action cards leading to Mind Map, Curriculum Unlocks, Deck Assignments, and Analytics/Report).
- **Out of Scope (Do NOT Touch):**
  - Do NOT build the full Mind Map editor or Analytics screens inside this spec (those are Specs `10` and `19`—link to their routes cleanly)[cite: 2].

## Technical Implementation

### 1. Data Service (`lib/api/teacher-students.ts`)
- `fetchAuthorizedStudents(teacherId)`: Queries `teacher_students` joined with `profiles` and aggregates counts of `student_concept_mastery` by status (`retained_mastery`, `provisional_mastery`, `needs_reinforcement`) and active `student_review_queue` items.
- `linkStudentToTeacher(teacherId, studentEmail)`: Looks up a student profile via a secure RPC or matched student lookup, inserts into `teacher_students`, and handles duplicate/not-found errors gracefully.
- `fetchStudentDetailSummary(studentId)`: Returns student profile, streak count, last study date, assigned deck count, unlocked concept count, and mastery breakdown.

### 2. Teacher Student Roster (`app/(teacher)/students/index.tsx`)
- Uses `SafeAreaView` (`edges={['top', 'left', 'right']}`)[cite: 1] and Light Mode tokens (`Colors.light.background`).
- Header with title `"My Students"`, total student count badge, and `"+ Add Student"` button.
- Search bar to filter students by name.
- FlatList of Student Cards showing:
  - Student full name, streak count (`flame` icon), and last active date.
  - Mini summary pills:Mastered count (`#0D9488`) and Needs Reinforcement count (`#DC2626`).
  - Pressing a card navigates to `/(teacher)/students/[studentId]`.
- Empty state when no students are linked yet, and pull-to-refresh support.

### 3. Student Detail Hub (`app/(teacher)/students/[studentId]/index.tsx`)
- Displays student header card (Name, Streak, Last Study Date, Concept Mastery summary bar).
- Renders 4 clear navigation action cards:
  1. **"Individual Topics Mind Map"** -> pushes `/(teacher)/students/[studentId]/mind-map`
  2. **"Curriculum Unlocks"** -> pushes `/(teacher)/students/[studentId]/unlocks`
  3. **"Assigned Study Decks"** -> pushes `/(teacher)/students/[studentId]/decks`
  4. **"Mastery Analytics & Parent Report"** -> pushes `/(teacher)/students/[studentId]/analytics`

## Verification Checklist
- [ ] Teacher only sees students linked to them in `teacher_students` (enforced by RLS).
- [ ] Loading, empty, and error states render cleanly using design tokens from `constants/theme.ts`[cite: 2].
- [ ] Navigation to the 4 student sub-routes works cleanly via Expo Router[cite: 1].
- [ ] `npx tsc --noEmit` passes with zero errors[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `09_teacher_student_management.md` as `COMPLETE`[cite: 2].
