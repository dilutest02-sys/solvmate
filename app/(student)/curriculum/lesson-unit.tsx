// File: app/(student)/curriculum/lesson-unit.tsx
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE,
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  parseSingleNodeMarkdownIntoLegoBlocks,
} from '@/lib/parsers/obsidian-markdown-compiler';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import {
  HtmlQuizTelemetryPayload,
  SandboxedNodeHtmlViewer,
} from '@/components/media/SandboxedNodeHtmlViewer';

export default function StudentSingleInstanceHtmlNodeRunnerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ nodeId?: string }>();
  const { profile } = useAuth();
  const liveStore = useSolvmateLiveStore();

  const activeStudentId =
    profile?.id && liveStore.studentsById[profile.id]
      ? profile.id
      : 'demo-student-aarav';

  const studentCaseFile =
    liveStore.deepTutorCaseFilesById[activeStudentId] ??
    liveStore.deepTutorCaseFilesById['demo-student-aarav'];

  const activeNodeId =
    params.nodeId && liveStore.nodePackagesById?.[params.nodeId]
      ? params.nodeId
      : liveStore.masterPathNodes[1]?.id ??
        liveStore.masterPathNodes[0]?.id ??
        'node-b2-prereq-gate';

  const nodePackage = useMemo(() => {
    const stored = liveStore.nodePackagesById?.[activeNodeId];
    if (stored) return stored;
    const matchedNode = liveStore.masterPathNodes.find(
      (n) => n.id === activeNodeId
    );
    return parseSingleNodeMarkdownIntoLegoBlocks(
      DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
      activeNodeId,
      matchedNode?.title ?? 'Interactive Lesson Node'
    );
  }, [activeNodeId, liveStore.masterPathNodes, liveStore.nodePackagesById]);

  const handleQuizAttemptFromHtml = (payload: HtmlQuizTelemetryPayload) => {
    liveStore.actions.recordStudentMicroTelemetryEvent({
      studentId: activeStudentId,
      dayOfWeekLabel: 'Wed',
      eventType: 'question_attempt',
      conceptId: nodePackage.title,
      questionId: payload.questionTitle,
      selectedOptionKey: payload.selectedOption,
      succeeded: payload.succeeded,
      responseLatencySec: payload.latencySeconds,
      assistedInCycle: false,
      triggeredWeaknessId: payload.triggeredWeaknessId,
      modalityUsed: studentCaseFile?.preferredModality ?? 'VISUAL_GEOMETRIC',
      notesSummary: payload.succeeded
        ? `HTML Node Quiz PASS (${payload.selectedOption}) on "${payload.questionTitle}".`
        : `HTML Node Quiz FAIL (${payload.selectedOption}) -> Trap:${payload.triggeredWeaknessId}`,
    });
  };

  const handleCompleteNode = () => {
    liveStore.actions.markSteppingStoneCompleted(activeStudentId, activeNodeId);
    router.replace('/(student)/study');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* 1. CLEAN TOP NAVIGATION BAR */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backPill}>
          <Ionicons
            color={Colors.light.primary}
            name="arrow-back"
            size={18}
          />
          <ThemedText style={styles.primaryText} variant="caption">
            Back to Duolingo Map
          </ThemedText>
        </Pressable>

        <View style={styles.titleCenter}>
          <ThemedText numberOfLines={1} variant="bodySemiBold">
            {nodePackage.title}
          </ThemedText>
        </View>

        <View style={styles.xpPill}>
          <Ionicons
            color={Colors.light.secondary}
            name="flash"
            size={14}
          />
          <ThemedText style={styles.secondaryAccentText} variant="caption">
            +{nodePackage.xpReward} XP
          </ThemedText>
        </View>
      </View>

      {/* 2. SINGLE-INSTANCE LAZY-MOUNTED INTERACTIVE HTML VIEWPORT */}
      <View style={styles.htmlStageContainer}>
        <SandboxedNodeHtmlViewer
          height={640}
          nodeTitle={nodePackage.title}
          onCompleteNodeFromHtml={handleCompleteNode}
          onMindMapSubmissionFromHtml={(mm) =>
            liveStore.actions.recordStudentMindMapSubmission(
              activeStudentId,
              mm
            )
          }
          onQuizAttemptFromHtml={handleQuizAttemptFromHtml}
          onVideoDiagnosticFromHtml={(diag) =>
            liveStore.actions.recordVideoDiagnosticSummary(
              activeStudentId,
              diag
            )
          }
          rawHtmlOrMarkdown={
            nodePackage.customHtmlDocument ||
            DEFAULT_INTERACTIVE_NODE_HTML_TEMPLATE
          }
        />
      </View>

      {/* 3. FALLBACK BOTTOM COMPLETION BAR */}
      <View style={styles.bottomFooterBar}>
        <Button
          onPress={handleCompleteNode}
          title={`✓ Complete Node & +${nodePackage.xpReward} XP`}
          variant="primary"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  titleCenter: {
    flex: 1,
    alignItems: 'center',
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    gap: 4,
  },
  htmlStageContainer: {
    flex: 1,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
    padding: Spacing.sm,
  },
  bottomFooterBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccentText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
});
