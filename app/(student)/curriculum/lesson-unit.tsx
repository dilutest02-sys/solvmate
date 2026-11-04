// File: app/(student)/curriculum/lesson-unit.tsx
import React, { useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  DEFAULT_SINGLE_NODE_SAMPLE_MARKDOWN,
  parseSingleNodeMarkdownIntoLegoBlocks,
} from '@/lib/parsers/obsidian-markdown-compiler';
import {
  evaluateStudentExplanationAgainstPropositions,
} from '@/lib/deeptutor/student-case-file-engine';
import { useSolvmateLiveStore } from '@/lib/store/solvmate-live-store';
import { SolvmateVideoPlayer } from '@/components/media/SolvmateVideoPlayer';
import { InteractiveHtmlAndMathRenderer } from '@/components/media/InteractiveHtmlAndMathRenderer';

export default function StudentLegoNodeLessonRunnerScreen() {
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
      matchedNode?.title ?? 'Stepping Stone Lesson'
    );
  }, [activeNodeId, liveStore.masterPathNodes, liveStore.nodePackagesById]);

  const lessonStartTimeRef = useRef<number>(Date.now());

  // Interactive Block States
  const [carouselIndexByBlock, setCarouselIndexByBlock] = useState<
    Record<string, number>
  >({});
  const [revealedTableCells, setRevealedTableCells] = useState<
    Record<string, boolean>
  >({});
  const [quizAnswerByBlock, setQuizAnswerByBlock] = useState<
    Record<string, 'A' | 'B' | 'C' | 'D'>
  >({});
  const [usedHintInNode, setUsedHintInNode] = useState<boolean>(false);

  // DeepTutor Unassisted Explanation Gate State
  const [studentExplanationText, setStudentExplanationText] =
    useState<string>('');
  const [masteryEvalFeedback, setMasteryEvalFeedback] = useState<{
    grade: string;
    canVerify: boolean;
    prompts: string[];
  } | null>(null);

  const handleSelectQuizOption = (
    blockId: string,
    blockTitle: string,
    chosenKey: 'A' | 'B' | 'C' | 'D',
    correctKey: 'A' | 'B' | 'C' | 'D'
  ) => {
    const latencySec = Math.max(
      4,
      Math.min(90, Math.round((Date.now() - lessonStartTimeRef.current) / 1000))
    );
    const succeeded = chosenKey === correctKey;

    setQuizAnswerByBlock((prev) => ({
      ...prev,
      [blockId]: chosenKey,
    }));

    // Record attempt in the Student's 14-Hour Weekly Flight Recorder
    liveStore.actions.recordStudentMicroTelemetryEvent({
      studentId: activeStudentId,
      dayOfWeekLabel: 'Wed',
      eventType: 'question_attempt',
      conceptId: nodePackage.title,
      questionId: blockId,
      selectedOptionKey: chosenKey,
      succeeded,
      responseLatencySec: latencySec,
      assistedInCycle: usedHintInNode,
      triggeredWeaknessId: succeeded ? null : 'wk_friction_omission',
      modalityUsed: studentCaseFile?.preferredModality ?? 'VISUAL_GEOMETRIC',
      notesSummary: succeeded
        ? `Passed Lego Quiz "${blockTitle}" (${chosenKey}) in ${latencySec}s.`
        : `Missed Lego Quiz "${blockTitle}" (chose ${chosenKey} instead of ${correctKey}) after ${latencySec}s.`,
    });
  };

  const handleVerifyUnassistedExplanation = () => {
    const activePropositions =
      liveStore.compiledObsidianModule.propositions.length > 0
        ? liveStore.compiledObsidianModule.propositions
        : [
            {
              propositionId: 'prop_default_1',
              targetConcept: nodePackage.title,
              statement: nodePackage.coachPopoverTip,
              isNecessaryCondition: true,
              causalPolarity: 'POSITIVE' as const,
              keyTerms: ['force', 'sin', 'friction', 'mass'],
              prerequisiteConcept: null,
              fireWeight: 0.8,
            },
          ];

    const result = evaluateStudentExplanationAgainstPropositions({
      studentExplanation: studentExplanationText,
      propositions: activePropositions,
      assistedInCurrentCycle: usedHintInNode,
    });

    setMasteryEvalFeedback({
      grade: result.semanticGrade,
      canVerify: result.canVerifyUnassistedMastery,
      prompts: result.socraticFeedbackPrompts,
    });

    liveStore.actions.recordStudentMicroTelemetryEvent({
      studentId: activeStudentId,
      dayOfWeekLabel: 'Wed',
      eventType: 'socratic_viva_turn',
      conceptId: nodePackage.title,
      questionId: null,
      selectedOptionKey: null,
      succeeded: result.semanticGrade === 'EQUIVALENT',
      responseLatencySec: 20,
      assistedInCycle: usedHintInNode,
      triggeredWeaknessId:
        result.semanticGrade === 'INCORRECT' ? 'wk_ramp_trig_swap' : null,
      modalityUsed: studentCaseFile?.preferredModality ?? 'VISUAL_GEOMETRIC',
      notesSummary: `Submitted explanation (${result.semanticGrade}, Assisted=${usedHintInNode}): "${studentExplanationText.slice(0, 60)}"`,
    });
  };

  const handleCompleteNodeAndClaimXp = () => {
    liveStore.actions.markSteppingStoneCompleted(activeStudentId, activeNodeId);
    router.replace('/(student)/study');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* 1. TOP LESSON BAR */}
      <View style={styles.topHeaderBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons color={Colors.light.primary} name="arrow-back" size={18} />
          <ThemedText style={styles.primaryText} variant="caption">
            Back to Path
          </ThemedText>
        </Pressable>

        <View style={styles.headerCenterRow}>
          <View style={styles.xpBadgePill}>
            <Ionicons color={Colors.light.secondary} name="flash" size={14} />
            <ThemedText style={styles.secondaryAccentText} variant="caption">
              +{nodePackage.xpReward} XP ({nodePackage.xpMultiplierLabel})
            </ThemedText>
          </View>

          <View style={styles.modalityPill}>
            <Ionicons color={Colors.light.primary} name="sparkles-outline" size={14} />
            <ThemedText style={styles.primaryText} variant="caption">
              {studentCaseFile?.preferredModality.replace('_', ' ')}
            </ThemedText>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* 2. COLORED NODE BANNER + CONNECTED [[WIKI-LINKS]] */}
        <View style={styles.heroBannerCard}>
          <ThemedText style={styles.heroEyebrow} variant="caption">
            BLOCK {nodePackage.blockNumber} • {nodePackage.estimatedMinutes}{' '}
            MINS • {nodePackage.legoBlocks.length} INTERACTIVE LEGO BLOCKS
          </ThemedText>
          <ThemedText style={styles.cardText} variant="screenTitle">
            {nodePackage.title}
          </ThemedText>

          {nodePackage.wikiLinks.length > 0 ? (
            <View style={styles.wikiRow}>
              {nodePackage.wikiLinks.map((w) => (
                <View key={w} style={styles.wikiChip}>
                  <Ionicons color={Colors.light.primary} name="git-network-outline" size={12} />
                  <ThemedText style={styles.primaryText} variant="caption">
                    [[{w}]]
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* 3. DYNAMIC LEGO BLOCK STACK (RENDERED IN EXACT TEACHER ORDER) */}
        {nodePackage.legoBlocks.map((block, bIdx) => {
          if (block.blockType === 'note_markdown') {
            return (
              <Card key={block.id} style={styles.legoCard}>
                <View style={styles.rowCenter}>
                  <View style={styles.stepCircle}>
                    <ThemedText style={styles.cardText} variant="caption">
                      {bIdx + 1}
                    </ThemedText>
                  </View>
                  <ThemedText variant="sectionHeader">{block.title}</ThemedText>
                </View>
                <ThemedText style={styles.bodyLineHeight} variant="body">
                  {block.markdownOrBodyText}
                </ThemedText>
              </Card>
            );
          }

          if (block.blockType === 'video_embed') {
            return (
              <View key={block.id}>
                <SolvmateVideoPlayer
                  title={block.title}
                  conceptTakeawayNote={block.markdownOrBodyText}
                  videoUrl={block.videoUrl || 'https://youtu.be/dQw4w9WgXcQ'}
                />
              </View>
            );
          }

          if (block.blockType === 'swipe_carousel') {
            const activeIdx = carouselIndexByBlock[block.id] ?? 0;
            const slides = block.carouselSlides;
            const currentSlide = slides[activeIdx] ?? slides[0];

            return (
              <Card key={block.id} style={styles.carouselCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowCenter}>
                    <Ionicons color={Colors.light.secondary} name="images-outline" size={18} />
                    <ThemedText variant="sectionHeader">
                      {block.title}
                    </ThemedText>
                  </View>
                  <View style={styles.xpBadgePill}>
                    <ThemedText style={styles.secondaryAccentText} variant="caption">
                      Slide {activeIdx + 1} of {Math.max(1, slides.length)}
                    </ThemedText>
                  </View>
                </View>

                {currentSlide ? (
                  <View style={styles.carouselStageBox}>
                    <ThemedText variant="bodySemiBold">
                      {currentSlide.slideTitle}
                    </ThemedText>
                    <View style={styles.carouselFormulaHighlight}>
                      <ThemedText style={styles.primaryText} variant="sectionHeader">
                        {currentSlide.mediaUriOrDiagramText}
                      </ThemedText>
                    </View>
                    <ThemedText style={styles.secondaryText} variant="body">
                      {currentSlide.captionText}
                    </ThemedText>
                  </View>
                ) : null}

                <View style={styles.rowBetween}>
                  <Pressable
                    onPress={() =>
                      setCarouselIndexByBlock((prev) => ({
                        ...prev,
                        [block.id]: Math.max(0, activeIdx - 1),
                      }))
                    }
                    style={styles.carouselNavButton}
                  >
                    <Ionicons color={Colors.light.primary} name="chevron-back" size={16} />
                    <ThemedText style={styles.primaryText} variant="caption">
                      Previous Slide
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      setCarouselIndexByBlock((prev) => ({
                        ...prev,
                        [block.id]: Math.min(
                          Math.max(0, slides.length - 1),
                          activeIdx + 1
                        ),
                      }))
                    }
                    style={styles.carouselNavButton}
                  >
                    <ThemedText style={styles.primaryText} variant="caption">
                      Next Slide
                    </ThemedText>
                    <Ionicons color={Colors.light.primary} name="chevron-forward" size={16} />
                  </Pressable>
                </View>
              </Card>
            );
          }

          if (block.blockType === 'interactive_table') {
            return (
              <Card key={block.id} style={styles.legoCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowCenter}>
                    <Ionicons color={Colors.light.primary} name="grid-outline" size={18} />
                    <ThemedText variant="sectionHeader">
                      {block.title}
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.secondaryAccentText} variant="caption">
                    Active Recall: Tap cells to uncover
                  </ThemedText>
                </View>

                {block.tableRows.map((row, rIdx) => {
                  const cellKey = `${block.id}-${rIdx}`;
                  const revealed = Boolean(revealedTableCells[cellKey]);
                  return (
                    <Pressable
                      key={cellKey}
                      onPress={() =>
                        setRevealedTableCells((prev) => ({
                          ...prev,
                          [cellKey]: !prev[cellKey],
                        }))
                      }
                      style={styles.tableRowBox}
                    >
                      <View style={styles.flexOne}>
                        <ThemedText variant="bodySemiBold">{row[0]}</ThemedText>
                        <ThemedText style={styles.secondaryText} variant="caption">
                          {row[1]}
                        </ThemedText>
                      </View>
                      <View
                        style={[
                          styles.revealCellButton,
                          revealed && styles.revealCellButtonOpen,
                        ]}
                      >
                        <Ionicons
                          color={revealed ? Colors.light.primary : Colors.light.secondary}
                          name={revealed ? 'eye-outline' : 'lock-open-outline'}
                          size={14}
                        />
                        <ThemedText
                          variant="caption"
                          style={revealed ? styles.primaryText : styles.secondaryAccentText}
                        >
                          {revealed ? row[2] ?? 'Verified' : 'Tap to Reveal'}
                        </ThemedText>
                      </View>
                    </Pressable>
                  );
                })}
              </Card>
            );
          }

          if (block.blockType === 'formula_sandbox') {
            return (
              <View key={block.id}>
                <InteractiveHtmlAndMathRenderer
                  title={block.title}
                  htmlPayload={`<p>${block.markdownOrBodyText}</p>`}
                  formulaEquation={block.formulaEquation ?? undefined}
                />
              </View>
            );
          }

          if (block.blockType === 'coach_callout') {
            return (
              <Card key={block.id} style={styles.coachCalloutCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowCenter}>
                    <Ionicons color={Colors.light.secondary} name="bulb" size={18} />
                    <ThemedText style={styles.secondaryAccentText} variant="bodySemiBold">
                      {block.title}
                    </ThemedText>
                  </View>
                  <Pressable
                    onPress={() => setUsedHintInNode(true)}
                    style={styles.hintFlagPill}
                  >
                    <ThemedText style={styles.primaryText} variant="caption">
                      {usedHintInNode ? 'Assisted Cycle Active' : 'Coach Shortcut'}
                    </ThemedText>
                  </Pressable>
                </View>
                <ThemedText variant="body">
                  {block.markdownOrBodyText}
                </ThemedText>
              </Card>
            );
          }

          if (block.blockType === 'quiz_question' && block.quizOptions) {
            const chosen = quizAnswerByBlock[block.id];
            const correctKey = block.quizCorrectOption ?? 'B';

            return (
              <Card key={block.id} style={styles.legoCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.rowCenter}>
                    <Ionicons color={Colors.light.primary} name="help-circle-outline" size={18} />
                    <ThemedText variant="sectionHeader">
                      {block.title}
                    </ThemedText>
                  </View>
                  <View style={styles.xpBadgePill}>
                    <ThemedText style={styles.secondaryAccentText} variant="caption">
                      85% Optimal Zone Check
                    </ThemedText>
                  </View>
                </View>

                <ThemedText variant="bodySemiBold">
                  {block.markdownOrBodyText}
                </ThemedText>

                <View style={styles.optionsStack}>
                  {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                    const isChosen = chosen === optKey;
                    const isRight = optKey === correctKey;
                    return (
                      <Pressable
                        key={optKey}
                        onPress={() =>
                          handleSelectQuizOption(
                            block.id,
                            block.title,
                            optKey,
                            correctKey
                          )
                        }
                        style={[
                          styles.quizOptionCard,
                          isChosen &&
                            (isRight
                              ? styles.quizOptionCorrect
                              : styles.quizOptionWrong),
                        ]}
                      >
                        <View style={styles.optionLetterBadge}>
                          <ThemedText style={styles.primaryText} variant="caption">
                            {optKey}
                          </ThemedText>
                        </View>
                        <ThemedText style={styles.flexOne} variant="body">
                          {block.quizOptions?.[optKey]}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {chosen ? (
                  <View
                    style={[
                      styles.feedbackBanner,
                      chosen === correctKey
                        ? styles.feedbackBannerCorrect
                        : styles.feedbackBannerWrong,
                    ]}
                  >
                    <Ionicons
                      color={chosen === correctKey ? Colors.light.success : Colors.light.error}
                      name={chosen === correctKey ? 'checkmark-circle' : 'alert-circle'}
                      size={18}
                    />
                    <ThemedText
                      variant="caption"
                      style={chosen === correctKey ? styles.successText : styles.errorText}
                    >
                      {block.quizExplanation}
                    </ThemedText>
                  </View>
                ) : null}
              </Card>
            );
          }

          return null;
        })}

        {/* 4. DEEPTUTOR STRICT UNASSISTED EXPLANATION GATE (OPTIONAL BONUS MASTERY) */}
        <Card style={styles.legoCard}>
          <View style={styles.rowBetween}>
            <View style={styles.rowCenter}>
              <Ionicons color={Colors.light.secondary} name="shield-checkmark-outline" size={18} />
              <ThemedText variant="sectionHeader">
                DeepTutor Unassisted Mastery Check
              </ThemedText>
            </View>
            {usedHintInNode ? (
              <Pressable
                onPress={() => setUsedHintInNode(false)}
                style={styles.resetAssistancePill}
              >
                <Ionicons color={Colors.light.warning} name="refresh" size={14} />
                <ThemedText style={styles.warningText} variant="caption">
                  Reset Assisted Flag for Clean Eval
                </ThemedText>
              </Pressable>
            ) : null}
          </View>

          <ThemedText style={styles.secondaryText} variant="caption">
            Explain the core rule of "{nodePackage.title}" in 1-2 sentences
            without hints to lock in EQUIVALENT mastery in your DeepTutor Case
            File:
          </ThemedText>

          <TextInput
            multiline
            onChangeText={setStudentExplanationText}
            placeholder="Type your explanation in your own words (e.g., subtract opposing friction before dividing by mass, and use mg sin θ along the ramp)..."
            placeholderTextColor={Colors.light.textSubdued}
            style={styles.explanationInput}
            value={studentExplanationText}
          />

          <View style={styles.rowBetween}>
            <Button
              onPress={handleVerifyUnassistedExplanation}
              title="Verify Explanation with DeepTutor"
              variant="secondary"
            />
            <Button
              onPress={handleCompleteNodeAndClaimXp}
              title={`✓ Complete Node & +${nodePackage.xpReward} XP`}
              variant="primary"
            />
          </View>

          {masteryEvalFeedback ? (
            <View
              style={[
                styles.feedbackBanner,
                masteryEvalFeedback.canVerify
                  ? styles.feedbackBannerCorrect
                  : styles.feedbackBannerWrong,
              ]}
            >
              <View style={styles.flexOne}>
                <ThemedText variant="bodySemiBold">
                  Semantic Grade: {masteryEvalFeedback.grade}
                  {masteryEvalFeedback.canVerify
                    ? ' • MASTERY_VERIFIED!'
                    : ''}
                </ThemedText>
                {masteryEvalFeedback.prompts.map((p, idx) => (
                  <ThemedText key={idx} variant="caption">
                    • {p}
                  </ThemedText>
                ))}
              </View>
            </View>
          ) : null}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  flexOne: {
    flex: 1,
  },
  topHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
  headerCenterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  xpBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  modalityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  scrollContent: {
    padding: Spacing.md,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  heroBannerCard: {
    padding: Spacing.lg,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 5,
    borderBottomColor: Colors.light.secondary,
    gap: Spacing.xs,
    ...Shadows.sm,
  },
  heroEyebrow: {
    color: Colors.light.primaryLight,
    fontWeight: '700',
    fontSize: 11,
  },
  wikiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  wikiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  legoCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyLineHeight: {
    lineHeight: 22,
  },
  carouselCard: {
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.light.secondary,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  carouselStageBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.sm,
  },
  carouselFormulaHighlight: {
    padding: Spacing.lg,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
  },
  carouselNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    gap: 4,
  },
  tableRowBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
  },
  revealCellButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    gap: 4,
  },
  revealCellButtonOpen: {
    backgroundColor: Colors.light.secondaryLight,
  },
  coachCalloutCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.secondaryLight,
    borderLeftWidth: 5,
    borderLeftColor: Colors.light.secondary,
    gap: Spacing.xs,
  },
  hintFlagPill: {
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  optionsStack: {
    gap: Spacing.xs,
  },
  quizOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
  },
  quizOptionCorrect: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
    borderWidth: 2,
  },
  quizOptionWrong: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 2,
  },
  optionLetterBadge: {
    width: 26,
    height: 26,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.sm,
  },
  feedbackBannerCorrect: {
    backgroundColor: Colors.light.successBg,
  },
  feedbackBannerWrong: {
    backgroundColor: Colors.light.errorBg,
  },
  resetAssistancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    gap: 4,
  },
  explanationInput: {
    minHeight: 80,
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    textAlignVertical: 'top',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccentText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  cardText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
});
