import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  ChapterFullStages,
  fetchChapterFullStages,
  fetchStudentChapterStageProgress,
  fetchStudentPrerequisiteChecks,
  StudentChapterStageProgressData,
} from '@/lib/api/curriculum';

type NodeStatus = 'completed' | 'current' | 'locked';

interface SteppingStoneNode {
  id: string;
  stageNumber: number;
  stageTitle: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  badge?: string;
  badgeColor?: string;
  status: NodeStatus;
  route: string;
  alignment: 'center' | 'left' | 'right';
}

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

export default function StudentCurriculumRoadmapScreen() {
  const router = useRouter();
  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [progress, setProgress] = useState<StudentChapterStageProgressData | null>(null);
  const [checkedPrereqs, setCheckedPrereqs] = useState<string[]>([]);
  const [devUnlockAll, setDevUnlockAll] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    try {
      const [fullStages, studentProgress, prereqChecks] = await Promise.all([
        fetchChapterFullStages(DEFAULT_CHAPTER_ID),
        fetchStudentChapterStageProgress(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID),
        fetchStudentPrerequisiteChecks(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID),
      ]);
      setStagesData(fullStages);
      setProgress(studentProgress);
      setCheckedPrereqs(prereqChecks);
    } catch (err) {
      console.warn('[StudentCurriculum] Load error:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compute node statuses
  const computeNodes = (): SteppingStoneNode[] => {
    if (!stagesData || !progress) return [];

    const completedUnits = new Set(progress.completed_unit_ids);
    const prereqsTotal = stagesData.stage1.prerequisites.length;
    const prereqsKnown = checkedPrereqs.length;
    const isPrereqDone = (prereqsTotal > 0 && prereqsKnown >= prereqsTotal) || completedUnits.has('prereq-check');
    const isStage1Done = progress.stage_1_scoping_completed || completedUnits.has('scoping-done');

    // Stage 1 nodes
    const node1_1_status: NodeStatus = devUnlockAll
      ? (isPrereqDone ? 'completed' : 'current')
      : isPrereqDone ? 'completed' : 'current';

    const node1_2_status: NodeStatus = devUnlockAll
      ? (isStage1Done ? 'completed' : 'current')
      : isStage1Done
      ? 'completed'
      : node1_1_status === 'completed'
      ? 'current'
      : 'locked';

    // Stage 2 nodes (Concepts + Cumulative Integration Quiz)
    const isStage2Unlocked = devUnlockAll || isStage1Done;

    const c1_done = completedUnits.has('concept-laws-1');
    const c1_status: NodeStatus = devUnlockAll
      ? (c1_done ? 'completed' : 'current')
      : isStage2Unlocked
      ? (c1_done ? 'completed' : 'current')
      : 'locked';

    const c2_done = completedUnits.has('concept-laws-2');
    const c2_status: NodeStatus = devUnlockAll
      ? (c2_done ? 'completed' : 'current')
      : c1_status === 'completed'
      ? (c2_done ? 'completed' : 'current')
      : 'locked';

    const cumulQuestionsCount = stagesData.stage2.cumulativeQuizQuestions?.length || 0;
    const isCumulEmpty = cumulQuestionsCount === 0;

    const cumul_done = completedUnits.has('cumul-milestone-2') || isCumulEmpty;
    const cumul_status: NodeStatus = devUnlockAll
      ? (cumul_done ? 'completed' : 'current')
      : isCumulEmpty
      ? 'completed'
      : c2_status === 'completed'
      ? (cumul_done ? 'completed' : 'current')
      : 'locked';

    const c3_done = completedUnits.has('concept-laws-3');
    const c3_status: NodeStatus = devUnlockAll
      ? (c3_done ? 'completed' : 'current')
      : (cumul_status === 'completed' || isCumulEmpty)
      ? (c3_done ? 'completed' : 'current')
      : 'locked';

    const isStage2Done = progress.stage_2_concepts_completed || (c1_done && c2_done && cumul_done && c3_done);

    // Stage 3 nodes (Procedures)
    const isStage3Unlocked = devUnlockAll || isStage2Done;

    const p1_done = completedUnits.has('proc-laws-1');
    const p1_status: NodeStatus = devUnlockAll
      ? (p1_done ? 'completed' : 'current')
      : isStage3Unlocked
      ? (p1_done ? 'completed' : 'current')
      : 'locked';

    const p2_done = completedUnits.has('proc-laws-2');
    const p2_status: NodeStatus = devUnlockAll
      ? (p2_done ? 'completed' : 'current')
      : p1_status === 'completed'
      ? (p2_done ? 'completed' : 'current')
      : 'locked';

    const isStage3Done = progress.stage_3_procedures_completed || (p1_done && p2_done);

    // Stage 4 node (Analogies)
    const isStage4Unlocked = devUnlockAll || isStage3Done;
    const a1_done = progress.stage_4_analogies_completed || completedUnits.has('analogy-laws-1');
    const a1_status: NodeStatus = devUnlockAll
      ? (a1_done ? 'completed' : 'current')
      : isStage4Unlocked
      ? (a1_done ? 'completed' : 'current')
      : 'locked';

    // Stage 5 node (Evidence & Reference)
    const isStage5Unlocked = devUnlockAll || a1_done;
    const ev_done = progress.stage_5_evidence_completed || completedUnits.has('evidence-drill-done');
    const ev_status: NodeStatus = devUnlockAll
      ? (ev_done ? 'completed' : 'current')
      : isStage5Unlocked
      ? (ev_done ? 'completed' : 'current')
      : 'locked';

    return [
      // Stage 1
      {
        id: 'node-1-1',
        stageNumber: 1,
        stageTitle: 'Stage 1: Prerequisites & Chapter Scoping',
        title: 'Prerequisite Check',
        subtitle: `${prereqsKnown}/${prereqsTotal} Key Foundations Known`,
        icon: 'checkbox-outline',
        status: node1_1_status,
        route: '/(student)/curriculum/prereq-scoping?step=1',
        alignment: 'center',
      },
      {
        id: 'node-1-2',
        stageNumber: 1,
        stageTitle: 'Stage 1: Prerequisites & Chapter Scoping',
        title: 'Full Chapter Scoping',
        subtitle: '7–10m Big-Picture Visual Map',
        icon: 'map-outline',
        status: node1_2_status,
        route: '/(student)/curriculum/prereq-scoping?step=2',
        alignment: 'right',
      },

      // Stage 2
      {
        id: 'node-2-1',
        stageNumber: 2,
        stageTitle: 'Stage 2: Concepts & Cumulative Integration',
        title: "Concept 1: Newton's First Law",
        subtitle: 'Inertia & Reference Frames',
        icon: 'play-circle-outline',
        status: c1_status,
        route: '/(student)/curriculum/lesson-unit?unitId=concept-laws-1&type=concept',
        alignment: 'center',
      },
      {
        id: 'node-2-2',
        stageNumber: 2,
        stageTitle: 'Stage 2: Concepts & Cumulative Integration',
        title: "Concept 2: Newton's Second Law",
        subtitle: 'F = ma, Momentum & Impulse',
        icon: 'play-circle-outline',
        status: c2_status,
        route: '/(student)/curriculum/lesson-unit?unitId=concept-laws-2&type=concept',
        alignment: 'left',
      },
      {
        id: 'node-2-milestone',
        stageNumber: 2,
        stageTitle: 'Stage 2: Concepts & Cumulative Integration',
        title: 'Cumulative Integration Quiz',
        subtitle: isCumulEmpty
          ? 'No integration questions added yet — Auto-Unlocked'
          : 'Gate: Concepts 1 + 2 Combined',
        icon: isCumulEmpty ? 'checkmark-circle-outline' : 'ribbon-outline',
        badge: isCumulEmpty ? 'Auto-Unlocked' : 'Integration Gate',
        badgeColor: isCumulEmpty ? Colors.light.success : Colors.light.secondary,
        status: cumul_status,
        route: isCumulEmpty ? '' : '/(student)/curriculum/integration-quiz?chapterId=chap-laws-of-motion&targetOrder=2',
        alignment: 'center',
      },
      {
        id: 'node-2-3',
        stageNumber: 2,
        stageTitle: 'Stage 2: Concepts & Cumulative Integration',
        title: "Concept 3: Newton's Third Law",
        subtitle: 'Action-Reaction Pairs & Internal Forces',
        icon: 'play-circle-outline',
        status: c3_status,
        route: '/(student)/curriculum/lesson-unit?unitId=concept-laws-3&type=concept',
        alignment: 'right',
      },

      // Stage 3
      {
        id: 'node-3-1',
        stageNumber: 3,
        stageTitle: 'Stage 3: Procedures (Problem-Solving Recipes)',
        title: 'Procedure 1: Free-Body Diagrams (FBD)',
        subtitle: '3-Step System Isolation & Axis Alignment',
        icon: 'construct-outline',
        status: p1_status,
        route: '/(student)/curriculum/lesson-unit?unitId=proc-laws-1&type=procedure',
        alignment: 'left',
      },
      {
        id: 'node-3-2',
        stageNumber: 3,
        stageTitle: 'Stage 3: Procedures (Problem-Solving Recipes)',
        title: 'Procedure 2: Inclined Plane Numericals',
        subtitle: 'Parallel vs Perpendicular Normal Force Decomposition',
        icon: 'construct-outline',
        status: p2_status,
        route: '/(student)/curriculum/lesson-unit?unitId=proc-laws-2&type=procedure',
        alignment: 'center',
      },

      // Stage 4
      {
        id: 'node-4-1',
        stageNumber: 4,
        stageTitle: 'Stage 4: Analogies (Connect What You Know)',
        title: 'Cross-Chapter Pathway Connections',
        subtitle: 'Fluid Dynamics & Pulley Tension Analogies',
        icon: 'git-compare-outline',
        badge: 'Visual Synthesis · No Quiz',
        badgeColor: Colors.light.secondary,
        status: a1_status,
        route: '/(student)/curriculum/analogies?chapterId=chap-laws-of-motion',
        alignment: 'center',
      },

      // Stage 5
      {
        id: 'node-5-1',
        stageNumber: 5,
        stageTitle: 'Stage 5: Evidence & Reference (Anki/FSRS Vault)',
        title: 'High-Yield Facts & Reference Drill',
        subtitle: 'G-forces, Friction Coefficients & Units',
        icon: 'flash-outline',
        badge: '100% Accuracy Loop + Auto-FSRS',
        badgeColor: Colors.light.success,
        status: ev_status,
        route: '/(student)/curriculum/evidence-drill?chapterId=chap-laws-of-motion',
        alignment: 'center',
      },
    ];
  };

  const nodes = computeNodes();

  const handleNodePress = (node: SteppingStoneNode) => {
    if (node.status === 'locked' && !devUnlockAll) return;
    router.push(node.route as any);
  };

  // Group nodes by stage for Duolingo-style stage banners
  const stageGroups: Array<{
    stageNumber: number;
    title: string;
    description: string;
    badgeText: string;
    isComplete: boolean;
    nodes: SteppingStoneNode[];
  }> = [
    {
      stageNumber: 1,
      title: 'Stage 1: Prerequisites & Scoping',
      description: 'Check your foundation and preview the entire chapter map.',
      badgeText: 'Before Class',
      isComplete: nodes.filter((n) => n.stageNumber === 1).every((n) => n.status === 'completed'),
      nodes: nodes.filter((n) => n.stageNumber === 1),
    },
    {
      stageNumber: 2,
      title: 'Stage 2: Concepts & Cumulative Integration',
      description: '4-step stepping stones + cumulative milestone gates after each concept.',
      badgeText: 'Core Theory',
      isComplete: nodes.filter((n) => n.stageNumber === 2).every((n) => n.status === 'completed'),
      nodes: nodes.filter((n) => n.stageNumber === 2),
    },
    {
      stageNumber: 3,
      title: 'Stage 3: Procedures & Problem Recipes',
      description: 'Systematic calculation recipes: FBD isolation & plane decomposition.',
      badgeText: 'Problem Solving',
      isComplete: nodes.filter((n) => n.stageNumber === 3).every((n) => n.status === 'completed'),
      nodes: nodes.filter((n) => n.stageNumber === 3),
    },
    {
      stageNumber: 4,
      title: 'Stage 4: Analogies & Pathway Connections',
      description: 'Connect new physics laws to familiar concepts. Zero testing.',
      badgeText: 'Visual Synthesis',
      isComplete: nodes.filter((n) => n.stageNumber === 4).every((n) => n.status === 'completed'),
      nodes: nodes.filter((n) => n.stageNumber === 4),
    },
    {
      stageNumber: 5,
      title: 'Stage 5: Evidence & Reference Drill',
      description: '100% mastery loop drill + automatic enrollment into FSRS spaced reviews.',
      badgeText: 'Anki/FSRS Vault',
      isComplete: nodes.filter((n) => n.stageNumber === 5).every((n) => n.status === 'completed'),
      nodes: nodes.filter((n) => n.stageNumber === 5),
    },
  ];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: Spacing.md }}>
          Loading 5-Stage Chapter Path...
        </ThemedText>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={loadData} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={styles.subjectRow}>
              <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                PHYSICS • CHAPTER 4
              </ThemedText>
            </View>
            <ThemedText variant="screenTitle" style={styles.title}>
              Laws of Motion
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              5-Stage Sequential Chapter Path (Flow A)
            </ThemedText>
          </View>

          {/* Dev Unlock Toggle */}
          <View style={styles.devToggleBox}>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontSize: 11 }}>
              Dev: Unlock All
            </ThemedText>
            <Switch
              value={devUnlockAll}
              onValueChange={setDevUnlockAll}
              trackColor={{ false: Colors.light.border, true: Colors.light.secondary }}
            />
          </View>
        </View>

        {/* 5-Stage Stepping Stones Path */}
        {stageGroups.map((group, groupIdx) => (
          <View key={group.stageNumber} style={styles.stageSection}>
            {/* Stage Banner */}
            <Card style={styles.stageBanner}>
              <View style={styles.stageBannerHeader}>
                <View style={styles.stageBadge}>
                  <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                    {group.badgeText}
                  </ThemedText>
                </View>
                {group.isComplete && (
                  <View style={styles.completedPill}>
                    <Ionicons name="checkmark-circle" size={14} color={Colors.light.success} style={{ marginRight: 4 }} />
                    <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '600' }}>
                      Stage Complete
                    </ThemedText>
                  </View>
                )}
              </View>
              <ThemedText variant="sectionHeader" style={{ marginTop: 4 }}>
                {group.title}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                {group.description}
              </ThemedText>
            </Card>

            {/* Stepping Stone Nodes in this stage */}
            <View style={styles.stonesContainer}>
              {group.nodes.map((node, nodeIdx) => {
                const isCompleted = node.status === 'completed';
                const isCurrent = node.status === 'current';
                const isLocked = node.status === 'locked';

                const stoneAlignmentStyle =
                  node.alignment === 'left'
                    ? styles.stoneAlignLeft
                    : node.alignment === 'right'
                    ? styles.stoneAlignRight
                    : styles.stoneAlignMiddle;

                return (
                  <View key={node.id} style={[styles.stoneWrapper, stoneAlignmentStyle]}>
                    {/* Connecting line to next stone */}
                    {nodeIdx < group.nodes.length - 1 && (
                      <View
                        style={[
                          styles.connectingLine,
                          isCompleted ? styles.connectingLineCompleted : styles.connectingLineLocked,
                        ]}
                      />
                    )}

                    {/* Stepping Stone Button */}
                    <Pressable
                      disabled={isLocked && !devUnlockAll}
                      onPress={() => handleNodePress(node)}
                      style={({ pressed }) => [
                        styles.stoneButton,
                        isCompleted && styles.stoneCompleted,
                        isCurrent && styles.stoneCurrent,
                        isLocked && styles.stoneLocked,
                        pressed && { opacity: 0.85, transform: [{ scale: 0.96 }] },
                      ]}
                    >
                      {isCompleted ? (
                        <Ionicons name="checkmark-sharp" size={32} color={Colors.light.textInverse} />
                      ) : isCurrent ? (
                        <Ionicons name={node.icon} size={28} color={Colors.light.textInverse} />
                      ) : (
                        <Ionicons name="lock-closed" size={24} color={Colors.light.textSubdued} />
                      )}

                      {/* Pulsing ring indicator for current node */}
                      {isCurrent && <View style={styles.currentPulseRing} />}
                    </Pressable>

                    {/* Node Metadata Card */}
                    <Pressable
                      disabled={isLocked && !devUnlockAll}
                      onPress={() => handleNodePress(node)}
                      style={[
                        styles.nodeLabelCard,
                        isCurrent && styles.nodeLabelCardCurrent,
                        isCompleted && styles.nodeLabelCardCompleted,
                      ]}
                    >
                      {node.badge && (
                        <View style={[styles.nodeSpecialBadge, { backgroundColor: node.badgeColor || Colors.light.primary }]}>
                          <ThemedText variant="caption" color={Colors.light.textInverse} style={{ fontWeight: '700', fontSize: 11 }}>
                            {node.badge}
                          </ThemedText>
                        </View>
                      )}
                      <ThemedText
                        variant="bodySemiBold"
                        color={isLocked ? Colors.light.textSubdued : Colors.light.textPrimary}
                        numberOfLines={1}
                      >
                        {node.title}
                      </ThemedText>
                      <ThemedText
                        variant="caption"
                        color={isLocked ? Colors.light.borderStrong : Colors.light.textSecondary}
                        numberOfLines={1}
                        style={{ marginTop: 2 }}
                      >
                        {node.subtitle}
                      </ThemedText>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            {/* Stage divider line if not last stage */}
            {groupIdx < stageGroups.length - 1 && (
              <View style={styles.stageDividerLine} />
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  subjectRow: {
    marginBottom: 4,
  },
  title: {
    color: Colors.light.primary,
    marginBottom: 2,
  },
  devToggleBox: {
    alignItems: 'center',
    padding: Spacing.xs,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  stageSection: {
    marginBottom: Spacing.lg,
  },
  stageBanner: {
    padding: Spacing.md,
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.primary,
    borderWidth: 1,
    borderRadius: Radii.md,
    marginBottom: Spacing.lg,
  },
  stageBannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stageBadge: {
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  stonesContainer: {
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
  },
  stoneWrapper: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    width: '100%',
    position: 'relative',
  },
  stoneAlignMiddle: {
    alignItems: 'center',
  },
  stoneAlignLeft: {
    alignItems: 'flex-start',
    paddingLeft: Spacing.xl,
  },
  stoneAlignRight: {
    alignItems: 'flex-end',
    paddingRight: Spacing.xl,
  },
  connectingLine: {
    position: 'absolute',
    top: 64,
    width: 4,
    height: 48,
    zIndex: 0,
  },
  connectingLineCompleted: {
    backgroundColor: Colors.light.success,
  },
  connectingLineLocked: {
    backgroundColor: Colors.light.border,
  },
  stoneButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    ...Shadows.md,
  },
  stoneCompleted: {
    backgroundColor: Colors.light.success,
    borderColor: Colors.light.success,
    borderWidth: 3,
  },
  stoneCurrent: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.secondary,
    borderWidth: 3,
  },
  stoneLocked: {
    backgroundColor: Colors.light.border,
    borderColor: Colors.light.borderStrong,
    borderWidth: 2,
  },
  currentPulseRing: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    opacity: 0.6,
  },
  nodeLabelCard: {
    marginTop: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    maxWidth: 240,
    ...Shadows.sm,
  },
  nodeLabelCardCurrent: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  nodeLabelCardCompleted: {
    borderColor: Colors.light.success,
  },
  nodeSpecialBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 1,
    borderRadius: Radii.pill,
    marginBottom: 4,
  },
  stageDividerLine: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.lg,
  },
});
