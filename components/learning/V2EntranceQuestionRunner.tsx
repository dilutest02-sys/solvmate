// File: components/learning/V2EntranceQuestionRunner.tsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  AssertionReasonEvaluationResult,
  evaluateAssertionReason,
  evaluateMatchNodesQuestion,
  evaluateMultiOrSingleMcq,
  MatchNodeAttemptPair,
  MatchNodesEvaluationResult,
  MultiMcqEvaluationResult,
  shuffleItems,
  V2EvaluableQuestion,
} from '@/lib/evaluation/v2-question-evaluators';

export interface V2QuestionAttemptSummary {
  questionId: string;
  isFullyCorrect: boolean;
  scorePct: number;
  responseTimeSeconds: number;
  usedHint: boolean;
}

interface V2EntranceQuestionRunnerProps {
  questions: readonly V2EvaluableQuestion[];
  onOpenSubNoteRemediation: (
    conceptId: string | null,
    noteText: string
  ) => void;
  onCompleteAllQuestions: (
    results: V2QuestionAttemptSummary[],
    averageScorePct: number
  ) => void;
}

const ASSERTION_REASON_CHOICES: ReadonlyArray<{
  code: 'A' | 'B' | 'C' | 'D';
  label: string;
}> = [
  {
    code: 'A',
    label:
      'Both Assertion (A) and Reason (R) are true, and (R) is the correct explanation of (A).',
  },
  {
    code: 'B',
    label:
      'Both Assertion (A) and Reason (R) are true, but (R) is NOT the correct explanation of (A).',
  },
  {
    code: 'C',
    label: 'Assertion (A) is true, but Reason (R) is false.',
  },
  {
    code: 'D',
    label: 'Assertion (A) is false (or both A and R are false).',
  },
];

