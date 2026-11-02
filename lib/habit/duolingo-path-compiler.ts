import {
  DebtRepaymentMode,
  PlanTier,
  StudentGradeLevel,
} from '@/types/database';
import {
  HARD_DEBT_LOCK_THRESHOLD_MINUTES,
  WARNING_DEBT_THRESHOLD_MINUTES,
} from './daily-mission-and-debt-engine';

export type MasterPathNodeType =
  | 'how_to_learn_skill'
  | 'prereq_5_of_5_gate'
  | 'video_sub_note'
  | 'interactive_html_note'
  | 'model_question_reveal'
  | 'clone_arena_30x'
  | 'weakness_chameleon'
  | 'mind_map_3d_canvas'
  | 'reference_vault_60s'
  | 'socratic_viva_boss'
  | 'side_quest_bonus';

export type StickyNoteVisualType =
  | 'yellow_tip'
  | 'teal_shortcut'
  | 'red_trap_warning'
  | 'diagram_card'
  | 'audio_15s_voice';

export type SteppingStoneHorizontalOffset = 'left' | 'center' | 'right';

export type SteppingStoneVisualStatus =
  | 'completed'
  | 'active_current'
  | 'upcoming_locked'
  | 'boss_locked';

export interface TeacherStickyNoteAttachment {
  id: string;
  attachedToMasterNodeId: string;
  targetGrade: StudentGradeLevel | 'all';
  targetStudentId: string | null; // null = Class-wide default; string = 1-on-1 personal student note
  noteType: StickyNoteVisualType;
  authorLabel: string;
  title: string;
  bodyText: string;
  diagramFormulaOrSvgText: string | null;
  audioDurationSeconds: number | null;
  audioTranscriptPreview: string | null;
  createdAt: string;
}

export interface MasterCurriculumPathNode {
  id: string;
  gradeLevel: StudentGradeLevel;
  sequenceOrder: number;
  blockNumber: 1 | 2 | 3 | 4;
  nodeType: MasterPathNodeType;
  title: string;
  subtitle: string;
  entranceHighYieldTag: string;
  estimatedMinutes: number;
  targetRoute: string;
  unlockRule:
    | 'prev_complete'
    | 'prereq_100_pct'
    | 'clone_70_pct'
    | 'viva_verified';
  vectorIconName:
    | 'bulb-outline'
    | 'shield-checkmark-outline'
    | 'play-circle-outline'
    | 'code-slash-outline'
    | 'eye-outline'
    | 'flash-outline'
    | 'fitness-outline'
    | 'git-network-outline'
    | 'hourglass-outline'
    | 'mic-outline'
    | 'Sparkles-outline';
  isSideQuest: boolean;
}

export interface BlockGatewayBannerInfo {
  blockNumber: 1 | 2 | 3 | 4;
  gatewayTitle: string;
  gatewaySubtitle: string;
  durationBadgeText: string;
}

export interface CompiledStudentSteppingStone extends MasterCurriculumPathNode {
  visualStatus: SteppingStoneVisualStatus;
  horizontalOffset: SteppingStoneHorizontalOffset;
  isResumePointFromYesterday: boolean;
  dynamicChameleonSummary: string;
  attachedStickyNotes: TeacherStickyNoteAttachment[];
  blockGatewayBanner: BlockGatewayBannerInfo | null;
  triggersMindCoolingBreakAfter: boolean;
}

export interface CompiledStudentDailyPathResult {
  studentId: string;
  studentGrade: StudentGradeLevel;
  totalBaseMinutes: number;
  todayCarryOverDebtMinutes: number;
  totalTargetMinutesToday: number;
  isFrozenBySixHourDebt: boolean;
  isAboveTwoHourWarning: boolean;
  activeResumeNodeId: string;
  completedNodesCount: number;
  totalNodesCount: number;
  steppingStones: CompiledStudentSteppingStone[];
}

const S_CURVE_PATTERN: readonly SteppingStoneHorizontalOffset[] = [
  'center',
  'right',
  'center',
  'left',
];

