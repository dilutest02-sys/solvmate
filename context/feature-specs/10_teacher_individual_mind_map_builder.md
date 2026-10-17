# Feature Spec 10: Teacher Individualized Student Mind Map Builder (Expandable Tree)

## Goal
Build the Teacher's **Individualized Student Mind Map Builder** (`app/(teacher)/students/[studentId]/mind-map.tsx`) and reusable tree components (`components/mindmap/MindMapTree.tsx` and `components/mindmap/MindMapNodeModal.tsx`) so teachers can create, rename, nest (flexible hierarchy depth), reorder, delete, and update mastery statuses on a student's personal Topics Mind Map without ever altering the shared Curriculum[cite: 2].

## Scope & System Boundaries
- **In Scope:**
  - `lib/api/mind-map.ts` (CRUD, reorder, and tree-building helpers for `public.student_mind_map_nodes`)
  - `components/mindmap/MindMapTree.tsx` (Expandable/collapsible hierarchical node list)
  - `components/mindmap/MindMapNodeModal.tsx` (Create/Edit node modal with title, notes, mastery status selector, and optional linked concept picker)
  - `app/(teacher)/students/[studentId]/mind-map.tsx`
- **Out of Scope (Do NOT Touch):**
  - Do NOT build an interactive 2D canvas/force-directed graph (V1 uses an expandable hierarchical tree).
  - Do NOT modify `subjects`, `chapters`, or `concepts` tables when editing a student's Mind Map.

## Technical Implementation

### 1. Mind Map Tree Service (`lib/api/mind-map.ts`)
- `fetchStudentMindMapTree(studentId)`:
  - Fetches all rows from `student_mind_map_nodes` for `studentId` ordered by `sort_order ASC`.
  - Builds a typed recursive tree structure `MindMapTreeNode[]` (`children: MindMapTreeNode[]`, `depth: number`) in O(N) time.
- `createMindMapNode({ studentId, parentNodeId, title, description, masteryStatus, linkedConceptId })`
- `updateMindMapNode(nodeId, updates)`
- `moveMindMapNodeOrder(nodeId, direction: 'up' | 'down')`: Swaps `sort_order` with sibling node under the same `parent_node_id`.
- `reparentMindMapNode(nodeId, newParentNodeId)`: Prevents circular self-descendant parenting before updating `parent_node_id`.
- `deleteMindMapNode(nodeId)`: Deletes node and cascades to child nodes after confirmation via `ConfirmDialog`[cite: 1].

### 2. Expandable Hierarchical Tree Component (`components/mindmap/MindMapTree.tsx`)
- Props: `nodes: MindMapTreeNode[]`, `editable: boolean`, `onSelectNode`, `onAddChildNode`, `onEditNode`, `onMoveNode`, `onDeleteNode`.
- Renders an indented tree row (`paddingLeft: Spacing.md + node.depth * 18`):
  - Expand/collapse chevron button if `node.children.length > 0` (plus `"Expand All"` / `"Collapse All"` header controls).
  - Node title (`ThemedText` `bodySemiBold`) and optional subtitle note preview.
  - Accessible `ConceptMasteryPill` showing `Needs Reinforcement`, `Provisional Mastery`, `Retained Mastery`, `In Progress`, or `Not Assessed`.
  - When `editable === true` (Teacher mode): compact action row/menu on each node for `+ Child`, `Edit`, `Up/Down`, and `Delete`.

### 3. Teacher Mind Map Screen (`app/(teacher)/students/[studentId]/mind-map.tsx`)
- Header displaying student's name + `"Topics Mind Map (Individual)"` and `"+ Add Root Topic"` button.
- Filter chips at top: `All`, `Needs Reinforcement`, `Provisional Mastery`, `Retained Mastery`.
- Opens `MindMapNodeModal` to create/edit a node and `ConfirmDialog` before deleting any node[cite: 1].

## Verification Checklist
- [ ] Teacher can create root nodes and nested child/grandchild subtopics at arbitrary depth for a specific student.
- [ ] Teacher can rename, reorder (`Up`/`Down`), update mastery status, and delete nodes with confirmation[cite: 1].
- [ ] Editing Student A's Mind Map has zero effect on Student B's Mind Map or the shared Curriculum tables.
- [ ] Mastery statuses render with both icon and text label via `ConceptMasteryPill`.
- [ ] `npx tsc --noEmit` passes with zero errors[cite: 2].
- [ ] Update `/context/progress-tracker.md` to mark `10_teacher_individual_mind_map_builder.md` as `COMPLETE`[cite: 2].
