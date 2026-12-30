/**
 * Minimal pure domain types retained for standalone engines in `lib/fsrs/`,
 * `lib/mastery/`, and `lib/reports/`. All legacy Supabase row/table types
 * were removed in Batch 1.5 (preserved at git tag `archive/legacy-v5-prototype`).
 */

export type PlanTier = 'normal' | 'premium';

export type WeaknessRankLevel =
  | 'weakest'
  | 'weak'
  | 'okay'
  | 'good'
  | 'very_good';

export type MasteryStatus =
  | 'not_assessed'
  | 'learning_in_progress'
  | 'needs_reinforcement'
  | 'provisional_mastery'
  | 'retained_mastery';
