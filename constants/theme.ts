import { TextStyle } from 'react-native';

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
    tabIconDefault: '#64748B',   // Inactive tab bar icons
    textInverse: '#FFFFFF',      // White text for primary/destructive buttons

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

    // Duolingo-Style Learning Path
    duoPath: {
      // Node States
      activeGreen: '#58CC02',
      activeGreenShadow: '#46A302',
      activeGreenLight: '#E5F8D0',
      completedCheck: '#FFFFFF',
      lockedGrey: '#E5E5E5',
      lockedGreyShadow: '#AFAFAF',
      lockedIcon: '#AFAFAF',

      // Boss / Gold
      bossGold: '#FFC800',
      bossGoldShadow: '#CC9F00',

      // Per-Unit Accent Colors
      unitGreen: '#58CC02',
      unitGreenShadow: '#46A302',
      unitGreenLight: '#E5F8D0',
      unitBlue: '#1CB0F6',
      unitBlueShadow: '#1899D6',
      unitBlueLight: '#CEF0FF',
      unitPurple: '#CE82FF',
      unitPurpleShadow: '#8549BA',
      unitPurpleLight: '#F2D3FF',
      unitOrange: '#FF9600',
      unitOrangeShadow: '#CC7A00',
      unitOrangeLight: '#FFF0D6',

      // Path Chrome
      canvasWhite: '#FFFFFF',
      trailDot: '#E5E5E5',
      trailDotCompleted: '#58CC02',
      popoverBorder: '#E5E5E5',
      startCtaGreen: '#58CC02',
      startCtaShadow: '#46A302',
    },
  },
} as const;

export type ThemeColors = typeof Colors.light;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 9999,
} as const;

export const Typography: Record<string, TextStyle> = {
  screenTitle: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  questionPrompt: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 26,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
  },
  bodySemiBold: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
};

export const Shadows = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
