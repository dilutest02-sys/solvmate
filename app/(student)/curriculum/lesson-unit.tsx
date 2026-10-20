import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  InteractiveSlideDeck,
  VisualNoteSlide,
} from '@/components/curriculum/InteractiveSlideDeck';
import {
  SingleQuestionQuizResult,
  SingleQuestionStage,
} from '@/components/learning/SingleQuestionStage';
import {
  ChapterFullStages,
  CurriculumConceptUnit,
  CurriculumProcedureUnit,
  convertProcedureToSlides,
  fetchChapterFullStages,
  markUnitCompleted,
} from '@/lib/api/curriculum';
import {
  CoreIdeaAnchor,
  HigherOrderEvaluationResult,
  evaluateHigherOrderExplanation,
  extractDefaultAnchorsFromExpectedAnswer,
} from '@/lib/evaluation/higher-order-matcher';
import { createInitialReviewQueueEntry } from '@/lib/fsrs/review-queue-logic';
import { appStorage } from '@/lib/storage';
import { Question } from '@/types/database';
import { useStudySessionContext } from '@/contexts/StudySessionContext';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';
const STORAGE_KEY_REVIEW_QUEUE = '@solvmate:review_queue';
const STORAGE_KEY_CONCEPT_MASTERY = '@solvmate:concept_mastery';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'student';
  text: string;
  timestamp: string;
  zone?: 'pass_and_polish' | 'partial_lock_in' | 'guided_hint';
  polishTip?: string | null;
  scorePct?: number;
}

