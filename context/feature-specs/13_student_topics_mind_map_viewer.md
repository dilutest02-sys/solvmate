# Feature Spec 13: Student Topics Tab (Individualized Mind Map Viewer)

## Goal
Build the Student's **Topics Tab** (`app/(student)/topics/index.tsx`) which renders their personalized, expandable hierarchical Mind Map tree (built by their teacher in Spec `10`) with accessible mastery status pills, node description drawers, and 1-click navigation to linked concept practice or remediation.

## Scope & System Boundaries
- **In Scope:**
  - `app/(student)/topics/index.tsx`
  - Integration with `lib/api/mind-map.ts` to fetch the student's personal tree.
- **Out of Scope (Do NOT Touch):**
  - Students cannot edit, add, or delete nodes on their Mind Map (read-only view for students).

## Technical Implementation

### 1. Student Topics Screen (`app/(student)/topics/index.tsx`)
- Uses `SafeAreaView` and Light Mode tokens (`Colors.light.background`).
- Header: `"My Topics Mind Map"` + overall mastery progress bar.
- Reuses `components/mindmap/MindMapTree.tsx` in **read-only mode** (`editable: false`).
- Tapping a node opens a bottom sheet or modal displaying:
  - Node title, description, and notes.
  - Current evidence-based mastery status via `ConceptMasteryPill`.
  - Quick action button: `"Start Focused Practice"` or `"Revisit Lesson"` if `linked_concept_id` is present.

## Verification Checklist
- [ ] Student views their own personalized hierarchical Mind Map tree without edit controls.
- [ ] Mastery pills display correct icon + text label for all 5 mastery states.
- [ ] Tapping a node with a linked concept navigates cleanly to that concept's remediation/practice page.
- [ ] `npx tsc --noEmit` passes with zero errors.
- [ ] Update `/context/progress-tracker.md` to mark `13_student_topics_mind_map_viewer.md` as `COMPLETE`.
