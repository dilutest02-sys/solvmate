import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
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
  ChapterFullStages,
  CurriculumConceptUnit,
  CurriculumProcedureUnit,
  fetchChapterFullStages,
  markUnitCompleted,
} from '@/lib/api/curriculum';
import {
  CoreIdeaAnchor,
  evaluateHigherOrderExplanation,
  extractDefaultAnchorsFromExpectedAnswer,
  HigherOrderEvaluationResult,
} from '@/lib/evaluation/higher-order-matcher';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'student';
  text: string;
  timestamp: string;
  zone?: 'pass_and_polish' | 'partial_lock_in' | 'guided_hint';
  polishTip?: string | null;
  scorePct?: number;
}

interface PracticeQuestionItem {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export default function LessonUnitRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ unitId?: string; type?: string }>();
  const unitId = params.unitId || 'concept-laws-1';
  const unitType = params.type || 'concept';

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [conceptUnit, setConceptUnit] = useState<CurriculumConceptUnit | null>(null);
  const [procedureUnit, setProcedureUnit] = useState<CurriculumProcedureUnit | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Chat State (Step 3)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [lockedAnchorIds, setLockedAnchorIds] = useState<string[]>([]);
  const [evaluationResult, setEvaluationResult] = useState<HigherOrderEvaluationResult | null>(null);
  const [hasPassedChat, setHasPassedChat] = useState<boolean>(false);
  const [voiceNoticeVisible, setVoiceNoticeVisible] = useState<boolean>(false);
  const scrollViewRef = useRef<any>(null);

  // Practice Quiz State (Step 4)
  const [currentQuizIdx, setCurrentQuizIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [isUnitFinished, setIsUnitFinished] = useState<boolean>(false);

  useEffect(() => {
    async function load() {
      try {
        const full = await fetchChapterFullStages(DEFAULT_CHAPTER_ID);
        setStagesData(full);

        if (unitType === 'concept' && full) {
          const c = full.stage2.concepts.find((item) => item.id === unitId) || full.stage2.concepts[0];
          setConceptUnit(c);
          initChat(c.higher_order_prompt, c.title);
        } else if (unitType === 'procedure' && full) {
          const p = full.stage3.procedures.find((item) => item.id === unitId) || full.stage3.procedures[0];
          setProcedureUnit(p);
          initChat(p.higher_order_prompt, p.title);
        }
      } catch (err) {
        console.warn('[LessonUnit] Load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [unitId, unitType]);

  const initChat = (prompt: string | null | undefined, unitTitle: string) => {
    const initialPrompt = prompt || `Explain in your own words the core mechanism behind ${unitTitle} and why it matters in physics.`;
    setChatMessages([
      {
        id: 'msg-init',
        sender: 'bot',
        text: `Hello! Let's verify your higher-order conceptual understanding of ${unitTitle}.\n\n${initialPrompt}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const currentTitle = conceptUnit?.title || procedureUnit?.title || 'Lesson Unit';
  const videoUrl = conceptUnit?.video_url || procedureUnit?.video_url || 'https://www.youtube.com/watch?v=kKKM8Y-u7ds';
  const expectedAnswer = conceptUnit?.higher_order_expected_answer || 'Forces cause accelerations proportionally; without external force velocity is unchanged.';
  const anchors: CoreIdeaAnchor[] = (conceptUnit?.higher_order_anchors_json || procedureUnit?.higher_order_anchors_json || []) as CoreIdeaAnchor[];

  // Practice questions for Step 4
  const practiceQuestions: PracticeQuestionItem[] = [
    {
      id: 'pq-1',
      prompt: `Regarding ${currentTitle}, what happens to an object when the net external force acting on it is exactly zero?`,
      options: [
        'It maintains constant velocity (speed and direction remain unchanged)',
        'It immediately decelerates to rest',
        'It accelerates perpendicularly to its displacement',
        'It gains continuous kinetic energy',
      ],
      correctAnswer: 'It maintains constant velocity (speed and direction remain unchanged)',
      explanation: "By Newton's First Law, an object in motion continues at constant velocity unless acted upon by a non-zero net external force.",
    },
    {
      id: 'pq-2',
      prompt: 'If a 10 N net force is applied to a 2 kg block on a smooth floor, what is its acceleration?',
      options: ['5 m/s²', '20 m/s²', '0.2 m/s²', '8 m/s²'],
      correctAnswer: '5 m/s²',
      explanation: 'Using Newton Second Law F = ma, a = F / m = 10 N / 2 kg = 5 m/s².',
    },
  ];

  // Submit response to Higher-Order Thinking Chat (Step 3)
  const handleSendResponse = () => {
    if (!inputText.trim()) return;

    const studentText = inputText.trim();
    setInputText('');

    const newStudentMsg: ChatMessage = {
      id: `msg-student-${Date.now()}`,
      sender: 'student',
      text: studentText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Run Zero-AI 65% Anchor Matcher
    const activeAnchors = anchors.length > 0 ? anchors : extractDefaultAnchorsFromExpectedAnswer(expectedAnswer);
    const evalResult = evaluateHigherOrderExplanation({
      studentText,
      anchors: activeAnchors,
      previouslyLockedAnchorIds: lockedAnchorIds,
    });

    setEvaluationResult(evalResult);
    setLockedAnchorIds(evalResult.matchedAnchorIds);

    const botReply: ChatMessage = {
      id: `msg-bot-${Date.now()}`,
      sender: 'bot',
      text: evalResult.feedbackMessage + (evalResult.nudgePrompt ? `\n\n👉 Focus hint: ${evalResult.nudgePrompt}` : ''),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      zone: evalResult.zone,
      polishTip: evalResult.polishTip,
      scorePct: evalResult.scorePct,
    };

    if (evalResult.passed) {
      setHasPassedChat(true);
    }

    setChatMessages((prev) => [...prev, newStudentMsg, botReply]);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 150);
  };

  // Practice Quiz Answer Selection
  const handleSelectQuizOption = (opt: string) => {
    if (isAnswerRevealed) return;
    setSelectedOption(opt);
  };

  const handleVerifyQuizAnswer = () => {
    if (!selectedOption) return;
    setIsAnswerRevealed(true);
    if (selectedOption === practiceQuestions[currentQuizIdx].correctAnswer) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuizQuestion = async () => {
    if (currentQuizIdx < practiceQuestions.length - 1) {
      setCurrentQuizIdx((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerRevealed(false);
    } else {
      // Finished all practice questions!
      setIsUnitFinished(true);
      await markUnitCompleted(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID, unitId);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header & 4-Step Stepping Stones */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>
        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
            {unitType === 'concept' ? 'STAGE 2 CONCEPT' : 'STAGE 3 PROCEDURE'}
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
            {currentTitle}
          </ThemedText>
        </View>

        {/* 4-Step Stepping Stone Indicators */}
        <View style={styles.stepsPillRow}>
          {[1, 2, 3, 4].map((stepNum) => {
            const isDone = activeStep > stepNum || (stepNum === 3 && hasPassedChat) || (stepNum === 4 && isUnitFinished);
            const isCur = activeStep === stepNum;
            return (
              <Pressable
                key={stepNum}
                onPress={() => {
                  if (stepNum <= activeStep || hasPassedChat) {
                    setActiveStep(stepNum as 1 | 2 | 3 | 4);
                  }
                }}
                style={[
                  styles.stepMiniCircle,
                  isDone && styles.stepMiniCircleDone,
                  isCur && styles.stepMiniCircleActive,
                ]}
              >
                <ThemedText
                  variant="caption"
                  color={isDone || isCur ? '#FFFFFF' : Colors.light.textSubdued}
                  style={{ fontWeight: '700', fontSize: 11 }}
                >
                  {isDone ? '✓' : stepNum}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Step Sub-Header */}
      <View style={styles.stepTitleBar}>
        <Ionicons
          name={
            activeStep === 1
              ? 'play-circle-outline'
              : activeStep === 2
              ? 'images-outline'
              : activeStep === 3
              ? 'chatbubble-ellipses-outline'
              : 'checkbox-outline'
          }
          size={18}
          color={Colors.light.primary}
          style={{ marginRight: 6 }}
        />
        <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
          {activeStep === 1 && 'Step 1: Watch Short Video (7–10m)'}
          {activeStep === 2 && 'Step 2: Visual Notes & Examples'}
          {activeStep === 3 && 'Step 3: Higher-Order Thinking Chat (65% Pass)'}
          {activeStep === 4 && 'Step 4: Practice Quiz'}
        </ThemedText>
      </View>

      {/* ============================================================= */}
      {/* STEP 1: WATCH VIDEO */}
      {/* ============================================================= */}
      {activeStep === 1 && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          <Card style={styles.videoPlayerCard}>
            <View style={styles.videoHeaderRow}>
              <Ionicons name="logo-youtube" size={24} color={Colors.light.error} style={{ marginRight: 8 }} />
              <ThemedText variant="bodySemiBold" style={{ flex: 1 }}>
                Visual Lesson Video: {currentTitle}
              </ThemedText>
            </View>
            <View style={styles.videoPlayerPlaceholder}>
              <Ionicons name="play" size={48} color="#FFFFFF" />
              <ThemedText variant="bodySemiBold" color="#FFFFFF" style={{ marginTop: 8 }}>
                Tap to Watch on YouTube
              </ThemedText>
              <ThemedText variant="caption" color="rgba(255,255,255,0.8)" style={{ marginTop: 4 }}>
                {videoUrl}
              </ThemedText>
            </View>
          </Card>

          <Card style={styles.keyTakeawaysCard}>
            <ThemedText variant="sectionHeader" style={{ marginBottom: Spacing.sm }}>
              Key Video Takeaways
            </ThemedText>
            <View style={styles.takeawayRow}>
              <View style={styles.bulletDot} />
              <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                {conceptUnit?.summary || procedureUnit?.recipe_markdown || 'Master the primary scientific relationship, units, and conditions.'}
              </ThemedText>
            </View>
            <View style={styles.takeawayRow}>
              <View style={styles.bulletDot} />
              <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                Understand common NEET/JEE distractor traps and sign convention errors.
              </ThemedText>
            </View>
          </Card>

          <Button
            title="Next: Visual Notes & Examples →"
            variant="primary"
            size="lg"
            onPress={() => setActiveStep(2)}
            style={{ marginTop: Spacing.lg }}
          />
        </ScrollView>
      )}

      {/* ============================================================= */}
      {/* STEP 2: VISUAL NOTES & EXAMPLES */}
      {/* ============================================================= */}
      {activeStep === 2 && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          <Card style={styles.notesCard}>
            <ThemedText variant="sectionHeader" style={{ marginBottom: Spacing.sm }}>
              Visual Summary & Worked Examples
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 24 }}>
              {conceptUnit?.summary || procedureUnit?.recipe_markdown}
            </ThemedText>
          </Card>

          {/* Procedure Recipe Steps if available */}
          {procedureUnit?.recipe_steps && procedureUnit.recipe_steps.length > 0 && (
            <Card style={styles.recipeCard}>
              <ThemedText variant="sectionHeader" style={{ marginBottom: Spacing.sm }}>
                Step-by-Step Problem Recipe
              </ThemedText>
              {procedureUnit.recipe_steps.map((st, i) => (
                <View key={i} style={styles.recipeStepRow}>
                  <View style={styles.recipeStepBadge}>
                    <ThemedText variant="caption" color="#FFFFFF" style={{ fontWeight: '700' }}>
                      {i + 1}
                    </ThemedText>
                  </View>
                  <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                    {st}
                  </ThemedText>
                </View>
              ))}
            </Card>
          )}

          <View style={{ marginTop: Spacing.lg, gap: Spacing.sm }}>
            <Button
              title="Next: Higher-Order Thinking Chat (65%) →"
              variant="primary"
              size="lg"
              onPress={() => setActiveStep(3)}
            />
            <Button
              title="← Back to Video"
              variant="outline"
              onPress={() => setActiveStep(1)}
            />
          </View>
        </ScrollView>
      )}

      {/* ============================================================= */}
      {/* STEP 3: HIGHER-ORDER THINKING CHAT (ZERO-AI 65% ANCHOR MATCHER) */}
      {/* ============================================================= */}
      {activeStep === 3 && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          {/* Locked-in Anchors Header */}
          <View style={styles.anchorsBar}>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
              CORE IDEA ANCHORS (65% THRESHOLD):
            </ThemedText>
            <View style={styles.anchorsPillsRow}>
              {anchors.map((anchor) => {
                const isLocked = lockedAnchorIds.includes(anchor.id);
                return (
                  <View
                    key={anchor.id}
                    style={[
                      styles.anchorPill,
                      isLocked ? styles.anchorPillLocked : styles.anchorPillMissing,
                    ]}
                  >
                    <Ionicons
                      name={isLocked ? 'checkmark-circle' : 'ellipse-outline'}
                      size={14}
                      color={isLocked ? Colors.light.success : Colors.light.textSubdued}
                      style={{ marginRight: 4 }}
                    />
                    <ThemedText
                      variant="caption"
                      color={isLocked ? Colors.light.success : Colors.light.textSecondary}
                      style={{ fontWeight: isLocked ? '700' : '500' }}
                    >
                      {anchor.label}
                    </ThemedText>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Chat Messages */}
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.chatScroll}
            showsVerticalScrollIndicator={false}
          >
            {chatMessages.map((msg) => {
              const isStudent = msg.sender === 'student';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageBubbleWrapper,
                    isStudent ? styles.msgAlignStudent : styles.msgAlignBot,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isStudent ? styles.msgBubbleStudent : styles.msgBubbleBot,
                    ]}
                  >
                    <ThemedText
                      variant="body"
                      color={isStudent ? '#FFFFFF' : Colors.light.textPrimary}
                      style={{ lineHeight: 22 }}
                    >
                      {msg.text}
                    </ThemedText>

                    {/* Polish Tip Banner if Passed */}
                    {msg.polishTip && (
                      <View style={styles.polishTipBox}>
                        <Ionicons name="sparkles" size={16} color={Colors.light.secondary} style={{ marginRight: 4 }} />
                        <ThemedText variant="caption" color={Colors.light.secondary} style={{ flex: 1, fontWeight: '600' }}>
                          Polish Detail: {msg.polishTip}
                        </ThemedText>
                      </View>
                    )}

                    <ThemedText
                      variant="caption"
                      color={isStudent ? 'rgba(255,255,255,0.7)' : Colors.light.textSubdued}
                      style={{ alignSelf: 'flex-end', marginTop: 4, fontSize: 11 }}
                    >
                      {msg.timestamp}
                    </ThemedText>
                  </View>
                </View>
              );
            })}

            {/* Pass Banner & Proceed Button */}
            {hasPassedChat && (
              <Card style={styles.passBannerCard}>
                <View style={styles.passHeaderRow}>
                  <Ionicons name="checkmark-circle" size={28} color={Colors.light.success} style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                      Higher-Order Check Passed! ({evaluationResult?.scorePct || 100}%)
                    </ThemedText>
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      You demonstrated the core physical reasoning. Proceed to the practice quiz!
                    </ThemedText>
                  </View>
                </View>
                <Button
                  title="Unlock Practice Quiz →"
                  variant="primary"
                  size="md"
                  onPress={() => setActiveStep(4)}
                  style={{ marginTop: Spacing.sm }}
                />
              </Card>
            )}
          </ScrollView>

          {/* Voice Helper Tip Modal/Toast */}
          {voiceNoticeVisible && (
            <View style={styles.voiceToast}>
              <Ionicons name="mic-circle" size={24} color={Colors.light.secondary} style={{ marginRight: 8 }} />
              <ThemedText variant="caption" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                Tap the microphone icon on your keyboard to dictate your answer! Our fuzzy matcher forgives slips like "accelerashun" or "inertya".
              </ThemedText>
              <Pressable onPress={() => setVoiceNoticeVisible(false)}>
                <Ionicons name="close" size={18} color={Colors.light.textSecondary} />
              </Pressable>
            </View>
          )}

          {/* Chat Composer */}
          <View style={styles.composerBar}>
            <Pressable
              style={styles.voiceBtn}
              onPress={() => setVoiceNoticeVisible((prev) => !prev)}
            >
              <Ionicons name="mic-outline" size={22} color={Colors.light.secondary} />
            </Pressable>

            <TextInput
              style={styles.composerInput}
              placeholder="Type your explanation or dictate..."
              placeholderTextColor={Colors.light.textSubdued}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />

            <Pressable
              disabled={!inputText.trim()}
              onPress={handleSendResponse}
              style={[
                styles.sendBtn,
                !inputText.trim() && styles.sendBtnDisabled,
              ]}
            >
              <Ionicons name="send" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* ============================================================= */}
      {/* STEP 4: PRACTICE QUIZ */}
      {/* ============================================================= */}
      {activeStep === 4 && (
        <ScrollView contentContainerStyle={styles.stepContent}>
          {!isUnitFinished ? (
            <View>
              {/* Quiz Progress */}
              <View style={styles.quizProgressBarRow}>
                <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                  QUESTION {currentQuizIdx + 1} OF {practiceQuestions.length}
                </ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSubdued}>
                  Score: {quizScore}/{practiceQuestions.length}
                </ThemedText>
              </View>

              {/* Question Card */}
              <Card style={styles.questionCard}>
                <ThemedText variant="questionPrompt" color={Colors.light.textPrimary} style={{ lineHeight: 26 }}>
                  {practiceQuestions[currentQuizIdx].prompt}
                </ThemedText>

                {/* Options */}
                <View style={styles.optionsList}>
                  {practiceQuestions[currentQuizIdx].options.map((opt, i) => {
                    const isSelected = selectedOption === opt;
                    const isCorrect = opt === practiceQuestions[currentQuizIdx].correctAnswer;

                    return (
                      <Pressable
                        key={i}
                        disabled={isAnswerRevealed}
                        onPress={() => handleSelectQuizOption(opt)}
                        style={[
                          styles.optionItem,
                          isSelected && styles.optionItemSelected,
                          isAnswerRevealed && isCorrect && styles.optionItemCorrect,
                          isAnswerRevealed && isSelected && !isCorrect && styles.optionItemWrong,
                        ]}
                      >
                        <View style={styles.optionLetterBox}>
                          <ThemedText variant="caption" style={{ fontWeight: '700' }}>
                            {String.fromCharCode(65 + i)}
                          </ThemedText>
                        </View>
                        <ThemedText variant="body" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                          {opt}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Answer Explanation */}
                {isAnswerRevealed && (
                  <View style={styles.explanationBox}>
                    <ThemedText variant="bodySemiBold" color={Colors.light.primary}>
                      Explanation:
                    </ThemedText>
                    <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 2 }}>
                      {practiceQuestions[currentQuizIdx].explanation}
                    </ThemedText>
                  </View>
                )}
              </Card>

              {/* Bottom Quiz Action Button */}
              {!isAnswerRevealed ? (
                <Button
                  title="Verify Answer"
                  variant="primary"
                  size="lg"
                  disabled={!selectedOption}
                  onPress={handleVerifyQuizAnswer}
                  style={{ marginTop: Spacing.lg }}
                />
              ) : (
                <Button
                  title={currentQuizIdx < practiceQuestions.length - 1 ? 'Next Question →' : 'Complete Unit 🎉'}
                  variant="primary"
                  size="lg"
                  onPress={handleNextQuizQuestion}
                  style={{ marginTop: Spacing.lg }}
                />
              )}
            </View>
          ) : (
            /* Unit Finished Summary */
            <Card style={styles.completionCard}>
              <Ionicons name="trophy" size={54} color={Colors.light.secondary} />
              <ThemedText variant="screenTitle" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
                Unit Complete! 🎉
              </ThemedText>
              <ThemedText variant="body" color={Colors.light.textSecondary} style={{ textAlign: 'center', marginTop: 4 }}>
                You have mastered all 4 stepping stones for <ThemedText variant="bodySemiBold">{currentTitle}</ThemedText>!
              </ThemedText>

              <View style={styles.scoreSummaryBox}>
                <ThemedText variant="caption" color={Colors.light.textSubdued} style={{ fontWeight: '700' }}>
                  PRACTICE QUIZ ACCURACY:
                </ThemedText>
                <ThemedText variant="screenTitle" color={Colors.light.primary} style={{ marginTop: 2 }}>
                  {Math.round((quizScore / practiceQuestions.length) * 100)}%
                </ThemedText>
              </View>

              <Button
                title="Return to Chapter Stepping Stones"
                variant="primary"
                size="lg"
                onPress={() => router.replace('/(student)/curriculum' as any)}
                style={{ width: '100%', marginTop: Spacing.xl }}
              />
            </Card>
          )}
        </ScrollView>
      )}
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
  stepsPillRow: {
    flexDirection: 'row',
    gap: 6,
  },
  stepMiniCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepMiniCircleActive: {
    backgroundColor: Colors.light.primary,
  },
  stepMiniCircleDone: {
    backgroundColor: Colors.light.success,
  },
  stepTitleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  stepContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  videoPlayerCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  videoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  videoPlayerPlaceholder: {
    height: 190,
    backgroundColor: '#0F172A',
    borderRadius: Radii.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyTakeawaysCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  takeawayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.xs,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.light.primary,
    marginTop: 8,
    marginRight: 8,
  },
  notesCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  recipeCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  recipeStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.sm,
  },
  recipeStepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  anchorsBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  anchorsPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  anchorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  anchorPillLocked: {
    backgroundColor: '#DCFCE7',
    borderColor: Colors.light.success,
  },
  anchorPillMissing: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
  },
  chatScroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  messageBubbleWrapper: {
    marginBottom: Spacing.md,
    width: '100%',
  },
  msgAlignStudent: {
    alignItems: 'flex-end',
  },
  msgAlignBot: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '85%',
    padding: Spacing.md,
    borderRadius: Radii.md,
    ...Shadows.sm,
  },
  msgBubbleStudent: {
    backgroundColor: Colors.light.primary,
    borderBottomRightRadius: 2,
  },
  msgBubbleBot: {
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderBottomLeftRadius: 2,
  },
  polishTipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    marginTop: Spacing.sm,
  },
  passBannerCard: {
    padding: Spacing.md,
    backgroundColor: '#DCFCE7',
    borderColor: Colors.light.success,
    borderWidth: 1,
    marginTop: Spacing.sm,
  },
  passHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voiceToast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.secondary,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: Spacing.xs,
  },
  voiceBtn: {
    padding: Spacing.xs,
  },
  composerInput: {
    flex: 1,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    fontSize: 14,
    color: Colors.light.textPrimary,
    maxHeight: 90,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.light.borderStrong,
  },
  quizProgressBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  questionCard: {
    padding: Spacing.md,
  },
  optionsList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  optionItemSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionItemCorrect: {
    borderColor: Colors.light.success,
    backgroundColor: '#DCFCE7',
  },
  optionItemWrong: {
    borderColor: Colors.light.error,
    backgroundColor: '#FEE2E2',
  },
  optionLetterBox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.light.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  explanationBox: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.sm,
  },
  completionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  scoreSummaryBox: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.light.primaryLight,
    borderRadius: Radii.md,
    alignItems: 'center',
    width: '100%',
  },
});