const BLOCK_GATEWAY_METADATA: Readonly<
  Record<1 | 2 | 3 | 4, BlockGatewayBannerInfo>
> = {
  1: {
    blockNumber: 1,
    gatewayTitle: 'BLOCK 1 • HOW TO LEARN SKILL LAB',
    gatewaySubtitle:
      '1–2 Weekly Masterclasses + 5-Day Skill Reinforcement on Entrance Concepts',
    durationBadgeText: '25 MINS + 5M BREAK',
  },
  2: {
    blockNumber: 2,
    gatewayTitle: 'BLOCK 2 • CORE ENTRANCE CONCEPT & CLONES',
    gatewaySubtitle:
      'Prerequisite 5/5 Gate → Bite-Sized Sub-Notes → Model Reveal → Clone Arena',
    durationBadgeText: '25 MINS + 5M BREAK',
  },
  3: {
    blockNumber: 3,
    gatewayTitle: 'BLOCK 3 • PERSONAL WEAKNESS & 60S VAULT',
    gatewaySubtitle:
      'Dynamic 10/5/3 Weakness Priority Workout + 60-Second Reference Encoding',
    durationBadgeText: '25 MINS + 5M BREAK',
  },
  4: {
    blockNumber: 4,
    gatewayTitle: 'BLOCK 4 • 3D BRAIN MAP & SOCRATIC ORAL VIVA',
    gatewaySubtitle:
      '2D-to-3D Mind-Map Synthesis + End-of-Day Socratic AI Teacher Verification',
    durationBadgeText: '25 MINS + GRADUATION',
  },
};