export function V2EntranceQuestionRunner({
  questions,
  onOpenSubNoteRemediation,
  onCompleteAllQuestions,
}: V2EntranceQuestionRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [questionStartTimeMs, setQuestionStartTimeMs] = useState<number>(
    Date.now()
  );
  const [usedHintOnCurrent, setUsedHintOnCurrent] = useState<boolean>(false);

  // Input states across the 4 formats
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [selectedArCode, setSelectedArCode] = useState<
    'A' | 'B' | 'C' | 'D' | null
  >(null);
  const [activeLeftNodeId, setActiveLeftNodeId] = useState<string | null>(null);
  const [nodeConnections, setNodeConnections] = useState<
    MatchNodeAttemptPair[]
  >([]);

  // Evaluation Results
  const [mcqResult, setMcqResult] = useState<MultiMcqEvaluationResult | null>(
    null
  );
  const [arResult, setArResult] =
    useState<AssertionReasonEvaluationResult | null>(null);
  const [matchResult, setMatchResult] =
    useState<MatchNodesEvaluationResult | null>(null);
  const [resultsHistory, setResultsHistory] = useState<
    V2QuestionAttemptSummary[]
  >([]);

  const currentQuestion = questions[currentIndex] ?? null;

  // Shuffle right-hand nodes for Match-the-Following
  const shuffledRightNodes = useMemo(() => {
    if (!currentQuestion || currentQuestion.v2_format !== 'match_nodes') {
      return [];
    }
    const pairs = currentQuestion.match_pairs_json ?? [];
    return shuffleItems(pairs.map((p) => p.rightNodeText));
  }, [currentQuestion]);

  useEffect(() => {
    setQuestionStartTimeMs(Date.now());
    setUsedHintOnCurrent(false);
    setSelectedOptionIds([]);
    setSelectedArCode(null);
    setActiveLeftNodeId(null);
    setNodeConnections([]);
    setMcqResult(null);
    setArResult(null);
    setMatchResult(null);
  }, [currentIndex, questions]);

  if (!currentQuestion) {
    return null;
  }

  const isEvaluated = Boolean(mcqResult || arResult || matchResult);

  const handleToggleMcqOption = (optionId: string) => {
    if (isEvaluated) return;
    if (currentQuestion.v2_format === 'single_mcq') {
      setSelectedOptionIds([optionId]);
      return;
    }
    // Multi-Correct MCQ: toggle selection
    setSelectedOptionIds((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId]
    );
  };

  const handleConnectRightNode = (rightText: string) => {
    if (isEvaluated || !activeLeftNodeId) return;
    setNodeConnections((prev) => {
      const filtered = prev.filter((c) => c.leftId !== activeLeftNodeId);
      return [
        ...filtered,
        { leftId: activeLeftNodeId, selectedRightText: rightText },
      ];
    });
    setActiveLeftNodeId(null);
  };

  const handleCheckAnswer = () => {
    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - questionStartTimeMs) / 1000)
    );

    if (
      currentQuestion.v2_format === 'single_mcq' ||
      currentQuestion.v2_format === 'multi_mcq'
    ) {
      const evalRes = evaluateMultiOrSingleMcq(
        currentQuestion,
        selectedOptionIds
      );
      setMcqResult(evalRes);
      setResultsHistory((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          isFullyCorrect: evalRes.isFullyCorrect,
          scorePct: evalRes.scorePct,
          responseTimeSeconds: elapsedSeconds,
          usedHint: usedHintOnCurrent,
        },
      ]);
      return;
    }

    if (currentQuestion.v2_format === 'assertion_reason' && selectedArCode) {
      const evalRes = evaluateAssertionReason(currentQuestion, selectedArCode);
      setArResult(evalRes);
      setResultsHistory((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          isFullyCorrect: evalRes.isCorrect,
          scorePct: evalRes.isCorrect ? 100 : 0,
          responseTimeSeconds: elapsedSeconds,
          usedHint: usedHintOnCurrent,
        },
      ]);
      return;
    }

    if (currentQuestion.v2_format === 'match_nodes') {
      const evalRes = evaluateMatchNodesQuestion(
        currentQuestion,
        nodeConnections
      );
      setMatchResult(evalRes);
      setResultsHistory((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          isFullyCorrect: evalRes.isFullyCorrect,
          scorePct: evalRes.scorePct,
          responseTimeSeconds: elapsedSeconds,
          usedHint: usedHintOnCurrent,
        },
      ]);
    }
  };

  const handleAdvanceNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }
    const totalScore = resultsHistory.reduce((acc, r) => acc + r.scorePct, 0);
    const avgScore =
      resultsHistory.length > 0
        ? Math.round(totalScore / resultsHistory.length)
        : 100;
    onCompleteAllQuestions(resultsHistory, avgScore);
  };

  const canSubmit =
    (currentQuestion.v2_format === 'single_mcq' &&
      selectedOptionIds.length === 1) ||
    (currentQuestion.v2_format === 'multi_mcq' &&
      selectedOptionIds.length >= 1) ||
    (currentQuestion.v2_format === 'assertion_reason' &&
      Boolean(selectedArCode)) ||
    (currentQuestion.v2_format === 'match_nodes' &&
      nodeConnections.length ===
        (currentQuestion.match_pairs_json?.length ?? 0));

  const formatBadgeLabel =
    currentQuestion.v2_format === 'multi_mcq'
      ? 'MULTI-CORRECT MCQ • SELECT ALL CORRECT CONNECTIONS'
      : currentQuestion.v2_format === 'assertion_reason'
      ? 'ASSERTION & REASONING • CAUSE-EFFECT CHECK'
      : currentQuestion.v2_format === 'match_nodes'
      ? 'INTERACTIVE NODE MATCHING • CONNECT LEFT TO RIGHT'
      : 'SINGLE-CHOICE ENTRANCE MCQ';

  return (
    <Card style={styles.runnerCard}>
      {/* Top Question Header */}
      <View style={styles.topRow}>
        <View style={styles.formatPill}>
          <ThemedText variant="caption" style={styles.formatPillText}>
            {formatBadgeLabel}
          </ThemedText>
        </View>
        <ThemedText variant="caption" style={styles.counterText}>
          Question {currentIndex + 1} of {questions.length}
        </ThemedText>
      </View>

      <ThemedText variant="questionPrompt">
        {currentQuestion.prompt_text}
      </ThemedText>

      {/* FORMAT 1 & 2: SINGLE MCQ & MULTI-CORRECT MCQ */}
      {currentQuestion.v2_format === 'single_mcq' ||
      currentQuestion.v2_format === 'multi_mcq' ? (
        <View style={styles.optionsCol}>
          {(currentQuestion.options_json ?? []).map((opt) => {
            const isSelected = selectedOptionIds.includes(opt.id);
            const diag = mcqResult?.optionDiagnostics.find(
              (d) => d.optionId === opt.id
            );

            return (
              <View key={opt.id} style={styles.optionWrapper}>
                <Pressable
                  onPress={() => handleToggleMcqOption(opt.id)}
                  style={[
                    styles.optionBtn,
                    isSelected && !isEvaluated && styles.optionBtnSelected,
                    diag?.status === 'selected_correct' &&
                      styles.optionBtnGreenCorrect,
                    diag?.status === 'missed_correct' &&
                      styles.optionBtnAmberMissed,
                    diag?.status === 'selected_wrong' &&
                      styles.optionBtnRedCrack,
                  ]}
                >
                  <View style={styles.optionHeaderRow}>
                    <Ionicons
                      name={
                        diag?.status === 'selected_correct'
                          ? 'checkmark-circle'
                          : diag?.status === 'missed_correct'
                          ? 'alert-circle'
                          : diag?.status === 'selected_wrong'
                          ? 'close-circle'
                          : currentQuestion.v2_format === 'multi_mcq'
                          ? isSelected
                            ? 'checkbox'
                            : 'square-outline'
                          : isSelected
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={22}
                      color={
                        diag?.status === 'selected_correct'
                          ? Colors.light.success
                          : diag?.status === 'missed_correct'
                          ? Colors.light.warning
                          : diag?.status === 'selected_wrong'
                          ? Colors.light.error
                          : isSelected
                          ? Colors.light.primary
                          : Colors.light.textSubdued
                      }
                    />
                    <ThemedText variant="bodySemiBold" style={styles.optionMainText}>
                      {opt.id.toUpperCase()}. {opt.text}
                    </ThemedText>
                  </View>

                  {/* AMBER ("Missed Connection") OR RED ("Concept Crack") DIAGNOSTIC ACTION */}
                  {diag &&
                  (diag.status === 'missed_correct' ||
                    diag.status === 'selected_wrong') ? (
                    <View
                      style={[
                        styles.diagCalloutBox,
                        diag.status === 'missed_correct'
                          ? styles.diagCalloutAmber
                          : styles.diagCalloutRed,
                      ]}
                    >
                      <ThemedText
                        variant="caption"
                        style={
                          diag.status === 'missed_correct'
                            ? styles.amberText
                            : styles.redText
                        }
                      >
                        {diag.status === 'missed_correct' ? '⚠️ ' : '🚨 '}
                        {diag.badgeLabel}
                      </ThemedText>
                      {diag.misconceptionNote ? (
                        <ThemedText variant="caption" style={styles.diagBodyText}>
                          {diag.misconceptionNote}
                        </ThemedText>
                      ) : null}
                      <Pressable
                        onPress={() =>
                          onOpenSubNoteRemediation(
                            diag.linkedConceptId,
                            diag.misconceptionNote ??
                              currentQuestion.explanation ??
                              ''
                          )
                        }
                        style={styles.subNoteLinkBtn}
                      >
                        <Ionicons
                          name="book-outline"
                          size={14}
                          color={Colors.light.primary}
                        />
                        <ThemedText variant="caption" style={styles.subNoteLinkText}>
                          Tap to view Sub-Note & Repair Connection →
                        </ThemedText>
                      </Pressable>
                    </View>
                  ) : null}
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* FORMAT 3: ASSERTION & REASONING */}
      {currentQuestion.v2_format === 'assertion_reason' ? (
        <View style={styles.arContainer}>
          <View style={styles.arStatementCard}>
            <ThemedText variant="caption" style={styles.primaryText}>
              ASSERTION (A)
            </ThemedText>
            <ThemedText variant="bodySemiBold">
              {currentQuestion.assertion_text}
            </ThemedText>
          </View>

          <View style={styles.arStatementCard}>
            <ThemedText variant="caption" style={styles.secondaryAccentText}>
              REASON (R)
            </ThemedText>
            <ThemedText variant="bodySemiBold">
              {currentQuestion.reason_text}
            </ThemedText>
          </View>

          <View style={styles.optionsCol}>
            {ASSERTION_REASON_CHOICES.map((choice) => {
              const isSelected = selectedArCode === choice.code;
              const isCorrectChoice =
                arResult && arResult.expectedCode === choice.code;
              const isWrongSelected =
                arResult &&
                arResult.selectedCode === choice.code &&
                !arResult.isCorrect;

              return (
                <Pressable
                  key={choice.code}
                  onPress={() => {
                    if (!isEvaluated) setSelectedArCode(choice.code);
                  }}
                  style={[
                    styles.optionBtn,
                    isSelected && !isEvaluated && styles.optionBtnSelected,
                    isCorrectChoice && styles.optionBtnGreenCorrect,
                    isWrongSelected && styles.optionBtnRedCrack,
                  ]}
                >
                  <ThemedText variant="bodySemiBold">
                    ({choice.code}) {choice.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {arResult && !arResult.isCorrect ? (
            <View style={[styles.diagCalloutBox, styles.diagCalloutRed]}>
              <ThemedText variant="bodySemiBold" style={styles.redText}>
                🚨 Concept Crack: {arResult.diagnosticSummary}
              </ThemedText>
              <Pressable
                onPress={() =>
                  onOpenSubNoteRemediation(
                    arResult.linkedConceptId,
                    arResult.diagnosticSummary
                  )
                }
                style={styles.subNoteLinkBtn}
              >
                <ThemedText variant="caption" style={styles.subNoteLinkText}>
                  Tap to view Sub-Note & Repair Connection →
                </ThemedText>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* FORMAT 4: INTERACTIVE NODE-CONNECTING "MATCH THE FOLLOWING" */}
      {currentQuestion.v2_format === 'match_nodes' ? (
        <View style={styles.matchContainer}>
          <ThemedText variant="caption" style={styles.counterText}>
            Step 1: Tap a Left Concept Node • Step 2: Tap its matching Right
            Node to wire them together!
          </ThemedText>

          <View style={styles.matchColumnsRow}>
            {/* Left Nodes Column */}
            <View style={styles.matchCol}>
              <ThemedText variant="caption" style={styles.primaryText}>
                CONCEPT NODES
              </ThemedText>
              {(currentQuestion.match_pairs_json ?? []).map((pair) => {
                const isActive = activeLeftNodeId === pair.id;
                const connectedRight = nodeConnections.find(
                  (c) => c.leftId === pair.id
                )?.selectedRightText;

                return (
                  <Pressable
                    key={pair.id}
                    onPress={() => {
                      if (!isEvaluated) setActiveLeftNodeId(pair.id);
                    }}
                    style={[
                      styles.matchNodeBox,
                      isActive && styles.optionBtnSelected,
                      Boolean(connectedRight) && styles.matchNodeConnected,
                    ]}
                  >
                    <ThemedText variant="bodySemiBold">
                      {pair.leftNodeText}
                    </ThemedText>
                    {connectedRight ? (
                      <ThemedText variant="caption" style={styles.secondaryAccentText}>
                        🔗 Wired to: {connectedRight}
                      </ThemedText>
                    ) : (
                      <ThemedText variant="caption" style={styles.counterText}>
                        Tap to wire →
                      </ThemedText>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Right Nodes Column */}
            <View style={styles.matchCol}>
              <ThemedText variant="caption" style={styles.secondaryAccentText}>
                TARGET MATCHES
              </ThemedText>
              {shuffledRightNodes.map((rightText) => {
                const isUsed = nodeConnections.some(
                  (c) => c.selectedRightText === rightText
                );
                return (
                  <Pressable
                    key={rightText}
                    onPress={() => handleConnectRightNode(rightText)}
                    style={[
                      styles.matchNodeBox,
                      isUsed && styles.matchNodeConnected,
                    ]}
                  >
                    <ThemedText variant="body">{rightText}</ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {matchResult && !matchResult.isFullyCorrect ? (
            <View style={styles.optionsCol}>
              {matchResult.mismatchedPairs.map((m) => (
                <View key={m.pairId} style={[styles.diagCalloutBox, styles.diagCalloutRed]}>
                  <ThemedText variant="caption" style={styles.redText}>
                    🚨 Broken Node Link: “{m.leftNodeText}” should
                    connect to “{m.expectedRightText}” (You wired:{' '}
                    {m.selectedRightText})
                  </ThemedText>
                  <Pressable
                    onPress={() =>
                      onOpenSubNoteRemediation(
                        m.linkedConceptId,
                        m.misconceptionNote ?? ''
                      )
                    }
                    style={styles.subNoteLinkBtn}
                  >
                    <ThemedText variant="caption" style={styles.subNoteLinkText}>
                      Tap to view Sub-Note →
                    </ThemedText>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Explanation Summary Banner once Evaluated */}
      {isEvaluated && currentQuestion.explanation ? (
        <View style={styles.explanationBox}>
          <ThemedText variant="caption" style={styles.primaryText}>
            🧠 KEY TAKEAWAY & LOGIC
          </ThemedText>
          <ThemedText variant="body">{currentQuestion.explanation}</ThemedText>
        </View>
      ) : null}

      {/* Bottom Action CTA */}
      {!isEvaluated ? (
        <Button
          title="Check Answer & Inspect Connections"
          onPress={handleCheckAnswer}
          disabled={!canSubmit}
          variant="primary"
        />
      ) : (
        <Button
          title={
            currentIndex + 1 < questions.length
              ? 'Next Practice Clone Question →'
              : '✓ Lock In Mastery & Complete'
          }
          onPress={handleAdvanceNext}
          variant="primary"
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  runnerCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  formatPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  formatPillText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  counterText: {
    color: Colors.light.textSecondary,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccentText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  amberText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  redText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
  optionsCol: {
    gap: Spacing.sm,
  },
  optionWrapper: {
    width: '100%',
  },
  optionBtn: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
    gap: Spacing.sm,
  },
  optionBtnSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionBtnGreenCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionBtnAmberMissed: {
    borderColor: Colors.light.warning,
    backgroundColor: Colors.light.warningBg,
  },
  optionBtnRedCrack: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  optionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  optionMainText: {
    flex: 1,
    color: Colors.light.textPrimary,
  },
  diagCalloutBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: 4,
  },
  diagCalloutAmber: {
    backgroundColor: Colors.light.card,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.warning,
  },
  diagCalloutRed: {
    backgroundColor: Colors.light.card,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.error,
  },
  diagBodyText: {
    color: Colors.light.textPrimary,
  },
  subNoteLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  subNoteLinkText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  arContainer: {
    gap: Spacing.sm,
  },
  arStatementCard: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  matchContainer: {
    gap: Spacing.sm,
  },
  matchColumnsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  matchCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  matchNodeBox: {
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
    gap: 4,
  },
  matchNodeConnected: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  explanationBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    gap: 4,
  },
});
