# Feature Spec 19: Teacher Concept Mastery Analytics & Plain-Text (`.txt`) Parent Progress Report

## Goal
Build the Teacher's **Per-Student Mastery Analytics & Parent Report Screen** (`app/(teacher)/students/[studentId]/analytics.tsx`) and the pure TypeScript **Plain-Text (`.txt`) Parent Report Generator** (`lib/reports/txt-parent-report.ts`) so teachers can inspect demonstrated learning (delayed recall, concept-level mastery, recurring misconceptions, and weak concepts needing intervention) and export/share a clean `.txt` report for parents[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `lib/reports/txt-parent-report.ts` + unit tests in `lib/reports/__tests__/txt-parent-report.test.ts`
  - `app/(teacher)/students/[studentId]/analytics.tsx`
- **Out of Scope (Do NOT Touch):**
  - Do NOT build a PDF generation engine or chart image exporter in V1 (strictly use the `.txt` generator and native share/file export).

## Technical Implementation

### 1. Plain-Text Parent Report Generator (`lib/reports/txt-parent-report.ts`)
Implement a pure, deterministic formatter `generateParentProgressReportTxt(reportData: StudentAnalyticsReportData): string` that produces a well-structured, human-readable `.txt` document containing:
```text
============================================================
SOLVMATE — STUDENT LEARNING & MASTERY REPORT
============================================================
Student Name : <Full Name>
Teacher      : <Teacher Name>
Report Date  : <YYYY-MM-DD>
Study Streak : <X> days (Last active: <YYYY-MM-DD>)

1. DEMONSTRATED CONCEPT MASTERY SUMMARY
------------------------------------------------------------
- Retained Mastery (Long-Term Verified) : <count> concepts
- Provisional Mastery                   : <count> concepts
- Needs Reinforcement (Priority Focus)  : <count> concepts
- Learning In Progress                  : <count> concepts

2. PRIORITY CONCEPTS NEEDING REINFORCEMENT
------------------------------------------------------------
* <Subject> -> <Chapter> -> <Concept Title>
  - Accuracy: <X>% | Recent Diagnostic Note: <Misconception summary>

3. RETAINED & PROVISIONALLY MASTERED CONCEPTS
------------------------------------------------------------
* <Concept Title> (<Status>) — Verified across Thinking Levels 1-<MaxLevel>

4. REVISION & REVIEW DECK STATUS
------------------------------------------------------------
- Active Review Queue Items : <count>
- Items Cleared (3x Streak) : <count>
- Teacher Recommendation    : <Custom action default note or plan teacher>
============================================================

```

### 2. Teacher Analytics & Export Screen (`app/(teacher)/students/[studentId]/analytics.tsx`)

* Displays demonstrated-learning metrics (never vanity metrics alone):
1. **Mastery Distribution Card:** Breakdown of `Retained Mastery`, `Provisional Mastery`, `Needs Reinforcement`, `In Progress`, and `Not Assessed`.
2. **Concepts Needing Intervention List:** Lists specific concepts where the student has `status = 'needs_reinforcement'` along with the latest AI/MCQ diagnostic misconception summary from `diagnostic_evaluations`.
3. **Delayed Recall & Review Queue Health:** Shows how many cards are due vs. cleared via the 3-strike rule.
4. **Parent Report Preview & `.txt` Export:** Allows the teacher to add an optional 1–2 sentence teacher note, preview the formatted `.txt` report inside a monospace card, and tap `"Export / Share .txt Report"` (using React Native `Share.share({ message, title: 'Solvmate_Progress_Report.txt' })` or `expo-file-system` / `expo-sharing` to save/share as a `.txt` file).



## Verification Checklist

* [ ] Analytics screen highlights demonstrated concept mastery and diagnosed misconceptions rather than just lessons clicked.
* [ ] `generateParentProgressReportTxt` outputs a clean, deterministic `.txt` string and passes unit tests.
* [ ] Teacher can preview and share/export the `.txt` parent report on Android and iOS.
* [ ] `npx tsc --noEmit` passes with zero errors.


* [ ] Update `/context/progress-tracker.md` to mark `19_teacher_analytics_and_txt_parent_report.md` as `COMPLETE`.
