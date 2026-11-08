// File: app/(student)/curriculum/lesson-unit.tsx
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { soundEngine } from '@/lib/audio/sound-engine';
import {
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  parseSingleNodeMarkdownIntoLegoBlocks,
} from '@/lib/parsers/obsidian-markdown-compiler';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { SandboxedNodeHtmlViewer } from '@/components/media/SandboxedNodeHtmlViewer';

export default function BrilliantSingleViewportLessonRunnerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    unitId?: string;
    unitTitle?: string;
  }>();
  const liveStore = useSolvmateLiveStore();

  const activeStudentId = 'demo-student-aarav';
  const activeStudent = liveStore.studentsById[activeStudentId];
  const nodeId = params.unitId ?? 'node-1';
  const nodeTitle = params.unitTitle ?? 'Interactive Lesson';

  const nodePackage = useMemo(() => {
    const stored = liveStore.nodePackagesById?.[nodeId];
    if (stored) return stored;
    return parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      nodeId,
      nodeTitle
    );
  }, [liveStore.nodePackagesById, nodeId, nodeTitle]);

  // Segmented Progress Bar State driven by HTML `blockIndexChanged`
  const [currentBlockIndex, setCurrentBlockIndex] = useState<number>(0);
  const [totalBlocks, setTotalBlocks] = useState<number>(4);

  // 3-Stage Socratic Tutor Drawer State
  const [tutorDrawerOpen, setTutorDrawerOpen] = useState<boolean>(false);
  const [socraticStage, setSocraticStage] = useState<1 | 2 | 3>(1);

  // End-of-Lesson Celebration Modal State
  const [celebrationVisible, setCelebrationVisible] = useState<boolean>(false);
  const [earnedXpThisLesson, setEarnedXpThisLesson] = useState<number>(
    nodePackage.xpReward ?? 40
  );

  const [isMuted, setIsMuted] = useState<boolean>(soundEngine.isMuted());

  const segmentIndices = useMemo(
    () => Array.from({ length: Math.max(1, totalBlocks) }, (_, i) => i),
    [totalBlocks]
  );

  const handleCompleteNode = (xpFromHtml: number) => {
    const finalXp = xpFromHtml || nodePackage.xpReward || 40;
    setEarnedXpThisLesson(finalXp);
    liveStore.actions.markSteppingStoneCompleted(activeStudentId, nodeId);
    soundEngine.playFanfare();
    setCelebrationVisible(true);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* ================================================================= */}
      {/* 1. BRILLIANT 56PX STICKY LESSON HEADER BAR                        */}
      {/* ================================================================= */}
      <View style={styles.lessonHeader56}>
        {/* Left: 36x36 Exit 'X' Button */}
        <Pressable
          onPress={() => {
            soundEngine.playClick();
            router.back();
          }}
          style={styles.exitCircleBtn}
        >
          <Ionicons name="close" size={20} color={Colors.light.textPrimary} />
        </Pressable>

        {/* Center: Discrete Segmented Progress Bar (Emerald / Amber / Slate) */}
        <View style={styles.segmentedBarWrap}>
          {segmentIndices.map((segIdx) => {
            const isPast = segIdx < currentBlockIndex;
            const isCurrent = segIdx === currentBlockIndex;
            return (
              <View
                key={segIdx}
                style={[
                  styles.segmentPill,
                  isPast
                    ? styles.segmentPastEmerald
                    : isCurrent
                    ? styles.segmentCurrentAmber
                    : styles.segmentFutureSlate,
                ]}
              />
            );
          })}
        </View>

        {/* Right: AI Tutor Drawer Trigger + Audio Mute + Streak */}
        <View style={styles.rowCenter}>
          <Pressable
            onPress={() => {
              soundEngine.playSwitch();
              setTutorDrawerOpen((prev) => !prev);
            }}
            style={styles.aiTutorPillBtn}
          >
            <Ionicons
              name="sparkles-outline"
              size={14}
              color={Colors.light.primary}
            />
            <ThemedText variant="caption" style={styles.primaryBold}>
              AI Tutor
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setIsMuted(soundEngine.toggleMute())}
            style={styles.exitCircleBtn}
          >
            <Ionicons
              name={isMuted ? 'volume-mute-outline' : 'volume-high-outline'}
              size={16}
              color={Colors.light.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      {/* ================================================================= */}
      {/* 2. MAIN LESSON VIEWPORT + RESPONSIVE 3-STAGE SOCRATIC SIDEBAR     */}
      {/* ================================================================= */}
      <View style={styles.mainSplitArea}>
        <View style={styles.viewportCol}>
          <SandboxedNodeHtmlViewer
            height={680}
            nodeTitle={nodePackage.title}
            currentBlockIndex={currentBlockIndex}
            onBlockIndexChangedFromHtml={({
              currentBlockIndex: curIdx,
              totalBlocks: tot,
            }: {
              currentBlockIndex: number;
              totalBlocks: number;
            }) => {
              setCurrentBlockIndex(curIdx);
              setTotalBlocks(tot);
            }}
            onCareerPulseFromHtml={(stream) => {
              liveStore.actions.recordCareerPulseChoice(
                activeStudentId,
                stream
              );
            }}
            onCloseLessonFromHtml={() => router.back()}
            onCompleteNodeFromHtml={handleCompleteNode}
            onMindMapSubmissionFromHtml={(mm) => {
              liveStore.actions.recordStudentMindMapSubmission(
                activeStudentId,
                mm
              );
            }}
            onQuizAttemptFromHtml={(q) => {
              liveStore.actions.recordStudentMicroTelemetryEvent({
                studentId: activeStudentId,
                dayOfWeekLabel: 'Sun',
                eventType: 'question_attempt',
                conceptId: nodePackage.title,
                questionId: q.questionTitle,
                selectedOptionKey: q.selectedOption,
                succeeded: q.succeeded,
                responseLatencySec: q.latencySeconds,
                assistedInCycle: tutorDrawerOpen,
                triggeredWeaknessId: q.triggeredWeaknessId,
                modalityUsed: 'VISUAL_GEOMETRIC',
                notesSummary: `${q.questionTitle}: ${
                  q.succeeded ? 'PASS' : 'FAIL -> FSRS'
                }`,
              });
            }}
            onVideoDiagnosticFromHtml={(diag) => {
              liveStore.actions.recordVideoDiagnosticSummary(
                activeStudentId,
                diag
              );
            }}
            rawHtmlOrMarkdown={
              nodePackage.customHtmlDocument ??
              DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
            }
          />
        </View>

        {/* 3-STAGE PROGRESSIVE SOCRATIC TUTOR DRAWER */}
        {tutorDrawerOpen ? (
          <View style={styles.socraticSidebar}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Ionicons
                  name="sparkles"
                  size={18}
                  color={Colors.light.primary}
                />
                <ThemedText variant="bodySemiBold">
                  3-Stage Socratic Intuition
                </ThemedText>
              </View>
              <Pressable onPress={() => setTutorDrawerOpen(false)}>
                <Ionicons
                  name="close-circle"
                  size={22}
                  color={Colors.light.textSecondary}
                />
              </Pressable>
            </View>

            {/* Stage Selector Pills */}
            <View style={styles.rowCenter}>
              {([1, 2, 3] as const).map((st) => (
                <Pressable
                  key={st}
                  onPress={() => {
                    soundEngine.playSwitch();
                    setSocraticStage(st);
                  }}
                  style={[
                    styles.stageTabPill,
                    socraticStage === st && styles.stageTabPillActive,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={
                      socraticStage === st ? styles.cardBold : styles.primaryBold
                    }
                  >
                    Stage {st}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            {socraticStage === 1 ? (
              <Card style={styles.clueBoxCard}>
                <ThemedText variant="caption" style={styles.primaryBold}>
                  STAGE 1 • OBSERVATION & PREMISES
                </ThemedText>
                <ThemedText variant="body">
                  Focus on the core relationships in "{nodePackage.title}".
                  Connected concepts:{' '}
                  {nodePackage.wikiLinks.length > 0
                    ? nodePackage.wikiLinks.map((w) => `[[${w}]]`).join(', ')
                    : 'Core Axiom'}
                  .
                </ThemedText>
              </Card>
            ) : socraticStage === 2 ? (
              <Card style={styles.clueBoxCard}>
                <ThemedText variant="caption" style={styles.primaryBold}>
                  STAGE 2 • COUNTERFACTUAL THOUGHT EXPERIMENT
                </ThemedText>
                <ThemedText variant="body">
                  Ask yourself: What happens at the extreme boundary (e.g., if
                  the variable drops to zero or doubles)? Which option immediately
                  violates that boundary test?
                </ThemedText>
              </Card>
            ) : (
              <Card style={styles.clueBoxCard}>
                <ThemedText variant="caption" style={styles.secondaryBold}>
                  STAGE 3 • DEEP SYNTHESIS & COACH RULE
                </ThemedText>
                <ThemedText variant="body">
                  {nodePackage.coachPopoverTip}
                </ThemedText>
              </Card>
            )}
          </View>
        ) : null}
      </View>

      {/* ================================================================= */}
      {/* 3. END-OF-LESSON CELEBRATION MODAL (`LessonCelebrationModal`)     */}
      {/* ================================================================= */}
      <Modal visible={celebrationVisible} transparent animationType="fade">
        <View style={styles.celebrationBackdrop}>
          <Card style={styles.celebrationCard}>
            <View style={styles.trophyCircle}>
              <Ionicons name="trophy" size={36} color={Colors.light.card} />
            </View>

            <ThemedText variant="screenTitle">Lesson Complete!</ThemedText>
            <ThemedText variant="body" style={styles.mutedCenter}>
              You mastered "{nodePackage.title}" and strengthened your long-term
              FSRS memory network.
            </ThemedText>

            <View style={styles.celebrationStatsRow}>
              <View style={styles.statBox}>
                <Ionicons
                  name="flash"
                  size={20}
                  color={Colors.light.secondary}
                />
                <ThemedText variant="sectionHeader" style={styles.secondaryBold}>
                  +{earnedXpThisLesson} XP
                </ThemedText>
                <ThemedText variant="caption" style={styles.mutedCenter}>
                  Earned ({nodePackage.xpMultiplierLabel})
                </ThemedText>
              </View>

              <View style={styles.statBox}>
                <Ionicons
                  name="flame"
                  size={20}
                  color={Colors.light.warning}
                />
                <ThemedText variant="sectionHeader">
                  {activeStudent?.streakDays ?? 1} Days
                </ThemedText>
                <ThemedText variant="caption" style={styles.mutedCenter}>
                  Active Streak
                </ThemedText>
              </View>
            </View>

            <Button
              variant="secondary"
              title="Continue to Stepping-Stone Path →"
              onPress={() => {
                setCelebrationVisible(false);
                router.replace('/(student)/study');
              }}
            />
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  lessonHeader56: {
    height: 56,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  exitCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedBarWrap: {
    flex: 1,
    maxWidth: 448,
    height: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  segmentPill: {
    flex: 1,
    height: 8,
    borderRadius: Radii.pill,
  },
  segmentPastEmerald: {
    backgroundColor: Colors.light.secondary,
  },
  segmentCurrentAmber: {
    backgroundColor: Colors.light.warning,
  },
  segmentFutureSlate: {
    backgroundColor: Colors.light.border,
  },
  aiTutorPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  mainSplitArea: {
    flex: 1,
    flexDirection: 'row',
  },
  viewportCol: {
    flex: 1,
    padding: Spacing.sm,
  },
  socraticSidebar: {
    width: 340,
    backgroundColor: Colors.light.card,
    borderLeftWidth: 1,
    borderLeftColor: Colors.light.border,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  stageTabPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
  },
  stageTabPillActive: {
    backgroundColor: Colors.light.primary,
  },
  clueBoxCard: {
    padding: Spacing.md,
    backgroundColor: Colors.light.warningBg,
    gap: 6,
  },
  celebrationBackdrop: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  celebrationCard: {
    maxWidth: 420,
    width: '100%',
    padding: Spacing.xl,
    borderRadius: Radii.xl,
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.md,
  },
  trophyCircle: {
    width: 72,
    height: 72,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondary,
    borderBottomWidth: 5,
    borderBottomColor: Colors.light.secondaryBevel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrationStatsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  statBox: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.surfaceMuted,
    alignItems: 'center',
    gap: 2,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  primaryBold: {
    color: Colors.light.primary,
    fontWeight: '800',
  },
  secondaryBold: {
    color: Colors.light.secondary,
    fontWeight: '800',
  },
  cardBold: {
    color: Colors.light.card,
    fontWeight: '800',
  },
  mutedCenter: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
});