export default function LessonUnitRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    unitId?: string;
    conceptId?: string;
    type?: string;
    initialPhase?: string;
  }>();
  const unitId = params.conceptId || params.unitId || 'concept-laws-1';
  const unitType = params.type || 'concept';
  const initialPhase = params.initialPhase
    ? (Math.min(4, Math.max(1, parseInt(params.initialPhase, 10))) as 1 | 2 | 3 | 4)
    : 1;

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(initialPhase);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const { setScreenContext, recordInteraction } = useStudySessionContext();

  useEffect(() => {
    if (activeStep === 1) {
      setScreenContext(isVideoPlaying ? { type: 'video_playing' } : { type: 'video_paused' });
    } else {
      setScreenContext({ type: 'interactive' });
    }
  }, [activeStep, isVideoPlaying, setScreenContext]);
  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [conceptUnit, setConceptUnit] = useState<CurriculumConceptUnit | null>(null);
  const [procedureUnit, setProcedureUnit] = useState<CurriculumProcedureUnit | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Chat State (Phase 3: Think & Explain)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [lockedAnchorIds, setLockedAnchorIds] = useState<string[]>([]);
  const [evaluationResult, setEvaluationResult] = useState<HigherOrderEvaluationResult | null>(null);
  const [hasPassedChat, setHasPassedChat] = useState<boolean>(false);
  const [turnCount, setTurnCount] = useState<number>(0);
  const [isGuidedCoachRevealActive, setIsGuidedCoachRevealActive] = useState<boolean>(false);
  const [voiceNoticeVisible, setVoiceNoticeVisible] = useState<boolean>(false);
  const scrollViewRef = useRef<any>(null);

  // Practice Quiz State (Phase 4: 1-Question-at-a-Time Quiz)
  const [isUnitFinished, setIsUnitFinished] = useState<boolean>(false);
  const [finalQuizAccuracy, setFinalQuizAccuracy] = useState<number>(0);

  useEffect(() => {
    async function load() {
      try {
        const full = await fetchChapterFullStages(DEFAULT_CHAPTER_ID);
        setStagesData(full);

        if (unitType === 'concept' && full) {
          const c =
            full.stage2.concepts.find(
              (item) =>
                item.id === unitId ||
                item.id.toLowerCase().includes(unitId.toLowerCase()) ||
                unitId.toLowerCase().includes(item.id.toLowerCase())
            ) ||
            (unitId.includes('2') || unitId.includes('newton') || unitId.includes('component') || unitId.includes('friction')
              ? full.stage2.concepts[1] || full.stage2.concepts[0]
              : full.stage2.concepts[0]);
          setConceptUnit(c);
          initChat(c.higher_order_prompt, c.title);
        } else if (unitType === 'procedure' && full) {
          const p =
            full.stage3.procedures.find((item) => item.id === unitId) || full.stage3.procedures[0];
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
    const initialPrompt =
      prompt ||
      `Explain in your own words the core mechanism behind ${unitTitle} and why it matters in physics.`;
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
  const videoUrl =
    conceptUnit?.video_url || procedureUnit?.video_url || 'https://www.youtube.com/watch?v=kKKM8Y-u7ds';
  const expectedAnswer =
    conceptUnit?.higher_order_expected_answer ||
    procedureUnit?.recipe_markdown ||
    'Forces cause accelerations proportionally; without external force velocity is unchanged.';
  const anchors: CoreIdeaAnchor[] = useMemo(() => {
    const raw = conceptUnit?.higher_order_anchors_json || procedureUnit?.higher_order_anchors_json;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw as CoreIdeaAnchor[];
    }
    return extractDefaultAnchorsFromExpectedAnswer(expectedAnswer);
  }, [conceptUnit, procedureUnit, expectedAnswer]);

  // Slides for Phase 2 (Brilliant.org Micro-Slides)
  const visualSlides: VisualNoteSlide[] = useMemo(() => {
    if (unitType === 'procedure' && procedureUnit) {
      return convertProcedureToSlides(procedureUnit);
    }
    if (
      conceptUnit?.visual_notes_json &&
      Array.isArray(conceptUnit.visual_notes_json) &&
      conceptUnit.visual_notes_json.length > 0
    ) {
      return conceptUnit.visual_notes_json as VisualNoteSlide[];
    }
    return [
      {
        id: 'slide-fallback-1',
        title: `${currentTitle} — Core Principles`,
        slideType: 'concept_summary',
        content: conceptUnit?.summary || 'Key scientific takeaway and definitions.',
        keyFormula: {
          formula: 'F_net = m · a',
          label: 'Fundamental Law',
          takeaway: 'Net external force governs instantaneous rate of momentum change.',
        },
      },
    ];
  }, [unitType, conceptUnit, procedureUnit, currentTitle]);

  // Seeded practice questions for Phase 4 (Single-Question-at-a-Time Runner)
  const practiceQuestions: Question[] = useMemo(() => {
    return [
      {
        id: `${unitId}-q1`,
        deck_id: `deck-${unitId}`,
        question_type: 'mcq',
        cognitive_level: 2,
        prompt_text: `Regarding ${currentTitle}, what happens to an object when the net external force acting on it is exactly zero?`,
        options_json: [
          {
            id: 'A',
            text: 'It maintains constant velocity (speed and direction remain unchanged)',
          },
          {
            id: 'B',
            text: 'It immediately decelerates to rest',
            misconception_note:
              'Confuses Aristotelian mechanics with Newtonian mechanics; no force is required to sustain constant velocity.',
          },
          {
            id: 'C',
            text: 'It accelerates perpendicularly to its displacement',
            misconception_note: 'Acceleration requires a non-zero net external force.',
          },
          {
            id: 'D',
            text: 'It gains continuous kinetic energy',
            misconception_note: 'Without work done by a net force, kinetic energy remains constant.',
          },
        ],
        correct_answer: 'A',
        accepted_variations: ['It maintains constant velocity (speed and direction remain unchanged)'],
        explanation:
          "By Newton's First Law, an object in motion continues at constant velocity unless acted upon by a non-zero net external force.",
        hints: ['Consider Newton First Law: net force F_net = 0 implies acceleration a = 0.'],
        diagnostic_followup_json: null,
        sort_order: 1,
        created_at: new Date().toISOString(),
      },
      {
        id: `${unitId}-q2`,
        deck_id: `deck-${unitId}`,
        question_type: 'one_word',
        cognitive_level: 2,
        prompt_text:
          'Name the fundamental physical property of a mass that resists changes to its state of rest or uniform motion.',
        options_json: [],
        correct_answer: 'inertia',
        accepted_variations: ['law of inertia', 'inertial mass', 'inertia'],
        explanation: 'Inertia is the inherent tendency of an object to resist changes in its velocity.',
        hints: ['It is directly proportional to mass and is the cornerstone of Newton First Law.'],
        diagnostic_followup_json: null,
        sort_order: 2,
        created_at: new Date().toISOString(),
      },
      {
        id: `${unitId}-q3`,
        deck_id: `deck-${unitId}`,
        question_type: 'mcq',
        cognitive_level: 3,
        prompt_text:
          'A 5 kg block moves on a frictionless horizontal floor with constant speed 4 m/s. What net horizontal force is required to keep it moving at 4 m/s?',
        options_json: [
          { id: 'A', text: '0 N' },
          {
            id: 'B',
            text: '20 N',
            misconception_note:
              '20 N would accelerate the mass at 4 m/s² (F = ma), but speed is constant (a = 0).',
          },
          {
            id: 'C',
            text: '5 N',
            misconception_note: 'Applying 5 N would accelerate the 5 kg object at 1 m/s².',
          },
          {
            id: 'D',
            text: '50 N',
            misconception_note: '50 N is the gravitational force mg (downward), not horizontal force.',
          },
        ],
        correct_answer: 'A',
        accepted_variations: ['0 N', '0'],
        explanation:
          'At constant speed on a frictionless surface, acceleration a = 0. Therefore, net horizontal force F = ma = 5 * 0 = 0 N.',
        hints: ['Constant velocity implies zero acceleration (a = 0).'],
        diagnostic_followup_json: null,
        sort_order: 3,
        created_at: new Date().toISOString(),
      },
    ];
  }, [unitId, currentTitle]);

  // Submit response to Higher-Order Thinking Chat (Phase 3)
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

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);

    const botReply: ChatMessage = {
      id: `msg-bot-${Date.now()}`,
      sender: 'bot',
      text:
        evalResult.feedbackMessage +
        (evalResult.nudgePrompt ? `\n\n👉 Focus hint: ${evalResult.nudgePrompt}` : ''),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      zone: evalResult.zone,
      polishTip: evalResult.polishTip,
      scorePct: evalResult.scorePct,
    };

    if (evalResult.passed) {
      setHasPassedChat(true);
      setIsGuidedCoachRevealActive(false);
    } else if (nextTurn >= 3) {
      // Turn 3 "Guided Coach Reveal" Escape Hatch (Q4)
      setIsGuidedCoachRevealActive(true);
    }

    setChatMessages((prev) => [...prev, newStudentMsg, botReply]);
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 150);
  };

  // Turn 3 Guided Coach Reveal acknowledgment
  const handleAcceptCoachReveal = async () => {
    // Record that hints/reveal were used recently
    try {
      const rawMastery = await appStorage.getItem(STORAGE_KEY_CONCEPT_MASTERY);
      const masteryMap = rawMastery ? JSON.parse(rawMastery) : {};
      const current = masteryMap[unitId] || { concept_id: unitId };
      masteryMap[unitId] = {
        ...current,
        used_hints_recently: true,
        updated_at: new Date().toISOString(),
      };
      await appStorage.setItem(STORAGE_KEY_CONCEPT_MASTERY, JSON.stringify(masteryMap));
    } catch (e) {
      console.warn('[LessonUnit] Error recording hint flag:', e);
    }

    setHasPassedChat(true);
    setIsGuidedCoachRevealActive(false);
    setActiveStep(4);
  };

  // Practice Quiz Completion (Phase 4)
  const handleCompleteQuiz = async (results: SingleQuestionQuizResult) => {
    const accuracy = Math.round((results.score / results.totalQuestions) * 100);
    setFinalQuizAccuracy(accuracy);

    // 1. Enqueue any missed questions into student_review_queue (consecutive_correct_count = 0)
    const missedAttempts = results.attempts.filter((a) => !a.isCorrect);
    if (missedAttempts.length > 0) {
      try {
        const rawQueue = await appStorage.getItem(STORAGE_KEY_REVIEW_QUEUE);
        const queueList: Array<{
          student_id: string;
          question_id: string;
          concept_id: string | null;
          consecutive_correct_count: number;
          is_active: boolean;
          added_reason: string;
        }> = rawQueue ? JSON.parse(rawQueue) : [];

        for (const missed of missedAttempts) {
          const entry = createInitialReviewQueueEntry({
            studentId: DEMO_STUDENT_ID,
            questionId: missed.questionId,
            conceptId: unitId,
            addedReason: 'missed_in_practice_stage',
          });
          queueList.push(entry);
        }
        await appStorage.setItem(STORAGE_KEY_REVIEW_QUEUE, JSON.stringify(queueList));
      } catch (err) {
        console.warn('[LessonUnit] Review queue enrollment error:', err);
      }
    }

    // 2. Enforce 70% Quiz Pass Threshold (Q3)
    if (results.passed) {
      setIsUnitFinished(true);
      await markUnitCompleted(DEMO_STUDENT_ID, DEFAULT_CHAPTER_ID, unitId);
    } else {
      Alert.alert(
        'Practice Threshold Not Met',
        `You scored ${accuracy}%. A score of 70% or higher is required to master this unit. Review missed questions and try again!`,
        [{ text: 'Review Quiz' }]
      );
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
      {/* Top Segmented Progress Header ([✕] ━━━ ━━━ ─── ─── Phase X of 4) */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={12}>
          <Ionicons name="close" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={styles.headerTitleCol}>
          <ThemedText variant="caption" color={Colors.light.primary} style={styles.stageTag}>
            {unitType === 'concept' ? 'STAGE 2 CONCEPT' : 'STAGE 3 PROCEDURE'}
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={1}>
            {currentTitle}
          </ThemedText>
        </View>

        {/* 4-Phase Segmented Progress Bar */}
        <View style={styles.phaseProgressRow}>
          {[1, 2, 3, 4].map((stepNum) => {
            const isCompleted =
              activeStep > stepNum ||
              (stepNum === 3 && hasPassedChat) ||
              (stepNum === 4 && isUnitFinished);
            const isCurrent = activeStep === stepNum;
            return (
              <View
                key={stepNum}
                style={[
                  styles.phaseSegment,
                  isCompleted && styles.phaseSegmentCompleted,
                  isCurrent && styles.phaseSegmentCurrent,
                ]}
              />
            );
          })}
        </View>
      </View>

      {/* Phase Indicator Sub-Header */}
      <View style={styles.phaseIndicatorBar}>
        <Ionicons
          name={
            activeStep === 1
              ? 'videocam-outline'
              : activeStep === 2
              ? 'flash-outline'
              : activeStep === 3
              ? 'bulb-outline'
              : 'checkbox-outline'
          }
          size={16}
          color={Colors.light.primary}
          style={{ marginRight: 6 }}
        />
        <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
          {activeStep === 1 && 'Phase 1 of 4: 🎥 Watch Short Video'}
          {activeStep === 2 && 'Phase 2 of 4: ⚡ Interactive Visual Slides'}
          {activeStep === 3 && 'Phase 3 of 4: 🧠 Think & Explain (65% Pass)'}
          {activeStep === 4 && 'Phase 4 of 4: 🎯 1-Question-at-a-Time Quiz (70% Pass)'}
        </ThemedText>
      </View>

      {/* ============================================================= */}
      {/* PHASE 1: WATCH VIDEO (Pattern 2: Dedicated Single-Screen) */}
      {/* ============================================================= */}
      {activeStep === 1 && (
        <ScrollView contentContainerStyle={styles.phaseContentScroll}>
          <Card style={styles.videoPlayerCard}>
            <View style={styles.videoHeaderRow}>
              <Ionicons
                name="logo-youtube"
                size={22}
                color={Colors.light.error}
                style={{ marginRight: 8 }}
              />
              <ThemedText variant="bodySemiBold" style={{ flex: 1 }}>
                Lesson Video: {currentTitle}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isVideoPlaying ? "Pause lesson video" : "Play lesson video"}
              onPress={() => {
                const nextPlaying = !isVideoPlaying;
                setIsVideoPlaying(nextPlaying);
                setScreenContext(nextPlaying ? { type: 'video_playing' } : { type: 'video_paused' });
                recordInteraction('video_watched');
              }}
              style={styles.videoPlayerPlaceholder}
            >
              <Ionicons name={isVideoPlaying ? "pause-circle" : "play-circle"} size={52} color={Colors.light.card} />
              <ThemedText variant="bodySemiBold" color={Colors.light.card} style={{ marginTop: 8 }}>
                {isVideoPlaying ? "Video Playing · Active Study Running ⏸️" : "Tap to Play Video (7–10 min) ▶️"}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.card} style={{ marginTop: 4, opacity: 0.85 }}>
                {isVideoPlaying ? "Idle detection is disabled while watching video" : videoUrl}
              </ThemedText>
            </Pressable>
          </Card>

          {/* 1-Line Learning Objective */}
          <Card style={styles.objectiveCard}>
            <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
              LEARNING OBJECTIVE
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4 }}>
              {conceptUnit?.summary ||
                procedureUnit?.recipe_markdown ||
                'Master the physical relationships, free-body mechanics, and NEET/JEE distractor traps.'}
            </ThemedText>
          </Card>

          {/* Sticky Bottom Action */}
          <Button
            title="Continue to Interactive Notes →"
            variant="primary"
            size="lg"
            onPress={() => setActiveStep(2)}
            style={{ marginTop: Spacing.xl }}
          />
        </ScrollView>
      )}

      {/* ============================================================= */}
      {/* PHASE 2: INTERACTIVE VISUAL SLIDES (Pattern 3 Brilliant.org) */}
      {/* ============================================================= */}
      {activeStep === 2 && (
        <View style={styles.fullscreenFlex}>
          <InteractiveSlideDeck
            slides={visualSlides}
            onSlideChange={() => recordInteraction('slide_advanced')}
            onCompleteAllSlides={() => setActiveStep(3)}
          />
        </View>
      )}

      {/* ============================================================= */}
      {/* PHASE 3: THINK & EXPLAIN (ZERO-AI 65% ANCHOR MATCHER + TURN 3 ESCAPE HATCH) */}
      {/* ============================================================= */}
      {activeStep === 3 && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.fullscreenFlex}
        >
          {/* Live Core-Idea Anchor Meter (65% Threshold) */}
          <View style={styles.anchorsBar}>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.boldText}>
              CORE IDEA ANCHORS (65% PASS THRESHOLD):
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
                      color={isStudent ? Colors.light.textInverse : Colors.light.textPrimary}
                      style={{ lineHeight: 22 }}
                    >
                      {msg.text}
                    </ThemedText>

                    {/* Polish Tip Banner if Passed */}
                    {msg.polishTip && (
                      <View style={styles.polishTipBox}>
                        <Ionicons
                          name="sparkles"
                          size={16}
                          color={Colors.light.secondary}
                          style={{ marginRight: 4 }}
                        />
                        <ThemedText
                          variant="caption"
                          color={Colors.light.secondary}
                          style={{ flex: 1, fontWeight: '600' }}
                        >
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

            {/* Turn 3 "Guided Coach Reveal" Escape Hatch Card (Q4) */}
            {isGuidedCoachRevealActive && !hasPassedChat && (
              <Card style={styles.coachRevealCard}>
                <View style={styles.coachRevealHeaderRow}>
                  <Ionicons name="bulb" size={24} color={Colors.light.secondary} />
                  <ThemedText
                    variant="bodySemiBold"
                    color={Colors.light.secondary}
                    style={{ flex: 1 }}
                  >
                    Guided Coach Reveal (Turn 3 Assistance)
                  </ThemedText>
                </View>

                <ThemedText
                  variant="body"
                  color={Colors.light.textPrimary}
                  style={{ marginTop: Spacing.xs, lineHeight: 22 }}
                >
                  You gave it 3 thoughtful attempts! Here are the core conceptual links to remember:
                </ThemedText>

                <View style={styles.coachMissingList}>
                  {anchors
                    .filter((a) => !lockedAnchorIds.includes(a.id))
                    .map((missing) => (
                      <View key={missing.id} style={styles.coachMissingItem}>
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={18}
                          color={Colors.light.secondary}
                          style={{ marginRight: 6 }}
                        />
                        <View style={{ flex: 1 }}>
                          <ThemedText
                            variant="bodySemiBold"
                            color={Colors.light.secondary}
                            style={styles.boldText}
                          >
                            {missing.label}
                          </ThemedText>
                          <ThemedText
                            variant="caption"
                            color={Colors.light.textSecondary}
                            style={{ marginTop: 2 }}
                          >
                            Keywords: {missing.keywords.join(', ')}
                          </ThemedText>
                        </View>
                      </View>
                    ))}
                </View>

                <Button
                  title="I understand this key link — Continue to Quiz →"
                  variant="secondary"
                  size="md"
                  onPress={handleAcceptCoachReveal}
                  style={{ marginTop: Spacing.md }}
                />
              </Card>
            )}

            {/* Standard Pass Banner (>= 65% Unassisted) */}
            {hasPassedChat && !isGuidedCoachRevealActive && (
              <Card style={styles.passBannerCard}>
                <View style={styles.passHeaderRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={28}
                    color={Colors.light.success}
                    style={{ marginRight: 8 }}
                  />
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

          {/* Voice Helper Toast */}
          {voiceNoticeVisible && (
            <View style={styles.voiceToast}>
              <Ionicons
                name="mic-circle"
                size={24}
                color={Colors.light.secondary}
                style={{ marginRight: 8 }}
              />
              <ThemedText variant="caption" color={Colors.light.textPrimary} style={{ flex: 1 }}>
                Tap the microphone icon on your keyboard to dictate your answer! Our fuzzy matcher
                forgives slips like "accelerashun" or "inertya".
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
              onChangeText={(text) => {
                setInputText(text);
                recordInteraction('touch');
              }}
              multiline
            />

            <Pressable
              disabled={!inputText.trim()}
              onPress={handleSendResponse}
              style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            >
              <Ionicons name="send" size={18} color={Colors.light.textInverse} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* ============================================================= */}
      {/* PHASE 4: 1-QUESTION-AT-A-TIME QUIZ (Duolingo Style) */}
      {/* ============================================================= */}
      {activeStep === 4 && (
        <View style={styles.fullscreenFlex}>
          {!isUnitFinished ? (
            <SingleQuestionStage
              questions={practiceQuestions}
              onCompleteQuiz={handleCompleteQuiz}
            />
          ) : (
            <ScrollView contentContainerStyle={styles.phaseContentScroll}>
              <Card style={styles.completionCard}>
                <Ionicons name="trophy" size={54} color={Colors.light.secondary} />
                <ThemedText
                  variant="screenTitle"
                  style={{ marginTop: Spacing.md, textAlign: 'center' }}
                >
                  Unit Complete! 🎉
                </ThemedText>
                <ThemedText
                  variant="body"
                  color={Colors.light.textSecondary}
                  style={{ textAlign: 'center', marginTop: 4 }}
                >
                  You have successfully completed all 4 phases for{' '}
                  <ThemedText variant="bodySemiBold">{currentTitle}</ThemedText>!
                </ThemedText>

                <View style={styles.scoreSummaryBox}>
                  <ThemedText
                    variant="caption"
                    color={Colors.light.textSubdued}
                    style={styles.boldText}
                  >
                    {'PRACTICE QUIZ ACCURACY (≥ 70% PASSED):'}
                  </ThemedText>
                  <ThemedText
                    variant="screenTitle"
                    color={Colors.light.success}
                    style={{ marginTop: 2 }}
                  >
                    {finalQuizAccuracy}%
                  </ThemedText>
                </View>

                <Button
                  title="Return to Chapter Roadmap"
                  variant="primary"
                  size="lg"
                  onPress={() => router.replace('/(student)/curriculum' as any)}
                  style={{ width: '100%', marginTop: Spacing.xl }}
                />
              </Card>
            </ScrollView>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  fullscreenFlex: {
    flex: 1,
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
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitleCol: {
    flex: 1,
    marginHorizontal: Spacing.sm,
  },
  stageTag: {
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  phaseProgressRow: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  phaseSegment: {
    width: 22,
    height: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.border,
  },
  phaseSegmentCurrent: {
    backgroundColor: Colors.light.primary,
  },
  phaseSegmentCompleted: {
    backgroundColor: Colors.light.success,
  },
  phaseIndicatorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  phaseContentScroll: {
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
    height: 200,
    backgroundColor: Colors.light.textPrimary,
    borderRadius: Radii.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  objectiveCard: {
    padding: Spacing.md,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
  },
  anchorsBar: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  anchorsPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  anchorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  anchorPillLocked: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  anchorPillMissing: {
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  chatScroll: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  messageBubbleWrapper: {
    marginBottom: Spacing.sm,
    maxWidth: '85%',
  },
  msgAlignStudent: {
    alignSelf: 'flex-end',
  },
  msgAlignBot: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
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
    ...Shadows.sm,
  },
  polishTipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
    padding: Spacing.xs,
    backgroundColor: Colors.light.secondaryLight,
    borderRadius: Radii.sm,
  },
  passBannerCard: {
    padding: Spacing.md,
    marginTop: Spacing.md,
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
    borderWidth: 1.5,
  },
  passHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coachRevealCard: {
    padding: Spacing.md,
    marginTop: Spacing.md,
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.secondary,
    borderWidth: 1.5,
    borderRadius: Radii.md,
  },
  coachRevealHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  coachMissingList: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  coachMissingItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.light.card,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
  },
  voiceToast: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.xs,
    padding: Spacing.sm,
    backgroundColor: Colors.light.secondaryLight,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.secondary,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  voiceBtn: {
    padding: Spacing.xs,
    marginRight: Spacing.xs,
  },
  composerInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    color: Colors.light.textPrimary,
    ...Typography.body,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.xs,
  },
  sendBtnDisabled: {
    backgroundColor: Colors.light.borderStrong,
  },
  completionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    backgroundColor: Colors.light.card,
  },
  scoreSummaryBox: {
    alignItems: 'center',
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    width: '100%',
  },
  boldText: {
    fontWeight: '700',
  },
});