export const DEFAULT_CLASS_9_MASTER_PATH: readonly MasterCurriculumPathNode[] = [
  {
    id: 'node-b1-skill-loop',
    gradeLevel: 'class_9',
    sequenceOrder: 1,
    blockNumber: 1,
    nodeType: 'how_to_learn_skill',
    title: '2D-to-3D Mind Architect Drill',
    subtitle: '5-Day Skill Reinforcement using Newton’s Force & Osmosis points',
    entranceHighYieldTag: 'BLOCK 1 WIN-WIN SKILL REFLEX',
    estimatedMinutes: 25,
    targetRoute: '/(student)/brain-lab',
    unlockRule: 'prev_complete',
    vectorIconName: 'bulb-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b2-prereq-gate',
    gradeLevel: 'class_9',
    sequenceOrder: 2,
    blockNumber: 2,
    nodeType: 'prereq_5_of_5_gate',
    title: 'Prerequisite 5/5 Shuffled Gate',
    subtitle: 'Trigonometric Ratios (sin 30°, cos 60°), Vectors & SI Units',
    entranceHighYieldTag: 'STRICT 100% GATE • 50-Q POOL',
    estimatedMinutes: 8,
    targetRoute: '/(student)/curriculum/prereq-scoping',
    unlockRule: 'prereq_100_pct',
    vectorIconName: 'shield-checkmark-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b2-subnotes',
    gradeLevel: 'class_9',
    sequenceOrder: 3,
    blockNumber: 2,
    nodeType: 'interactive_html_note',
    title: 'Newton’s 2nd Law & Net Force',
    subtitle: 'Shielded Cinema Video + Interactive Opus HTML Force Balance',
    entranceHighYieldTag: 'JEE/NEET HIGH-YIELD • F_NET = MA',
    estimatedMinutes: 9,
    targetRoute: '/(student)/curriculum/lesson-unit?initialPhase=1',
    unlockRule: 'prev_complete',
    vectorIconName: 'play-circle-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b2-model-clones',
    gradeLevel: 'class_9',
    sequenceOrder: 4,
    blockNumber: 2,
    nodeType: 'model_question_reveal',
    title: 'Model Q Reveal + 30x Clone Arena',
    subtitle: 'Step-by-step worked archetype → 2 immediate clones (4 formats)',
    entranceHighYieldTag: 'AMBER & RED CRACK DIAGNOSTICS',
    estimatedMinutes: 8,
    targetRoute: '/(student)/curriculum/lesson-unit?initialPhase=3',
    unlockRule: 'clone_70_pct',
    vectorIconName: 'eye-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b3-weakness-chameleon',
    gradeLevel: 'class_9',
    sequenceOrder: 5,
    blockNumber: 3,
    nodeType: 'weakness_chameleon',
    title: 'Personal Weakness & FSRS Workout',
    subtitle: 'Dynamic 10 Qs (#1 Weakest) + 5 Qs (#2 Weak) + 3 FSRS Due Cards',
    entranceHighYieldTag: 'ZERO-BUTTON IMPLICIT FSRS v5',
    estimatedMinutes: 15,
    targetRoute: '/(student)/study/session?mode=weakness_fsrs',
    unlockRule: 'prev_complete',
    vectorIconName: 'fitness-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b3-evidence-60s',
    gradeLevel: 'class_9',
    sequenceOrder: 6,
    blockNumber: 3,
    nodeType: 'reference_vault_60s',
    title: '60-Second Reference & Constants Vault',
    subtitle: 'Deep 60s encoding for g = 9.8 m/s², μs > μk, and 10⁵ Dynes',
    entranceHighYieldTag: '100% 2-PASS ACCURACY LOOP',
    estimatedMinutes: 10,
    targetRoute: '/(student)/curriculum/evidence-drill',
    unlockRule: 'prev_complete',
    vectorIconName: 'hourglass-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b4-mindmap-canvas',
    gradeLevel: 'class_9',
    sequenceOrder: 7,
    blockNumber: 4,
    nodeType: 'mind_map_3d_canvas',
    title: 'Eagle-Eye Analogies & 3D Map Canvas',
    subtitle: 'Wire Force ↔ Fluid Pressure ↔ Ohm’s Law & pass 10m Map Check',
    entranceHighYieldTag: '2D-TO-3D SECOND BRAIN SYNTHESIS',
    estimatedMinutes: 12,
    targetRoute: '/(student)/curriculum/analogies',
    unlockRule: 'prev_complete',
    vectorIconName: 'git-network-outline',
    isSideQuest: false,
  },
  {
    id: 'node-b4-socratic-viva-boss',
    gradeLevel: 'class_9',
    sequenceOrder: 8,
    blockNumber: 4,
    nodeType: 'socratic_viva_boss',
    title: 'End-of-Day Socratic AI Oral Viva',
    subtitle: '3-Layer Socratic Teacher Probe to unlock today’s Studied Badge',
    entranceHighYieldTag: 'GRADUATION BOSS GATE • 5 RUBRICS',
    estimatedMinutes: 13,
    targetRoute: '/(student)/study/session?mode=ai_interviewer',
    unlockRule: 'viva_verified',
    vectorIconName: 'mic-outline',
    isSideQuest: false,
  },
];

export const DEFAULT_TEACHER_STICKY_NOTES: readonly TeacherStickyNoteAttachment[] = [
  {
    id: 'sticky-class9-1',
    attachedToMasterNodeId: 'node-b2-prereq-gate',
    targetGrade: 'class_9',
    targetStudentId: null,
    noteType: 'teal_shortcut',
    authorLabel: 'Adil Sir • Entrance Shortcut',
    title: '2-Second Ramp Trig Rule',
    bodyText:
      'Never guess between sin θ and cos θ! Set θ = 0° (flat ground) in your head: sliding force vanishes, and sin 0° = 0, so down-ramp is ALWAYS mg sin θ.',
    diagramFormulaOrSvgText: 'F_down = mg sin θ  |  N = mg cos θ',
    audioDurationSeconds: null,
    audioTranscriptPreview: null,
    createdAt: '2026-11-02T00:00:00.000Z',
  },
  {
    id: 'sticky-class9-2',
    attachedToMasterNodeId: 'node-b2-model-clones',
    targetGrade: 'class_9',
    targetStudentId: null,
    noteType: 'red_trap_warning',
    authorLabel: 'Adil Sir • Top Exam Trap Alert',
    title: 'Watch Out for Opposing Friction!',
    bodyText:
      '82% of students divide Applied Pull Force directly by mass. Always subtract opposing friction FIRST: a = (F_pull - f_k) / m.',
    diagramFormulaOrSvgText: 'a = (F_pull - f_k) ÷ m',
    audioDurationSeconds: 14,
    audioTranscriptPreview:
      'Voice Note (14s): "Before you touch the options in Clone #1, check if friction is opposing the pull force..."',
    createdAt: '2026-11-02T00:00:00.000Z',
  },
  {
    id: 'sticky-personal-aarav',
    attachedToMasterNodeId: 'node-b3-weakness-chameleon',
    targetGrade: 'class_9',
    targetStudentId: 'demo-student-aarav',
    noteType: 'yellow_tip',
    authorLabel: 'Adil Sir • Personal Note for Aarav',
    title: 'Personal Focus Goal Today',
    bodyText:
      'Aarav, you crushed yesterday’s Prerequisite Gate! Take an extra 10 seconds on each Friction clone today to lock in your S-Grade streak.',
    diagramFormulaOrSvgText: null,
    audioDurationSeconds: 12,
    audioTranscriptPreview:
      'Voice Note (12s): "Hey Aarav, slow down on multi-correct options C and D today—you’ve got this!"',
    createdAt: '2026-11-02T00:00:00.000Z',
  },
];

