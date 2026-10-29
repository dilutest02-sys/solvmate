import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  batchUpdatePrerequisiteChecks,
  ChapterFullStages,
  CurriculumStagePrerequisite,
  fetchChapterFullStages,
  fetchStudentPrerequisiteChecks,
  markUnitCompleted,
  togglePrerequisiteCheck,
} from '@/lib/api/curriculum';
import {
  applyVerificationOutcome,
  buildVerificationQuiz,
  evaluatePrerequisiteMcq,
  PrerequisiteMcqQuestion,
  PrerequisiteVerificationResult,
  processVerificationResults,
  VerificationProcessSummary,
} from '@/lib/evaluation/prerequisite-mcq-verifier';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

export default function PrereqScopingRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ step?: string }>();

  // 4-Step Linear Workflow:
  // Step 1: Self-Check (Student marks what they know)
  // Step 2: Verification Quiz (MCQ gate for checked items)
  // Step 3: Learn Unknowns (Remediation for unchecked & failed items)
  // Step 4: Chapter Scoping (Bird's-eye video & chapter roadmap)
  const initialStep = params.step === '2' ? 4 : 1;
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(initialStep);

  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Micro-Page modal state for deep dive
  const [selectedPrereq, setSelectedPrereq] = useState<CurriculumStagePrerequisite | null>(null);
  const [isMicroModalVisible, setIsMicroModalVisible] = useState<boolean>(false);
  const [showMicroAnswer, setShowMicroAnswer] = useState<boolean>(false);

  // Step 2: Verification Quiz State
  const [quizQuestions, setQuizQuestions] = useState<PrerequisiteMcqQuestion[]>([]);
  const [currentQuizIdx, setCurrentQuizIdx] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<PrerequisiteVerificationResult | null>(null);
  const [quizResults, setQuizResults] = useState<PrerequisiteVerificationResult[]>([]);
  const [verificationSummary, setVerificationSummary] = useState<VerificationProcessSummary | null>(null);
  const [isQuizComplete, setIsQuizComplete] = useState<boolean>(false);

  // Step 3: Quick check answer reveals in Learn Unknowns cards
  const [revealedUnknownAnswers, setRevealedUnknownAnswers] = useState<Record<string, boolean>>({});
  const { setScreenContext, recordInteraction } = useStudySessionContext();

  useEffect(() => {
    if (activeStep === 3 || isMicroModalVisible) {
      setScreenContext({ type: 'reading' });
    } else {
      setScreenContext({ type: 'interactive' });
    }
  }, [activeStep, isMicroModalVisible, setScreenContext]);

  useEffect(() => {
    async function load() {
      try {
        const [full, checks] = await Promise.all([
          fetchChapterFullStages(DEFAULT_CHAPTER_ID),
          fetchStudentPrerequisiteChecks(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID),
        ]);
        setStagesData(full);
        setCheckedIds(checks);
      } catch (err) {
        console.warn('[PrereqRunner] Load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const prereqs = useMemo(
    () => (stagesData ? stagesData.stage1.prerequisites : []),
    [stagesData]
  );
  const knownCount = checkedIds.length;
  const totalCount = prereqs.length;
  const progressPct = totalCount > 0 ? (knownCount / totalCount) * 100 : 100;

  // Unknown prerequisites for Step 3
  const unknownPrereqs = useMemo(
    () => prereqs.filter((p) => !checkedIds.includes(p.id)),
    [prereqs, checkedIds]
  );

  // ---------------------------------------------------------------------------
  // Step 1: Self-Check Actions
  // ---------------------------------------------------------------------------
  const handleToggleCheck = async (prereqId: string) => {
    const isCurrentlyChecked = checkedIds.includes(prereqId);
    const updated = await togglePrerequisiteCheck(
      DEMO_STUDENT_ID,
      DEFAULT_CHAPTER_ID,
      prereqId,
      !isCurrentlyChecked
    );
    setCheckedIds(updated);
  };

  const handleStartVerification = () => {
    const quiz = buildVerificationQuiz(prereqs, checkedIds);
    if (quiz.length > 0) {
      setQuizQuestions(quiz);
      setCurrentQuizIdx(0);
      setSelectedOptionId(null);
      setIsAnswerChecked(false);
      setCurrentResult(null);
      setQuizResults([]);
      setIsQuizComplete(false);
      setVerificationSummary(null);
      setActiveStep(2);
    } else {
      // No MCQs to test; either all checked lack MCQs or 0 checked
      if (checkedIds.length === prereqs.length && prereqs.length > 0) {
        setActiveStep(4); // Straight to Chapter Scoping
      } else {
        setActiveStep(3); // Go to Learn Unknowns
      }
    }
  };

  // ---------------------------------------------------------------------------
  // Step 2: Verification Quiz Actions
  // ---------------------------------------------------------------------------
  const currentQuestion = quizQuestions[currentQuizIdx];

  const handleCheckQuizAnswer = () => {
    if (!currentQuestion || !selectedOptionId) return;

    const result = evaluatePrerequisiteMcq(currentQuestion, selectedOptionId);
    setCurrentResult(result);
    setIsAnswerChecked(true);

    const updatedResults = [...quizResults, result];
    setQuizResults(updatedResults);
  };

  const handleNextQuizQuestion = async () => {
    if (currentQuizIdx < quizQuestions.length - 1) {
      setCurrentQuizIdx((prev) => prev + 1);
      setSelectedOptionId(null);
      setIsAnswerChecked(false);
      setCurrentResult(null);
    } else {
      // Quiz finished — aggregate and apply auto-uncheck failure rule
      const summary = processVerificationResults(quizResults);
      setVerificationSummary(summary);
      setIsQuizComplete(true);

      const outcome = applyVerificationOutcome(quizResults);
      if (outcome.uncheckedIds.length > 0 || outcome.verifiedIds.length > 0) {
        const updates: Array<{ prerequisiteId: string; isKnown: boolean; mcqVerified?: boolean }> = [
          ...outcome.uncheckedIds.map((id) => ({
            prerequisiteId: id,
            isKnown: false,
            mcqVerified: false,
          })),
          ...outcome.verifiedIds.map((id) => ({
            prerequisiteId: id,
            isKnown: true,
            mcqVerified: true,
          })),
        ];

        const updated = await batchUpdatePrerequisiteChecks(
          DEMO_STUDENT_ID,
          DEFAULT_CHAPTER_ID,
          updates
        );
        setCheckedIds(updated);
      }
    }
  };

  const handleProceedAfterQuiz = () => {
    // If all prerequisites are known and verified, go to Scoping (Step 4)
    if (checkedIds.length === prereqs.length && prereqs.length > 0) {
      setActiveStep(4);
    } else {
      // If any items are unchecked or failed, go to Learn Unknowns (Step 3)
      setActiveStep(3);
    }
  };

  // ---------------------------------------------------------------------------
  // Step 3: Learn Unknowns Actions
  // ---------------------------------------------------------------------------
  const handleMarkUnknownLearned = async (prereqId: string) => {
    const updated = await togglePrerequisiteCheck(
      DEMO_STUDENT_ID,
      DEFAULT_CHAPTER_ID,
      prereqId,
      true,
      true
    );
    setCheckedIds(updated);
  };

  const toggleRevealUnknownAnswer = (id: string) => {
    setRevealedUnknownAnswers((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // ---------------------------------------------------------------------------
  // Step 4: Scoping & Completion Actions
  // ---------------------------------------------------------------------------
  const handleFinishScoping = async () => {
    await markUnitCompleted(
      DEMO_STUDENT_ID,
      DEFAULT_CHAPTER_ID,
      'scoping-done',
      'stage_1_scoping_completed'
    );
    if (Platform.OS === 'web') {
      router.replace('/(student)/curriculum' as any);
      return;
    }
    Alert.alert(
      'Stage 1 Complete! 🎉',
      'You have verified your foundational prerequisites and explored the chapter roadmap. Stage 2 Concepts are now unlocked!',
      [
        {
          text: 'Go to Concepts →',
          onPress: () => router.replace('/(student)/curriculum' as any),
        },
      ]
    );
  };

  const handleOpenMicroPage = (p: CurriculumStagePrerequisite) => {
    setSelectedPrereq(p);
    setShowMicroAnswer(false);
    setIsMicroModalVisible(true);
  };

  const handleMicroPageSolve = async () => {
    if (selectedPrereq) {
      setShowMicroAnswer(true);
      const updated = await togglePrerequisiteCheck(
        DEMO_STUDENT_ID,
        DEFAULT_CHAPTER_ID,
        selectedPrereq.id,
        true,
        true
      );
      setCheckedIds(updated);
    }
  };

  if (isLoading || !stagesData) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => {
            if (activeStep === 1) {
              router.back();
            } else if (activeStep === 2) {
              setActiveStep(1);
            } else if (activeStep === 3) {
              setActiveStep(1);
            } else {
              setActiveStep(3);
            }
          }}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            STAGE 1 • STEP {activeStep} OF 4
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
            {activeStep === 1 && 'Prerequisite Self-Check'}
            {activeStep === 2 && 'MCQ Verification Gate'}
            {activeStep === 3 && 'Learn Missing Foundations'}
            {activeStep === 4 && 'Full Chapter Scoping'}
          </ThemedText>
        </View>

        {/* Step Pill */}
        <View style={styles.stepPill}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            {activeStep}/4
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ============================================================= */}
        {/* STEP 1: SELF-CHECK (Checklist) */}
        {/* ============================================================= */}
        {activeStep === 1 && (
          <View>
            <Card style={styles.introCard}>
              <View style={styles.cardHeaderRow}>
                <Ionicons name="checkbox-outline" size={22} color={Colors.light.primary} style={{ marginRight: 8 }} />
                <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
                  Before-Class Prerequisite Check
                </ThemedText>
              </View>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4 }}>
                Tick off the foundations you already know. When ready, take a quick 1-question verification quiz to confirm your stronghold before starting the chapter!
              </ThemedText>

              {/* Progress bar */}
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
              </View>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 4 }}>
                {knownCount} of {totalCount} prerequisites checked ({Math.round(progressPct)}%)
              </ThemedText>
            </Card>

            {/* List of prerequisites */}
            <View style={styles.prereqList}>
              {prereqs.map((item, idx) => {
                const isChecked = checkedIds.includes(item.id);
                return (
                  <Card
                    key={item.id}
                    style={[
                      styles.prereqCard,
                      isChecked && styles.prereqCardChecked,
                    ]}
                  >
                    <View style={styles.prereqHeaderRow}>
                      <Pressable
                        onPress={() => handleToggleCheck(item.id)}
                        style={styles.checkTouchArea}
                      >
                        <Ionicons
                          name={isChecked ? 'checkbox' : 'square-outline'}
                          size={26}
                          color={isChecked ? Colors.light.success : Colors.light.textSubdued}
                        />
                      </Pressable>

                      <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                        <ThemedText
                          variant="bodySemiBold"
                          color={Colors.light.textPrimary}
                        >
                          {idx + 1}. {item.title}
                        </ThemedText>
                        {item.worked_example && (
                          <ThemedText variant="caption" color={Colors.light.textSubdued} numberOfLines={1} style={{ marginTop: 2 }}>
                            e.g. {item.worked_example}
                          </ThemedText>
                        )}
                      </View>
                    </View>

                    {/* Don't know this button */}
                    <View style={styles.prereqActionRow}>
                      <Pressable
                        style={styles.learnMoreBtn}
                        onPress={() => handleOpenMicroPage(item)}
                      >
                        <Ionicons name="book-outline" size={16} color={Colors.light.primary} style={{ marginRight: 4 }} />
                        <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '600' }}>
                          Preview 2-Min Micro-Page →
                        </ThemedText>
                      </Pressable>

                      {isChecked && (
                        <View style={styles.knownBadge}>
                          <Ionicons name="checkmark" size={14} color={Colors.light.success} style={{ marginRight: 2 }} />
                          <ThemedText variant="caption" color={Colors.light.success} style={{ fontWeight: '600' }}>
                            Checked
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  </Card>
                );
              })}
            </View>

            {/* Bottom Action Button */}
            <View style={{ marginTop: Spacing.lg, gap: Spacing.sm }}>
              <Button
                title={
                  knownCount > 0
                    ? `Verify ${knownCount} Checked Items (MCQ Quiz) →`
                    : 'Study Missing Foundations (Learn First) →'
                }
                variant="primary"
                size="lg"
                onPress={handleStartVerification}
              />
              {knownCount === 0 && (
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ textAlign: 'center' }}>
                  No worries! You can study all prerequisites step-by-step in Step 3.
                </ThemedText>
              )}
            </View>
          </View>
        )}

        {/* ============================================================= */}
        {/* STEP 2: MCQ VERIFICATION GATE */}
        {/* ============================================================= */}
        {activeStep === 2 && (
          <View>
            {!isQuizComplete && currentQuestion && (
              <View>
                {/* Progress Header */}
                <View style={styles.quizProgressHeader}>
                  <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                    VERIFICATION QUESTION {currentQuizIdx + 1} OF {quizQuestions.length}
                  </ThemedText>
                  <View style={styles.progressBarTrack}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${((currentQuizIdx + 1) / quizQuestions.length) * 100}%` },
                      ]}
                    />
                  </View>
                </View>

                {/* Question Card */}
                <Card style={styles.questionCard}>
                  <View style={styles.prereqPillBadge}>
                    <Ionicons name="shield-checkmark-outline" size={14} color={Colors.light.primary} style={{ marginRight: 4 }} />
                    <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }} numberOfLines={1}>
                      {currentQuestion.prerequisiteTitle}
                    </ThemedText>
                  </View>

                  <ThemedText variant="sectionHeader" style={{ marginTop: Spacing.sm }}>
                    {currentQuestion.question}
                  </ThemedText>
                </Card>

                {/* Option Buttons */}
                <View style={styles.optionsList}>
                  {currentQuestion.options.map((opt, optIdx) => {
                    const isSelected = selectedOptionId === opt.id;
                    const letter = String.fromCharCode(65 + optIdx);

                    return (
                      <Pressable
                        key={opt.id}
                        disabled={isAnswerChecked}
                        onPress={() => setSelectedOptionId(opt.id)}
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected,
                          isAnswerChecked && opt.is_correct && styles.optionButtonCorrect,
                          isAnswerChecked && isSelected && !opt.is_correct && styles.optionButtonIncorrect,
                        ]}
                      >
                        <View
                          style={[
                            styles.optionLetterBadge,
                            isSelected && styles.optionLetterBadgeSelected,
                            isAnswerChecked && opt.is_correct && styles.optionLetterBadgeCorrect,
                            isAnswerChecked && isSelected && !opt.is_correct && styles.optionLetterBadgeIncorrect,
                          ]}
                        >
                          <ThemedText
                            variant="caption"
                            color={isSelected || isAnswerChecked ? Colors.light.card : Colors.light.textPrimary}
                            style={{ fontWeight: '700' }}
                          >
                            {letter}
                          </ThemedText>
                        </View>

                        <ThemedText
                          variant="body"
                          color={Colors.light.textPrimary}
                          style={{ flex: 1, marginLeft: Spacing.sm }}
                        >
                          {opt.text}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Feedback Sheet (Slide-Up) */}
                {isAnswerChecked && currentResult && (
                  <Card
                    style={[
                      styles.feedbackCard,
                      currentResult.passed ? styles.feedbackCardCorrect : styles.feedbackCardIncorrect,
                    ]}
                  >
                    <View style={styles.feedbackHeaderRow}>
                      <Ionicons
                        name={currentResult.passed ? 'checkmark-circle' : 'alert-circle'}
                        size={24}
                        color={currentResult.passed ? Colors.light.success : Colors.light.error}
                        style={{ marginRight: 8 }}
                      />
                      <ThemedText
                        variant="sectionHeader"
                        color={currentResult.passed ? Colors.light.success : Colors.light.error}
                      >
                        {currentResult.passed
                          ? 'Foundation Verified! ✓'
                          : 'Incorrect — Prerequisite Unchecked ❌'}
                      </ThemedText>
                    </View>

                    {currentResult.explanation && (
                      <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 6, lineHeight: 22 }}>
                        {currentResult.explanation}
                      </ThemedText>
                    )}

                    <Button
                      title={
                        currentQuizIdx < quizQuestions.length - 1
                          ? 'Continue to Next Question →'
                          : 'Complete Verification Quiz →'
                      }
                      variant="primary"
                      onPress={handleNextQuizQuestion}
                      style={{ marginTop: Spacing.md }}
                    />
                  </Card>
                )}

                {/* Verify Answer CTA */}
                {!isAnswerChecked && (
                  <Button
                    title="Check Verification Answer"
                    variant="primary"
                    size="lg"
                    disabled={!selectedOptionId}
                    onPress={handleCheckQuizAnswer}
                    style={{ marginTop: Spacing.lg }}
                  />
                )}
              </View>
            )}

            {/* Quiz Summary Modal / Card */}
            {isQuizComplete && verificationSummary && (
              <Card style={styles.summaryCard}>
                <View style={styles.summaryBadge}>
                  <Ionicons
                    name={verificationSummary.passRate === 100 ? 'trophy' : 'ribbon-outline'}
                    size={36}
                    color={Colors.light.primary}
                  />
                </View>

                <ThemedText variant="screenTitle" style={{ textAlign: 'center', marginTop: Spacing.sm }}>
                  Verification Complete
                </ThemedText>

                <View style={styles.scoreRow}>
                  <ThemedText variant="sectionHeader" color={Colors.light.primary}>
                    {verificationSummary.passed.length} / {quizQuestions.length} Verified
                  </ThemedText>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textSecondary}>
                    ({verificationSummary.passRate}% Pass Rate)
                  </ThemedText>
                </View>

                {verificationSummary.failed.length > 0 ? (
                  <View style={styles.uncheckWarningBox}>
                    <Ionicons name="information-circle" size={20} color={Colors.light.error} style={{ marginRight: 6 }} />
                    <ThemedText variant="caption" color={Colors.light.error} style={{ flex: 1, fontWeight: '600', lineHeight: 18 }}>
                      {verificationSummary.failed.length} item(s) missed were automatically unchecked. Let's study them now in Step 3 so you are 100% prepared!
                    </ThemedText>
                  </View>
                ) : (
                  <View style={styles.successMessageBox}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.light.success} style={{ marginRight: 6 }} />
                    <ThemedText variant="caption" color={Colors.light.success} style={{ flex: 1, fontWeight: '600' }}>
                      All checked foundations verified with 100% accuracy!
                    </ThemedText>
                  </View>
                )}

                <Button
                  title={
                    checkedIds.length === prereqs.length && prereqs.length > 0
                      ? 'Continue to Chapter Scoping 🎉 →'
                      : 'Study Missing Foundations (Step 3) →'
                  }
                  variant="primary"
                  size="lg"
                  onPress={handleProceedAfterQuiz}
                  style={{ marginTop: Spacing.lg }}
                />
              </Card>
            )}
          </View>
        )}

        {/* ============================================================= */}
        {/* STEP 3: LEARN UNKNOWNS (Remediation) */}
        {/* ============================================================= */}
        {activeStep === 3 && (
          <View>
            <Card style={styles.introCard}>
              <View style={styles.cardHeaderRow}>
                <Ionicons name="book-outline" size={22} color={Colors.light.secondary} style={{ marginRight: 8 }} />
                <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
                  Learn Foundation Material
                </ThemedText>
              </View>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4 }}>
                Review the core principles and worked examples below. Once you understand a concept, tap "✓ I've Learned This" to mark it ready.
              </ThemedText>

              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${progressPct}%` }]} />
              </View>
              <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 4 }}>
                {knownCount} of {totalCount} prerequisites ready ({Math.round(progressPct)}%)
              </ThemedText>
            </Card>

            {/* List of Unknown / Unchecked Prerequisites */}
            <View style={styles.unknownsList}>
              {unknownPrereqs.length > 0 ? (
                unknownPrereqs.map((item, idx) => {
                  const isAnswerRevealed = Boolean(revealedUnknownAnswers[item.id]);

                  return (
                    <Card key={item.id} style={styles.learnCard}>
                      {/* Card Title */}
                      <View style={styles.learnCardHeader}>
                        <View style={styles.learnCardIndexBadge}>
                          <ThemedText variant="caption" color={Colors.light.card} style={{ fontWeight: '700' }}>
                            {idx + 1}
                          </ThemedText>
                        </View>
                        <ThemedText variant="sectionHeader" style={{ flex: 1, marginLeft: Spacing.sm }}>
                          {item.title}
                        </ThemedText>
                      </View>

                      {/* Explanation Markdown */}
                      <View style={styles.learnExplanationBox}>
                        <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 22 }}>
                          {item.explanation_markdown}
                        </ThemedText>
                      </View>

                      {/* Worked Example */}
                      {item.worked_example && (
                        <View style={styles.exampleBox}>
                          <View style={styles.exampleHeaderRow}>
                            <Ionicons name="flash-outline" size={16} color={Colors.light.primary} style={{ marginRight: 4 }} />
                            <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                              WORKED EXAMPLE
                            </ThemedText>
                          </View>
                          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: 4, lineHeight: 20 }}>
                            {item.worked_example}
                          </ThemedText>
                        </View>
                      )}

                      {/* Quick Check Question */}
                      {item.quick_check_question && (
                        <View style={styles.quickCheckBox}>
                          <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                            TEST YOURSELF:
                          </ThemedText>
                          <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4 }}>
                            {item.quick_check_question}
                          </ThemedText>

                          {isAnswerRevealed && item.quick_check_answer && (
                            <View style={styles.answerRevealedBox}>
                              <Ionicons name="checkmark-circle" size={16} color={Colors.light.success} style={{ marginRight: 6 }} />
                              <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                                Answer: {item.quick_check_answer}
                              </ThemedText>
                            </View>
                          )}

                          <Pressable
                            onPress={() => toggleRevealUnknownAnswer(item.id)}
                            style={styles.revealAnswerBtn}
                          >
                            <Ionicons
                              name={isAnswerRevealed ? 'eye-off-outline' : 'eye-outline'}
                              size={16}
                              color={Colors.light.primary}
                              style={{ marginRight: 4 }}
                            />
                            <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '600' }}>
                              {isAnswerRevealed ? 'Hide Answer' : 'Reveal Answer'}
                            </ThemedText>
                          </Pressable>
                        </View>
                      )}

                      {/* Action: Mark Learned */}
                      <Button
                        title="✓ I've Learned This — Mark Ready"
                        variant="primary"
                        onPress={() => handleMarkUnknownLearned(item.id)}
                        style={{ marginTop: Spacing.sm }}
                      />
                    </Card>
                  );
                })
              ) : (
                <Card style={styles.allReadyCard}>
                  <Ionicons name="checkmark-circle" size={44} color={Colors.light.success} />
                  <ThemedText variant="sectionHeader" style={{ marginTop: Spacing.sm, textAlign: 'center' }}>
                    All Prerequisites Ready! 🎉
                  </ThemedText>
                  <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: 4 }}>
                    You have mastered every foundation required for Laws of Motion. You are fully prepared to explore the chapter scoping.
                  </ThemedText>
                </Card>
              )}
            </View>

            {/* Bottom Continue to Scoping */}
            <View style={{ marginTop: Spacing.xl }}>
              <Button
                title={
                  unknownPrereqs.length === 0
                    ? 'Continue to Chapter Scoping (Step 4) →'
                    : `Please Study Remaining (${unknownPrereqs.length}) Prerequisites`
                }
                variant="primary"
                size="lg"
                disabled={unknownPrereqs.length > 0}
                onPress={() => setActiveStep(4)}
              />
            </View>
          </View>
        )}

        {/* ============================================================= */}
        {/* STEP 4: FULL CHAPTER SCOPING */}
        {/* ============================================================= */}
        {activeStep === 4 && (
          <View>
            <Card style={styles.introCard}>
              <View style={styles.cardHeaderRow}>
                <Ionicons name="map-outline" size={22} color={Colors.light.primary} style={{ marginRight: 8 }} />
                <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
                  Full Chapter Big-Picture Scoping
                </ThemedText>
              </View>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4 }}>
                Get the bird's-eye view of how all 3 Newton's Laws, friction vectors, and free-body recipes fit together before diving into individual lessons.
              </ThemedText>
            </Card>

            {/* Video Player Card */}
            {stagesData.stage1.scopingVideoUrl && (
              <Card style={styles.videoCard}>
                <View style={styles.videoHeaderRow}>
                  <Ionicons name="logo-youtube" size={24} color={Colors.light.error} style={{ marginRight: 8 }} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                    7–10m Visual Overview: Laws of Motion
                  </ThemedText>
                </View>
                <View style={styles.videoPlaceholder}>
                  <Ionicons name="play-circle" size={54} color={Colors.light.primary} />
                  <ThemedText variant="bodySemiBold" color={Colors.light.primary} style={{ marginTop: 8 }}>
                    Watch Big-Picture Overview
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ marginTop: 2 }}>
                    {stagesData.stage1.scopingVideoUrl}
                  </ThemedText>
                </View>
              </Card>
            )}

            {/* Scoping Notes */}
            {stagesData.stage1.scopingNotesMarkdown && (
              <Card style={styles.notesCard}>
                <ThemedText variant="sectionHeader" style={{ marginBottom: Spacing.xs }}>
                  Chapter Blueprint
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 22 }}>
                  {stagesData.stage1.scopingNotesMarkdown}
                </ThemedText>
              </Card>
            )}

            {/* Big-Picture Roadmap Cards */}
            <ThemedText variant="sectionHeader" style={{ marginTop: Spacing.md, marginBottom: Spacing.sm }}>
              Sequential Chapter Roadmap
            </ThemedText>
            <View style={styles.mapItemsGrid}>
              {stagesData.stage1.scopingMapItems.map((item, idx) => (
                <Card key={item.id} style={styles.mapCard}>
                  <View style={styles.mapCardNumberBadge}>
                    <ThemedText variant="caption" color={Colors.light.card} style={{ fontWeight: '700' }}>
                      {idx + 1}
                    </ThemedText>
                  </View>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: 6 }}>
                    {item.title}
                  </ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                    {item.description}
                  </ThemedText>
                </Card>
              ))}
            </View>

            {/* Actions */}
            <View style={{ marginTop: Spacing.xl, gap: Spacing.sm }}>
              <Button
                title="Complete Stage 1 & Unlock Concepts 🎉"
                variant="primary"
                size="lg"
                onPress={handleFinishScoping}
              />
              <Button
                title="← Back to Prerequisites Review"
                variant="outline"
                onPress={() => setActiveStep(3)}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* ============================================================= */}
      {/* 2-MINUTE PREREQUISITE MICRO-PAGE MODAL */}
      {/* ============================================================= */}
      <Modal visible={isMicroModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                  2-MINUTE MICRO-PAGE
                </ThemedText>
                <ThemedText variant="sectionHeader" style={{ marginTop: 2 }}>
                  {selectedPrereq?.title}
                </ThemedText>
              </View>
              <Pressable onPress={() => setIsMicroModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Micro Explanation */}
              <View style={styles.microSection}>
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                  CORE PRINCIPLE:
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4, lineHeight: 22 }}>
                  {selectedPrereq?.explanation_markdown}
                </ThemedText>
              </View>

              {/* Worked Example */}
              {selectedPrereq?.worked_example && (
                <View style={styles.exampleBox}>
                  <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                    WORKED EXAMPLE:
                  </ThemedText>
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} style={{ marginTop: 2 }}>
                    {selectedPrereq.worked_example}
                  </ThemedText>
                </View>
              )}

              {/* Quick-Check Verification */}
              {selectedPrereq?.quick_check_question && (
                <View style={styles.quickCheckBox}>
                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                    QUICK CHECK (TEST YOURSELF):
                  </ThemedText>
                  <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4 }}>
                    {selectedPrereq.quick_check_question}
                  </ThemedText>

                  {showMicroAnswer && selectedPrereq.quick_check_answer && (
                    <View style={styles.answerRevealedBox}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.light.success} style={{ marginRight: 6 }} />
                      <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                        {selectedPrereq.quick_check_answer}
                      </ThemedText>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

            {/* Modal Bottom Actions */}
            <View style={styles.modalActions}>
              {!showMicroAnswer ? (
                <Button
                  title="Check Answer & Mark Ready [✓]"
                  variant="primary"
                  onPress={handleMicroPageSolve}
                  style={{ width: '100%' }}
                />
              ) : (
                <Button
                  title="Done — Prerequisite Marked [✓]"
                  variant="secondary"
                  onPress={() => setIsMicroModalVisible(false)}
                  style={{ width: '100%' }}
                />
              )}
            </View>
          </View>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  backButton: {
    padding: Spacing.xs,
  },
  stepPill: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  introCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: Colors.light.border,
    borderRadius: Radii.pill,
    marginTop: Spacing.md,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
    borderRadius: Radii.pill,
  },
  prereqList: {
    gap: Spacing.md,
  },
  prereqCard: {
    padding: Spacing.md,
    borderColor: Colors.light.border,
  },
  prereqCardChecked: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  prereqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkTouchArea: {
    paddingTop: 2,
  },
  prereqActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  learnMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  knownBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  quizProgressHeader: {
    marginBottom: Spacing.md,
  },
  questionCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  prereqPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  optionsList: {
    gap: Spacing.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  optionButtonSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionButtonCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  optionButtonIncorrect: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  optionLetterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetterBadgeSelected: {
    backgroundColor: Colors.light.primary,
  },
  optionLetterBadgeCorrect: {
    backgroundColor: Colors.light.success,
  },
  optionLetterBadgeIncorrect: {
    backgroundColor: Colors.light.error,
  },
  feedbackCard: {
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
  },
  feedbackCardCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  feedbackCardIncorrect: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  summaryBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  uncheckWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.errorBg,
    borderRadius: Radii.sm,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  successMessageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    borderRadius: Radii.sm,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  unknownsList: {
    gap: Spacing.lg,
  },
  learnCard: {
    padding: Spacing.md,
  },
  learnCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  learnCardIndexBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  learnExplanationBox: {
    marginBottom: Spacing.md,
  },
  exampleBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: Spacing.md,
  },
  exampleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickCheckBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginBottom: Spacing.md,
  },
  answerRevealedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.successBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  revealAnswerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: 4,
  },
  allReadyCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  videoCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  videoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  videoPlaceholder: {
    height: 180,
    backgroundColor: Colors.light.primaryLight,
    borderRadius: Radii.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  notesCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  mapItemsGrid: {
    gap: Spacing.sm,
  },
  mapCard: {
    padding: Spacing.md,
  },
  mapCardNumberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.light.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: Spacing.lg,
    maxHeight: '85%',
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingBottom: Spacing.sm,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  microSection: {
    marginBottom: Spacing.md,
  },
  modalActions: {
    marginTop: Spacing.md,
  },
});
