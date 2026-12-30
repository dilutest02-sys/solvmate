/** Pure client-safe display helpers for Daily Review & Concept Mastery UI. */

import { Colors } from '@/constants/theme';
import type { StudentConceptMasteryItem } from '@/lib/review/contracts';
import type { MasteryStatus } from '@/types/database';

export interface MasteryBadgeMeta {
  label: string;
  fg: string;
  bg: string;
  icon:
    | 'ellipse-outline'
    | 'trending-up-outline'
    | 'alert-circle-outline'
    | 'ribbon-outline'
    | 'shield-checkmark-outline';
}

const MASTERY_SORT_RANK: Record<MasteryStatus, number> = {
  needs_reinforcement: 0,
  learning_in_progress: 1,
  provisional_mastery: 2,
  retained_mastery: 3,
  not_assessed: 4,
};

export function formatNextReviewInterval(
  scheduledDays: number,
  nextDueAt?: string,
  now?: Date
): string {
  if (scheduledDays <= 0) return 'Due again today';
  if (scheduledDays === 1) return 'In 1 day';
  if (Number.isFinite(scheduledDays) && scheduledDays > 1) {
    return `In ${scheduledDays} days`;
  }
  if (nextDueAt && now) {
    const diffDays = Math.max(
      0,
      Math.round((new Date(nextDueAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    );
    if (diffDays <= 0) return 'Due again today';
    if (diffDays === 1) return 'In 1 day';
    return `In ${diffDays} days`;
  }
  return 'Today';
}

export function getMasteryBadgeMeta(status: MasteryStatus): MasteryBadgeMeta {
  switch (status) {
    case 'needs_reinforcement':
      return {
        label: 'Needs Focus',
        fg: Colors.light.masteryReinforce,
        bg: Colors.light.masteryReinforceBg,
        icon: 'alert-circle-outline',
      };
    case 'learning_in_progress':
      return {
        label: 'Learning',
        fg: Colors.light.masteryInProgress,
        bg: Colors.light.masteryInProgressBg,
        icon: 'trending-up-outline',
      };
    case 'provisional_mastery':
      return {
        label: 'Provisional',
        fg: Colors.light.masteryProvisional,
        bg: Colors.light.masteryProvisionalBg,
        icon: 'ribbon-outline',
      };
    case 'retained_mastery':
      return {
        label: 'Retained',
        fg: Colors.light.masteryRetained,
        bg: Colors.light.masteryRetainedBg,
        icon: 'shield-checkmark-outline',
      };
    case 'not_assessed':
    default:
      return {
        label: 'Not Assessed',
        fg: Colors.light.masteryNotAssessed,
        bg: Colors.light.masteryNotAssessedBg,
        icon: 'ellipse-outline',
      };
  }
}

export function sortConceptMasteries(
  items: readonly StudentConceptMasteryItem[]
): StudentConceptMasteryItem[] {
  return items.slice().sort((a, b) => {
    const rankDiff = MASTERY_SORT_RANK[a.status] - MASTERY_SORT_RANK[b.status];
    if (rankDiff !== 0) return rankDiff;
    if (a.recentAccuracyPct !== b.recentAccuracyPct) {
      return a.recentAccuracyPct - b.recentAccuracyPct;
    }
    return a.label.localeCompare(b.label);
  });
}