/**
 * Compiles a student's unique daily Duolingo-style winding path by merging:
 * 1. The Teacher's Class Master Path
 * 2. Yesterday's Exact Unfinished Resume Node (`resumeMasterNodeId`)
 * 3. Personal FSRS & Weakest Concept Injection
 * 4. Class-wide + 1-on-1 Personal Teacher Sticky Notes
 */
export function compilePersonalizedStudentDailyPath(params: {
  studentId: string;
  studentGrade: StudentGradeLevel;
  planTier: PlanTier;
  masterNodes: readonly MasterCurriculumPathNode[];
  stickyNotes: readonly TeacherStickyNoteAttachment[];
  completedMasterNodeIds: readonly string[];
  resumeMasterNodeId: string | null;
  topWeakestConceptTitle: string;
  secondWeakConceptTitle: string;
  fsrsDueCardsCount: number;
  accumulatedDebtMinutes: number;
  repaymentMode: DebtRepaymentMode;
}): CompiledStudentDailyPathResult {
  const sortedNodes = [...params.masterNodes].sort(
    (a, b) => a.sequenceOrder - b.sequenceOrder
  );

  const completedSet = new Set(params.completedMasterNodeIds);

  // Determine the exact active stepping stone (either yesterday's resume cursor or first uncompleted node)
  const firstUncompletedNode =
    sortedNodes.find((n) => !completedSet.has(n.id)) ??
    sortedNodes[sortedNodes.length - 1];

  const activeResumeNodeId =
    params.resumeMasterNodeId &&
    !completedSet.has(params.resumeMasterNodeId) &&
    sortedNodes.some((n) => n.id === params.resumeMasterNodeId)
      ? params.resumeMasterNodeId
      : firstUncompletedNode?.id ?? 'node-b1-skill-loop';

  const seenBlockNumbers = new Set<number>();

  const steppingStones: CompiledStudentSteppingStone[] = sortedNodes.map(
    (node, index) => {
      const isCompleted = completedSet.has(node.id);
      const isCurrent = node.id === activeResumeNodeId && !isCompleted;

      let visualStatus: SteppingStoneVisualStatus = 'upcoming_locked';
      if (isCompleted) {
        visualStatus = 'completed';
      } else if (isCurrent) {
        visualStatus = 'active_current';
      } else if (node.nodeType === 'socratic_viva_boss') {
        visualStatus = 'boss_locked';
      }

      // Compute S-Curve Horizontal Offset (Left / Center / Right)
      const horizontalOffset: SteppingStoneHorizontalOffset = node.isSideQuest
        ? 'right'
        : S_CURVE_PATTERN[index % S_CURVE_PATTERN.length];

      // Attach Class Sticky Notes + 1-on-1 Personal Student Sticky Notes for this node
      const matchingStickyNotes = params.stickyNotes.filter(
        (note) =>
          note.attachedToMasterNodeId === node.id &&
          (note.targetGrade === 'all' ||
            note.targetGrade === params.studentGrade) &&
          (note.targetStudentId === null ||
            note.targetStudentId === params.studentId)
      );

      // Show Block Gateway Header before the first node of each 25m block
      let blockGatewayBanner: BlockGatewayBannerInfo | null = null;
      if (!seenBlockNumbers.has(node.blockNumber)) {
        seenBlockNumbers.add(node.blockNumber);
        blockGatewayBanner = BLOCK_GATEWAY_METADATA[node.blockNumber];
      }

      // Check if the next node belongs to a different 25-minute block -> trigger 5m Mind-Cooling Oasis
      const nextNode = sortedNodes[index + 1];
      const triggersMindCoolingBreakAfter = Boolean(
        nextNode && nextNode.blockNumber !== node.blockNumber
      );

      // Build Dynamic Chameleon Summary for personal weakness / resume state
      let dynamicChameleonSummary = node.subtitle;
      if (node.nodeType === 'weakness_chameleon') {
        dynamicChameleonSummary = `Personal Queue: 10 Qs on "${params.topWeakestConceptTitle}" + 5 Qs on "${params.secondWeakConceptTitle}" + ${params.fsrsDueCardsCount} FSRS Due Cards`;
      } else if (
        isCurrent &&
        params.resumeMasterNodeId === node.id &&
        index > 0
      ) {
        dynamicChameleonSummary = `Resuming from yesterday’s exact stopping point • ${node.subtitle}`;
      }

      return {
        ...node,
        visualStatus,
        horizontalOffset,
        isResumePointFromYesterday:
          isCurrent && params.resumeMasterNodeId === node.id && index > 0,
        dynamicChameleonSummary,
        attachedStickyNotes: matchingStickyNotes,
        blockGatewayBanner,
        triggersMindCoolingBreakAfter,
      };
    }
  );

  // Calculate today's debt slice
  let todayCarryOverDebtMinutes = 0;
  const cappedDebt = Math.min(
    HARD_DEBT_LOCK_THRESHOLD_MINUTES,
    Math.max(0, params.accumulatedDebtMinutes)
  );
  if (cappedDebt > 0) {
    if (params.repaymentMode === 'plus_10_daily') {
      todayCarryOverDebtMinutes = Math.min(10, cappedDebt);
    } else if (params.repaymentMode === 'full_today') {
      todayCarryOverDebtMinutes = Math.min(60, cappedDebt);
    }
  }

  return {
    studentId: params.studentId,
    studentGrade: params.studentGrade,
    totalBaseMinutes: 120,
    todayCarryOverDebtMinutes,
    totalTargetMinutesToday: 120 + todayCarryOverDebtMinutes,
    isFrozenBySixHourDebt:
      params.accumulatedDebtMinutes >= HARD_DEBT_LOCK_THRESHOLD_MINUTES,
    isAboveTwoHourWarning:
      params.accumulatedDebtMinutes > WARNING_DEBT_THRESHOLD_MINUTES,
    activeResumeNodeId,
    completedNodesCount: sortedNodes.filter((n) => completedSet.has(n.id))
      .length,
    totalNodesCount: sortedNodes.length,
    steppingStones,
  };
}

/**
 * Pure helper allowing the Teacher Laptop Studio to move any node Up or Down
 * along the Duolingo S-Curve Master Path and re-index sequence numbers cleanly.
 */
export function reorderMasterPathNodes(
  nodes: readonly MasterCurriculumPathNode[],
  nodeId: string,
  direction: 'up' | 'down'
): MasterCurriculumPathNode[] {
  const sorted = [...nodes].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const idx = sorted.findIndex((n) => n.id === nodeId);
  if (idx < 0) return sorted;

  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= sorted.length) return sorted;

  const swapped = [...sorted];
  const temp = swapped[idx];
  swapped[idx] = swapped[targetIdx];
  swapped[targetIdx] = temp;

  return swapped.map((node, newIndex) => ({
    ...node,
    sequenceOrder: newIndex + 1,
  }));
}
