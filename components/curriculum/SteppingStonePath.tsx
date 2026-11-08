// File: components/curriculum/SteppingStonePath.tsx
import React, { createElement, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { soundEngine } from '@/lib/audio/sound-engine';
import {
  MasterCurriculumPathNode,
  NodeRewardChestType,
  SteppingStoneNodePackage,
} from '@/lib/parsers/obsidian-markdown-compiler';

export interface SteppingStonePathProps {
  nodes: MasterCurriculumPathNode[];
  nodePackagesById?: Record<string, SteppingStoneNodePackage>;
  completedNodeIds: string[];
  claimedChestNodeIds: string[];
  openingVivaCompletedToday: boolean;
  membershipTier: 'vip_voice' | 'regular_mcq';
  onStartOpeningViva: () => void;
  onStartNode: (node: MasterCurriculumPathNode) => void;
  onClaimChest?: (nodeId: string, chestType: NodeRewardChestType) => void;
  emptyStateMessage?: string;
}

interface ComputedPathPoint {
  stepIndex: number;
  x: number;
  y: number;
  isVivaGate: boolean;
  node?: MasterCurriculumPathNode;
  pkg?: SteppingStoneNodePackage;
}

const CONTAINER_WIDTH = 440;
const CENTER_X = 220;
const AMPLITUDE_X = 86;
const START_Y = 64;
const STEP_DELTA_Y = 110;

export const SteppingStonePath: React.FC<SteppingStonePathProps> = ({
  nodes,
  nodePackagesById,
  completedNodeIds,
  claimedChestNodeIds,
  openingVivaCompletedToday,
  membershipTier,
  onStartOpeningViva,
  onStartNode,
  onClaimChest,
  emptyStateMessage,
}) => {
  const [activePopoverStepIndex, setActivePopoverStepIndex] = useState<
    number | null
  >(null);

  // Build unified points list: Step 0 = Mandatory Opening Viva Boss Node, Steps 1..N = Curriculum Nodes
  const pathPoints = useMemo<ComputedPathPoint[]>(() => {
    const pts: ComputedPathPoint[] = [
      {
        stepIndex: 0,
        x: CENTER_X,
        y: START_Y,
        isVivaGate: true,
      },
    ];

    nodes.forEach((node, idx) => {
      const i = idx + 1;
      const x = Math.round(CENTER_X + AMPLITUDE_X * Math.sin((i * Math.PI) / 2));
      const y = START_Y + i * STEP_DELTA_Y;
      pts.push({
        stepIndex: i,
        x,
        y,
        isVivaGate: false,
        node,
        pkg: nodePackagesById?.[node.id],
      });
    });

    return pts;
  }, [nodePackagesById, nodes]);

  // Determine which step index currently holds the active "START" indicator
  const currentActiveStepIndex = useMemo(() => {
    if (!openingVivaCompletedToday) return 0;
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      if (n && !completedNodeIds.includes(n.id)) {
        return i + 1;
      }
    }
    return nodes.length > 0 ? nodes.length : 0;
  }, [completedNodeIds, nodes, openingVivaCompletedToday]);

  // Build SVG Cubic Bézier path strings (M x_i y_i C x_i (y_i + 0.55*dy), x_{i+1} (y_{i+1} - 0.55*dy), x_{i+1} y_{i+1})
  const { fullTrackSvgD, completedTrackSvgD } = useMemo(() => {
    let fullD = '';
    let doneD = '';
    for (let i = 0; i < pathPoints.length - 1; i += 1) {
      const p1 = pathPoints[i]!;
      const p2 = pathPoints[i + 1]!;
      const c1y = Math.round(p1.y + 0.55 * STEP_DELTA_Y);
      const c2y = Math.round(p2.y - 0.55 * STEP_DELTA_Y);
      const seg = `${i === 0 ? `M ${p1.x} ${p1.y}` : ''} C ${p1.x} ${c1y}, ${
        p2.x
      } ${c2y}, ${p2.x} ${p2.y} `;
      fullD += seg;

      const isP1Done =
        p1.isVivaGate
          ? openingVivaCompletedToday
          : Boolean(p1.node && completedNodeIds.includes(p1.node.id));
      if (isP1Done) {
        doneD += `${doneD === '' ? `M ${p1.x} ${p1.y}` : ''} C ${p1.x} ${c1y}, ${
          p2.x
        } ${c2y}, ${p2.x} ${p2.y} `;
      }
    }
    return { fullTrackSvgD: fullD.trim(), completedTrackSvgD: doneD.trim() };
  }, [completedNodeIds, openingVivaCompletedToday, pathPoints]);

  const totalHeight = Math.max(
    360,
    START_Y + pathPoints.length * STEP_DELTA_Y + 140
  );

  const selectedPopoverPoint = useMemo(
    () =>
      pathPoints.find((pt) => pt.stepIndex === activePopoverStepIndex) ?? null,
    [activePopoverStepIndex, pathPoints]
  );

  return (
    <View style={[styles.outerCenterWrap, { minHeight: totalHeight }]}>
      <View style={[styles.sCurveStage, { height: totalHeight }]}>
        {/* 1. BACKGROUND MATHEMATICAL CUBIC BÉZIER SVG TRACK */}
        {Platform.OS === 'web' && pathPoints.length > 1 ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {createElement(
              'svg',
              {
                width: CONTAINER_WIDTH,
                height: totalHeight,
                style: { position: 'absolute', top: 0, left: 0 },
              },
              createElement('path', {
                d: fullTrackSvgD,
                stroke: Colors.light.border,
                strokeWidth: 10,
                fill: 'none',
                strokeLinecap: 'round',
              }),
              completedTrackSvgD
                ? createElement('path', {
                    d: completedTrackSvgD,
                    stroke: Colors.light.secondary,
                    strokeWidth: 8,
                    fill: 'none',
                    strokeLinecap: 'round',
                  })
                : null
            )}
          </View>
        ) : null}

        {/* 2. STEPPING-STONE 3D PUSH CIRCLES (NODE 0 = VIVA GATE, NODES 1..N = LESSONS) */}
        {pathPoints.map((pt) => {
          const isDone = pt.isVivaGate
            ? openingVivaCompletedToday
            : Boolean(pt.node && completedNodeIds.includes(pt.node.id));
          const isCurrent = pt.stepIndex === currentActiveStepIndex;
          const isBoss =
            pt.isVivaGate ||
            pt.pkg?.modularNodeType === 'student_mindmap_builder' ||
            pt.pkg?.modularNodeType === 'irt_quiz_arena';
          const diameter = isBoss ? 74 : 62;
          const chestType = pt.pkg?.rewardChestAfterNode ?? 'none';
          const hasUnclaimedChest =
            chestType !== 'none' &&
            pt.node &&
            !claimedChestNodeIds.includes(pt.node.id);

          const iconName: keyof typeof Ionicons.glyphMap = pt.isVivaGate
            ? membershipTier === 'vip_voice'
              ? 'mic'
              : 'flash'
            : isDone
            ? 'checkmark-sharp'
            : (pt.node?.vectorIconName as keyof typeof Ionicons.glyphMap) ||
              'play';

          return (
            <View
              key={`step-${pt.stepIndex}`}
              style={[
                styles.nodeAbsoluteAnchor,
                {
                  left: pt.x - diameter / 2,
                  top: pt.y - diameter / 2,
                  width: diameter,
                },
              ]}
            >
              {/* Floating "START" Badge above Active Node */}
              {isCurrent ? (
                <View style={styles.floatingStartBadge}>
                  <ThemedText variant="caption" style={styles.startBadgeText}>
                    {pt.isVivaGate ? 'START VIVA' : 'START'}
                  </ThemedText>
                </View>
              ) : null}

              {/* Active Radar Pulse Ring */}
              {isCurrent ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.pulseRing,
                    {
                      left: -7,
                      top: -7,
                      width: diameter + 14,
                      height: diameter + 14,
                    },
                  ]}
                />
              ) : null}

              {/* 3D Tactile Circular Button */}
              <Pressable
                onPress={() => {
                  soundEngine.playClick();
                  setActivePopoverStepIndex((prev) =>
                    prev === pt.stepIndex ? null : pt.stepIndex
                  );
                }}
                style={({ pressed }) => [
                  styles.nodeCircleBase,
                  {
                    width: diameter,
                    height: diameter,
                  },
                  isDone
                    ? styles.nodeCircleDone
                    : isCurrent
                    ? isBoss
                      ? styles.nodeCircleBossActive
                      : styles.nodeCircleCurrent
                    : styles.nodeCircleLocked,
                  pressed && styles.nodeCirclePressed,
                ]}
              >
                <Ionicons
                  name={iconName}
                  size={isBoss ? 28 : 24}
                  color={
                    isDone || isCurrent
                      ? Colors.light.card
                      : Colors.light.textSubdued
                  }
                />

                {/* Corner Mystery Chest Indicator */}
                {hasUnclaimedChest ? (
                  <View style={styles.cornerChestBadge}>
                    <Ionicons
                      name="gift"
                      size={12}
                      color={Colors.light.textPrimary}
                    />
                  </View>
                ) : null}
              </Pressable>

              {/* Compact 1-Line Node Label */}
              <View style={styles.compactLabelWrap}>
                <ThemedText
                  variant="caption"
                  numberOfLines={1}
                  style={styles.compactNodeTitle}
                >
                  {pt.isVivaGate
                    ? membershipTier === 'vip_voice'
                      ? '10m Vapi Voice Viva'
                      : '10m Recall Gate'
                    : pt.node?.title ?? `Step ${pt.stepIndex}`}
                </ThemedText>
              </View>
            </View>
          );
        })}

        {/* Empty Clean-Slate Guidance Card when 0 Curriculum Nodes Exist Yet */}
        {nodes.length === 0 ? (
          <View style={styles.emptyCleanSlateCard}>
            <Ionicons
              name="sparkles-outline"
              size={22}
              color={Colors.light.primary}
            />
            <ThemedText variant="bodySemiBold">
              Fresh Clean Slate — 0 Curriculum Nodes Published Yet
            </ThemedText>
            <ThemedText variant="caption" style={styles.centeredMuted}>
              {emptyStateMessage ??
                'Open the Teacher Curriculum Studio to add your first Pre-Built Video, MCQ Arena, or Custom HTML Node!'}
            </ThemedText>
          </View>
        ) : null}

        {/* 3. ANCHORED 288PX TAP POPOVER CARD (CLAMPED HORIZONTALLY) */}
        {selectedPopoverPoint ? (
          <View
            style={[
              styles.popoverCard,
              {
                left: Math.max(
                  16,
                  Math.min(CONTAINER_WIDTH - 304, selectedPopoverPoint.x - 144)
                ),
                top: selectedPopoverPoint.y + 46,
              },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.eyebrowPill}>
                <ThemedText variant="caption" style={styles.eyebrowText}>
                  {selectedPopoverPoint.isVivaGate
                    ? membershipTier === 'vip_voice'
                      ? 'VIP VOICE GATE'
                      : 'REGULAR MCQ GATE'
                    : (
                        selectedPopoverPoint.pkg?.modularNodeType ??
                        'INTERACTIVE STEP'
                      )
                        .replace(/_/g, ' ')
                        .toUpperCase()}
                </ThemedText>
              </View>

              <View style={styles.xpSparklePill}>
                <Ionicons
                  name="flash"
                  size={13}
                  color={Colors.light.warning}
                />
                <ThemedText variant="caption" style={styles.xpPillText}>
                  +{selectedPopoverPoint.pkg?.xpReward ?? 40} XP (
                  {selectedPopoverPoint.pkg?.xpMultiplierLabel ?? '2x'})
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="bodySemiBold">
              {selectedPopoverPoint.isVivaGate
                ? membershipTier === 'vip_voice'
                  ? 'Mandatory 10-Min Vapi AI Voice Viva'
                  : 'Mandatory 10-Min Shuffled Recall Gate'
                : selectedPopoverPoint.node?.title}
            </ThemedText>

            <ThemedText
              variant="caption"
              numberOfLines={2}
              style={styles.popoverSubtitle}
            >
              {selectedPopoverPoint.isVivaGate
                ? 'Verifies yesterday’s lessons, rollover items, and due FSRS concepts.'
                : selectedPopoverPoint.pkg?.coachPopoverTip ??
                  selectedPopoverPoint.node?.subtitle}
            </ThemedText>

            <View style={styles.rowCenter}>
              <Ionicons
                name="time-outline"
                size={14}
                color={Colors.light.textSecondary}
              />
              <ThemedText variant="caption" style={styles.popoverSubtitle}>
                {selectedPopoverPoint.isVivaGate
                  ? '10 min daily verification gate'
                  : `${
                      selectedPopoverPoint.pkg?.estimatedMinutes ??
                      selectedPopoverPoint.node?.estimatedMinutes ??
                      10
                    } min interactive session`}
              </ThemedText>
            </View>

            <Pressable
              onPress={() => {
                soundEngine.playClick();
                const pt = selectedPopoverPoint;
                setActivePopoverStepIndex(null);
                if (pt.isVivaGate) {
                  onStartOpeningViva();
                } else if (pt.node) {
                  onStartNode(pt.node);
                }
              }}
              style={({ pressed }) => [
                styles.popoverStartBtn,
                pressed && styles.nodeCirclePressed,
              ]}
            >
              <ThemedText variant="bodySemiBold" style={styles.startBtnText}>
                {selectedPopoverPoint.isVivaGate
                  ? openingVivaCompletedToday
                    ? 'Review Daily Viva'
                    : 'Start 10-Min Gate'
                  : selectedPopoverPoint.node &&
                    completedNodeIds.includes(selectedPopoverPoint.node.id)
                  ? 'Review Lesson'
                  : 'Start Lesson'}
              </ThemedText>
            </Pressable>

            {/* Claimable Mystery Chest Button Inside Popover */}
            {selectedPopoverPoint.node &&
            selectedPopoverPoint.pkg &&
            selectedPopoverPoint.pkg.rewardChestAfterNode !== 'none' &&
            !claimedChestNodeIds.includes(selectedPopoverPoint.node.id) &&
            onClaimChest ? (
              <Pressable
                onPress={() => {
                  soundEngine.playSuccess();
                  onClaimChest(
                    selectedPopoverPoint.node!.id,
                    selectedPopoverPoint.pkg!.rewardChestAfterNode
                  );
                  setActivePopoverStepIndex(null);
                }}
                style={styles.popoverChestBtn}
              >
                <Ionicons
                  name="gift"
                  size={15}
                  color={Colors.light.textPrimary}
                />
                <ThemedText variant="caption" style={styles.chestBtnText}>
                  Claim{' '}
                  {selectedPopoverPoint.pkg.rewardChestAfterNode.replace(
                    /_/g,
                    ' '
                  )}
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerCenterWrap: {
    width: '100%',
    alignItems: 'center',
  },
  sCurveStage: {
    width: CONTAINER_WIDTH,
    maxWidth: '100%',
    position: 'relative',
  },
  nodeAbsoluteAnchor: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 20,
  },
  floatingStartBadge: {
    position: 'absolute',
    top: -32,
    backgroundColor: Colors.light.textPrimary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    zIndex: 30,
  },
  startBadgeText: {
    color: Colors.light.card,
    fontWeight: '900',
    fontSize: 10,
  },
  pulseRing: {
    position: 'absolute',
    borderRadius: Radii.pill,
    borderWidth: 3,
    borderColor: Colors.light.primary,
    opacity: 0.45,
  },
  nodeCircleBase: {
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderBottomWidth: 6,
  },
  nodeCircleDone: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondaryBevel,
  },
  nodeCircleCurrent: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primaryBevel,
  },
  nodeCircleBossActive: {
    backgroundColor: Colors.light.warning,
    borderColor: Colors.light.warningBevel,
  },
  nodeCircleLocked: {
    backgroundColor: Colors.light.border,
    borderColor: Colors.light.borderStrong,
  },
  nodeCirclePressed: {
    transform: [{ translateY: 3 }],
    borderBottomWidth: 2,
  },
  cornerChestBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.warning,
    borderWidth: 2,
    borderColor: Colors.light.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactLabelWrap: {
    marginTop: 6,
    width: 150,
    alignItems: 'center',
  },
  compactNodeTitle: {
    fontWeight: '700',
    color: Colors.light.textPrimary,
    fontSize: 11,
    textAlign: 'center',
  },
  emptyCleanSlateCard: {
    marginTop: 155,
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
    borderRadius: Radii.xl,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.border,
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  centeredMuted: {
    textAlign: 'center',
    color: Colors.light.textSecondary,
  },
  popoverCard: {
    position: 'absolute',
    width: 288,
    padding: Spacing.md,
    borderRadius: Radii.xl,
    backgroundColor: Colors.light.card,
    borderWidth: 2,
    borderColor: Colors.light.border,
    zIndex: 60,
    gap: Spacing.xs,
    ...Shadows.md,
  },
  eyebrowPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  eyebrowText: {
    color: Colors.light.primary,
    fontWeight: '800',
    fontSize: 10,
  },
  xpSparklePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 3,
  },
  xpPillText: {
    color: Colors.light.textPrimary,
    fontWeight: '800',
    fontSize: 11,
  },
  popoverSubtitle: {
    color: Colors.light.textSecondary,
    fontSize: 12,
  },
  popoverStartBtn: {
    marginTop: 4,
    width: '100%',
    paddingVertical: 11,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 4,
    borderBottomColor: Colors.light.primaryBevel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: {
    color: Colors.light.card,
    fontWeight: '800',
  },
  popoverChestBtn: {
    marginTop: 4,
    width: '100%',
    flexDirection: 'row',
    paddingVertical: 9,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.warning,
    borderBottomWidth: 3,
    borderBottomColor: Colors.light.warningBevel,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chestBtnText: {
    color: Colors.light.textPrimary,
    fontWeight: '800',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
