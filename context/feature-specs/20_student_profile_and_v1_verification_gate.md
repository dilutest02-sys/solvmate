# Feature Spec 20: Student Profile, Teacher Settings & Version 1 Release Gate Verification

## Goal
Build the **Student Profile Screen** (`app/(student)/profile.tsx`) and **Teacher Settings Screen** (`app/(teacher)/settings.tsx`), implement daily study streak calculation upon session completion, and execute the **5 Version 1 Release Gates** (end-to-end flow check, RLS security audit, AI timeout resilience check, and Android/iOS build readiness)[cite: 1, 2].

## Scope & System Boundaries
- **In Scope:**
  - `app/(student)/profile.tsx` (Student name, email, day streak, demonstrated mastery summary counts, and sign-out with confirmation)[cite: 1].
  - `app/(teacher)/settings.tsx` (Teacher profile details, linked student count, and sign-out)[cite: 1].
  - `lib/api/streak.ts` (Updates `profiles.streak_count` and `last_study_date` when a student completes a study, quiz, or review session).
  - Final V1 Verification Gate checklist execution.
- **Out of Scope (Do NOT Touch):**
  - Do NOT add subscription/paywall buttons (unlike Convo, Solvmate V1 has zero billing/paywalls)[cite: 1].

## Technical Implementation

### 1. Student Profile Screen (`app/(student)/profile.tsx`)
Modeled on the clean profile screen pattern (`SafeAreaView` with `edges={['top', 'left', 'right']}`)[cite: 1]:
- Displays student's avatar initials, `full_name`, and `user.email`[cite: 1].
- **Stats Row Card:**
  - `Day Streak` (`profile.streak_count`)[cite: 1]
  - `Retained Concepts` (count of `retained_mastery`)
  - `Review Queue Cleared` (count of cleared review items)
- Account Controls: `"Refresh Profile"` and destructive `"Sign Out"` button (using `ConfirmDialog`)[cite: 1].

### 2. Version 1 Release Gate Verification Protocol
Before marking Spec `20` complete, verify all 5 V1 Release Gates:
- **Gate 1 (Core Flows):** Teacher links student -> builds Topics Mind Map -> builds Shared Curriculum -> unlocks concept -> imports V1/V2 pipe deck -> student studies & saves progress.
- **Gate 2 (Pedagogical & Revision Engine):** Single-concept practice (Stage A), Cumulative Integration Quiz `1..N` (Stage B), Exam Error Diagnosis + `"Help me understand my mistake"` + Concept Remediation Page (Stage C), FSRS scheduling, and 3-consecutive-correct Review Queue exit all pass unit and integration checks.
- **Gate 3 (Security & Cost Guardrails):** RLS enabled on all 16 tables; zero secret keys in client bundle; MCQs and One-Word questions never invoke the Edge Function; Edge Function handles 25s timeout and `needs_clarification` gracefully.
- **Gate 4 & 5 (Build Readiness):** `npx tsc --noEmit` and all test suites pass with zero errors; present the deferred V1.5 feature list in `context/progress-tracker.md` and wait for explicit owner approval before building anything beyond V1[cite: 2].

## Verification Checklist
- [ ] Student Profile and Teacher Settings screens render cleanly and sign out reliably[cite: 1].
- [ ] Study streak increments accurately once per calendar day when a session completes.
- [ ] `npx tsc --noEmit` and all unit tests in `lib/` pass with zero errors[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `20_student_profile_and_v1_verification_gate.md` as `COMPLETE` and log V1 completion[cite: 2].
