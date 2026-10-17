# SOLVMATE — UI CONTEXT & DESIGN SYSTEM (LIGHT MODE FIRST)

## 1. Aesthetic Direction
- **Theme Mode:** Light Mode First (`Colors.light` as V1 default, structured so `Colors.dark` can be added in V1.5 without refactoring screens)[cite: 1].
- **Visual Persona:** Clean, high-readability academic precision meets motivating, approachable progress architecture.
- **Surface Philosophy:** Warm off-white page backgrounds (`#F8FAFC`), crisp pure-white cards (`#FFFFFF`), subtle 1px structural borders (`#E2E8F0`), and restrained elevation shadows. No heavy glassmorphism or distracting neon gradients.

## 2. Color Tokens (`constants/theme.ts`)
```typescript
export const Colors = {
  light: {
    // Brand Identity
    primary: '#1E3A8A',          // Deep Academic Blue (Primary actions, active headers)
    primaryLight: '#EFF6FF',     // Soft Blue tint for selected cards/states
    secondary: '#0D9488',        // Fresh Teal (Secondary actions, cumulative quiz accents)
    secondaryLight: '#F0FDFA',   // Soft Teal surface tint

    // Surfaces & Backgrounds
    background: '#F8FAFC',       // Warm Off-White page canvas
    card: '#FFFFFF',             // Crisp White surface
    surfaceMuted: '#F1F5F9',     // Subtle gray surface for nested tree nodes & code/math blocks
    border: '#E2E8F0',           // Default 1px card/input divider
    borderStrong: '#CBD5E1',     // Emphasized structural border

    // Typography
    textPrimary: '#0F172A',      // Deep Slate (High contrast for questions & formulas)
    textSecondary: '#475569',    // Muted Slate (Explanations, subtitles, metadata)
    textSubdued: '#64748B',      // Supporting labels, timestamps, hints

    // Semantic Feedback
    success: '#16A34A',          // Correct answer / Passed criterion
    successBg: '#F0FDF4',        // Correct feedback banner background
    warning: '#D97706',          // Partial credit / Needs clarification
    warningBg: '#FFFBEB',        // Warning banner background
    error: '#DC2626',            // Incorrect answer / Misconception detected
    errorBg: '#FEF2F2',          // Error banner background
    info: '#2563EB',             // Diagnostic prompt / Info banner
    infoBg: '#EFF6FF',

    // Concept Mastery States (Always pair with Icon + Label, never color alone!)
    masteryNotAssessed: '#64748B',
    masteryNotAssessedBg: '#F1F5F9',
    masteryInProgress: '#2563EB',
    masteryInProgressBg: '#EFF6FF',
    masteryReinforce: '#DC2626',     // Needs Reinforcement (Red/Coral)
    masteryReinforceBg: '#FEF2F2',
    masteryProvisional: '#D97706',   // Provisional Mastery (Amber/Gold)
    masteryProvisionalBg: '#FFFBEB',
    masteryRetained: '#0D9488',      // Retained Mastery (Deep Teal/Emerald)
    masteryRetainedBg: '#F0FDFA',
  },
};

```

## 3. Typography, Spacing & Radius Tokens

* **Font Hierarchy:**
* `screenTitle`: `24px`, `fontWeight: '700'`, `lineHeight: 32`
* `sectionHeader`: `18px`, `fontWeight: '700'`, `lineHeight: 26`
* `questionPrompt`: `17px`, `fontWeight: '600'`, `lineHeight: 26` (optimized for multi-line Physics/Chemistry problem statements and equations)
* `body`: `15px`, `fontWeight: '400'`, `lineHeight: 22`
* `bodySemiBold`: `15px`, `fontWeight: '600'`, `lineHeight: 22`
* `caption`: `13px`, `fontWeight: '500'`, `lineHeight: 18`


* **Spacing Scale (`Spacing`):** `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 24`, `xxl: 32`
* **Border Radii (`Radii`):** `sm: 8`, `md: 12`, `lg: 16`, `pill: 9999`

## 4. Accessible Component Rules

1. **Mastery Status Pills (`ConceptMasteryPill`):** Must ALWAYS render `[Icon] + [Text Label]` alongside the semantic background and border color:
* `Needs Reinforcement` -> `alert-circle` icon + `#DC2626`
* `Provisional Mastery` -> `checkmark-circle-outline` icon + `#D97706`
* `Retained Mastery` -> `shield-checkmark` icon + `#0D9488`


2. **Cognitive Level Badge (`CognitiveLevelBadge`):** Displays `L1 Recall`, `L2 Understand`, `L3 Apply`, `L4 Analyze`, or `L5 Transfer` at the top of question cards.
3. **Topics Mind Map Tree (`MindMapTree`):** Expandable/collapsible indented tree rows (`paddingLeft: depth * 16`) with chevron expanders, node title, Mastery Status Pill, and quick-action menu for teachers (`Add Child`, `Edit`, `Reorder`, `Delete`).
