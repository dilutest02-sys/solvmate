# Feature Spec 01: Project Foundation, Theme Tokens & Core UI Primitives

## Goal
Initialize the Expo Router TypeScript project structure, implement the centralized Light-Mode-First design system in `constants/theme.ts`, and create the core accessible UI primitives (`ThemedText`, `Card`, `Button`, `ConceptMasteryPill`, `CognitiveLevelBadge`, and `ConfirmDialog`) that compile cleanly before any screen or database work begins[cite: 1, 2].

## Scope & System Boundaries
- **In Scope:**
  - Configure strict TypeScript (`tsconfig.json`) and path aliases (`@/*`).
  - Create `constants/theme.ts` with all Light Mode First color, typography, spacing, radius, and shadow tokens.
  - Create reusable, stateless UI primitives in `components/ui/` and domain badges in `components/curriculum/` and `components/learning/`.
- **Out of Scope (Do NOT Touch):**
  - Do NOT create Supabase migrations, database queries, authentication flows, or full feature screens yet[cite: 2].
  - Do NOT hardcode colors in components; every component must consume `constants/theme.ts`[cite: 2].

## Technical Implementation

### 1. Design System Tokens (`constants/theme.ts`)
Implement `Colors`, `Spacing`, `Typography`, `Radii`, and `Shadows` exactly as specified in `/context/ui-context.md`:
- Primary Deep Academic Blue (`#1E3A8A`), Secondary Fresh Teal (`#0D9488`), Warm Off-White Canvas (`#F8FAFC`), Crisp White Card (`#FFFFFF`), and Slate Text hierarchy (`#0F172A`, `#475569`, `#64748B`).
- Semantic status colors (`success`, `warning`, `error`, `info`) and Concept Mastery colors (`masteryNotAssessed`, `masteryInProgress`, `masteryReinforce`, `masteryProvisional`, `masteryRetained`).

### 2. Core UI Primitives (`components/ui/`)
1. `components/ui/ThemedText.tsx`:
   - Props: `variant?: 'screenTitle' | 'sectionHeader' | 'questionPrompt' | 'body' | 'bodySemiBold' | 'caption'`, `color?: string`, plus standard React Native `TextProps`[cite: 1].
2. `components/ui/Card.tsx`:
   - Crisp white container (`Colors.light.card`), `1px` border (`Colors.light.border`), `Radii.md` (`12px`), `Spacing.lg` (`16px`) padding, and optional press handler.
3. `components/ui/Button.tsx`:
   - Variants: `'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'`.
   - Props: `title: string`, `onPress: () => void`, `loading?: boolean`, `disabled?: boolean`, `iconName?: keyof typeof Ionicons.glyphMap`.
4. `components/ui/ConfirmDialog.tsx`:
   - Reusable modal confirmation dialog (modeled on the exit/destructive dialog pattern) with `visible`, `title`, `description`, `confirmLabel`, `cancelLabel`, `destructive?: boolean`, `onConfirm`, and `onCancel`[cite: 1].

### 3. Accessible Domain Badges
1. `components/curriculum/ConceptMasteryPill.tsx`:
   - Accepts `status: 'not_assessed' | 'learning_in_progress' | 'needs_reinforcement' | 'provisional_mastery' | 'retained_mastery'`.
   - **Accessibility Rule:** Must ALWAYS render both an `Ionicons` icon and a human-readable text label alongside the semantic background and text color so meaning is never conveyed by color alone:
     - `not_assessed`: `ellipse-outline` + `"Not Assessed"`
     - `learning_in_progress`: `time-outline` + `"In Progress"`
     - `needs_reinforcement`: `alert-circle` + `"Needs Reinforcement"`
     - `provisional_mastery`: `checkmark-circle-outline` + `"Provisional Mastery"`
     - `retained_mastery`: `shield-checkmark` + `"Retained Mastery"`
2. `components/learning/CognitiveLevelBadge.tsx`:
   - Accepts `level: 1 | 2 | 3 | 4 | 5`.
   - Renders compact pill:
     - `1` -> `"L1 · Recall"`
     - `2` -> `"L2 · Understanding"`
     - `3` -> `"L3 · Application"`
     - `4` -> `"L4 · Higher-Order Thinking"`
     - `5` -> `"L5 · Independent Transfer"`

## Verification Checklist
- [ ] `npx tsc --noEmit` passes with zero TypeScript errors[cite: 2].
- [ ] No hardcoded hex colors exist in `components/`; all styles reference `constants/theme.ts`[cite: 2].
- [ ] `ConceptMasteryPill` renders both an icon and text label for all 5 mastery states.
- [ ] Update `/context/progress-tracker.md` to mark `01_project_foundation_and_theme.md` as `COMPLETE`[cite: 2].
