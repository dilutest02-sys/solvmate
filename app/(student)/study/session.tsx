// File: app/(student)/study/session.tsx
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  ConceptWeaknessState,
  updateConceptWeaknessAndFsrs,
} from '@/lib/fsrs/weakness-priority-engine';
import { V2EvaluableQuestion } from '@/lib/evaluation/v2-question-evaluators';
import {
  V2EntranceQuestionRunner,
  V2QuestionAttemptSummary,
} from '@/components/learning/V2EntranceQuestionRunner';
import {
  evaluateHigherOrderExplanation,
  extractDefaultAnchorsFromExpectedAnswer,
} from '@/lib/evaluation/higher-order-matcher';
import { WeaknessRankLevel } from '@/types/database';
import { VivaAgentModal } from '@/components/learning/VivaAgentModal';
import { VivaScorecardView } from '@/components/learning/VivaScorecardView';
import {
  VivaConceptAnchor,
  VivaEvaluationResult,
  VivaTranscriptMessage,
} from '@/types/viva';
import { applyVivaToConceptMasteryAndFSRS } from '@/lib/mastery/viva-mastery-bridge';

function evaluateHigherOrderResponse(input: {
  studentInput: string;
  expectedAnswer: string;
  previouslyMatchedAnchorIds?: string[];
}) {
  const anchors = extractDefaultAnchorsFromExpectedAnswer(input.expectedAnswer);
  return evaluateHigherOrderExplanation({
    studentText: input.studentInput,
    anchors,
    previouslyMatchedAnchorIds: input.previouslyMatchedAnchorIds,
  });
}


const DAILY_VIVA_CONCEPTS: readonly VivaConceptAnchor[] = [
  {
    conceptId: 'concept-lom-2',
    conceptTitle: "Newton's Second Law & Net Force",
    chapterId: 'chapter-laws-of-motion',
    coreFormulaOrLaw: 'F_net = m * a',
    requiredKeywords: ['net force', 'acceleration', 'mass'],
    diagnosedAmberCrack:
      'Confusing applied force with net force by forgetting to subtract opposing friction.',
    crossChapterAnalogy:
      'Like a bank account balance where net growth equals deposits minus bank fees.',
    socraticLayer1Prompt:
      "State Newton's Second Law. How does net force differ from simply adding all applied forces?",
    socraticLayer2Prompt:
      'What happens to a rocket acceleration as it burns fuel and its mass decreases while engine thrust remains constant?',
    socraticLayer3Prompt:
      'Common exam trap: If a block slides at a constant velocity on a rough table, what is the net force acting on it?',
  },
  {
    conceptId: 'concept-lom-inclined',
    conceptTitle: 'Inclined Plane Component Resolution',
    chapterId: 'chapter-laws-of-motion',
    coreFormulaOrLaw: 'F_parallel = m * g * sin(theta); N = m * g * cos(theta)',
    requiredKeywords: ['component', 'normal force', 'sine'],
    diagnosedAmberCrack:
      'Swapping sine and cosine when resolving gravity along versus perpendicular to the incline.',
    crossChapterAnalogy:
      'Like splitting your walking pace into northward and eastward components on a diagonal street.',
    socraticLayer1Prompt:
      'On an incline of angle theta, which component of gravity pulls the block down the ramp?',
    socraticLayer2Prompt:
      'If the incline angle increases towards 90 degrees, what happens to the normal force and why?',
    socraticLayer3Prompt:
      'Misconception check: Why is normal force not always equal to m * g on an inclined surface?',
  },
];

type SessionMode = 'weakness_fsrs' | 'ai_interviewer';

const GRADUATED_CONCEPTS_STORAGE_KEY = '@solvmate:v2_graduated_concepts';
const CAREER_INTERVIEW_LOGS_KEY = '@solvmate:v2_ai_interview_career_logs';

const WEAKNESS_WORKOUT_QUESTIONS: readonly V2EvaluableQuestion[] = [
  {
    id: 'wq-lom2-1',
    v2_format: 'single_mcq',
    prompt_text:
      'WEAKEST CONCEPT DRILL (#1 Priority): A 6 kg cart is pulled with 42 N forward while a 12 N frictional force acts backward. What is its acceleration?',
    correct_answer: 'A',
    correct_option_ids: ['A'],
    options_json: [
      {
        id: 'A',
        text: '5 m/s² (F_net = 42 - 12 = 30 N; a = 30 / 6 = 5 m/s²)',
        linked_concept_id: 'concept-lom-2',
      },
      {
        id: 'B',
        text: '7 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'You divided 42 N by 6 kg without subtracting the 12 N opposing friction!',
      },
      {
        id: 'C',
        text: '9 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'You added friction (42 + 12 = 54 N) instead of subtracting it!',
      },
      {
        id: 'D',
        text: '30 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          '30 N is the Net Force, not the acceleration. Divide F_net by mass (6 kg)!',
      },
    ],
    explanation:
      'Subtract opposing friction first: F_net = 42 - 12 = 30 N. Then divide by mass: a = 30 / 6 = 5 m/s².',
    time_limit_seconds: 60,
  },
  {
    id: 'wq-lom2-2',
    v2_format: 'multi_mcq',
    prompt_text:
      'WEAKEST CONCEPT DRILL (Multi-Correct): Which of the following changes will DOUBLE the acceleration of a moving block? (Select all that apply)',
    correct_answer: 'A,B',
    correct_option_ids: ['A', 'B'],
    options_json: [
      {
        id: 'A',
        text: 'Doubling the Net Unbalanced Force (F_net) while keeping mass constant',
        linked_concept_id: 'concept-lom-2',
        misconception_note: 'Since a = F_net / m, doubling F_net doubles a.',
      },
      {
        id: 'B',
        text: 'Halving the mass (m) of the block while keeping Net Force constant',
        linked_concept_id: 'concept-lom-2',
        misconception_note: 'Since a = F_net / m, halving m doubles a.',
      },
      {
        id: 'C',
        text: 'Doubling both the Net Force and the mass simultaneously',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'Trap! If both F_net and m double, (2F)/(2m) = F/m, so acceleration stays unchanged.',
      },
    ],
    explanation:
      'From a = F_net / m, either doubling F_net or halving m doubles the acceleration.',
    time_limit_seconds: 60,
  },
  {
    id: 'wq-lom3-1',
    v2_format: 'assertion_reason',
    prompt_text:
      'WEAK CONCEPT DRILL (#2 Priority — Inclined Planes): Evaluate Assertion (A) and Reason (R):',
    correct_answer: 'A',
    assertion_text:
      'As the tilt angle θ of a frictionless ramp increases from 0° to 30°, a block slides down with greater acceleration.',
    reason_text:
      'The component of gravity pulling the block down the ramp is mg sin θ, and sin θ increases from 0 to 1/2 as θ goes from 0° to 30°.',
    explanation:
      'Down-ramp acceleration is a = g sin θ. Because sin 30° (0.5) > sin 0° (0), acceleration increases.',
    time_limit_seconds: 60,
  },
];

interface AiInterviewTurnLog {
  speaker: 'ai_coach' | 'student';
  text: string;
  badge?: string;
}

export default function V2ImplicitFsrsAndAiInterviewerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { profile } = useAuth();

  const initialMode: SessionMode =
    params.mode === 'ai_interviewer' ? 'ai_interviewer' : 'weakness_fsrs';
  const [activeMode, setActiveMode] = useState<SessionMode>(initialMode);

  // Mode 1: Implicit Zero-Button FSRS & Weakness Ladder State
  const [conceptState, setConceptState] = useState<ConceptWeaknessState>({
    conceptId: 'concept-lom-2',
    conceptTitle: 'Newton’s Second Law & Net Force (F = ma)',
    chapterId: 'chapter-laws-of-motion',
    status: 'needs_reinforcement',
    accuracyScore: 48,
    totalAttempts: 6,
    repeatedMistakeCount: 3,
    weaknessRank: 'weakest',
    weaknessScore: 86,
    isGraduatedToStudied: false,
    fsrsCard: null,
  });

  const [implicitLogs, setImplicitLogs] = useState<
    Array<{
      questionId: string;
      autoRatingLabel: string;
      responseTimeSeconds: number;
      nextDueDays: number;
      newWeaknessRank: WeaknessRankLevel;
    }>
  >([]);
  const [workoutCompleted, setWorkoutCompleted] = useState<boolean>(false);

  // Remediation Modal for Amber/Red Cracks
  const [subNoteModal, setSubNoteModal] = useState<{
    visible: boolean;
    noteText: string;
  }>({ visible: false, noteText: '' });

  // Mode 2: End-of-Day AI Voice Retrieval Interviewer State
    // Socratic Viva Modal & Scorecard State
  const [isVivaModalVisible, setIsVivaModalVisible] = useState<boolean>(false);
  const [activeVivaConcepts, setActiveVivaConcepts] = useState<
    readonly VivaConceptAnchor[]
  >(DAILY_VIVA_CONCEPTS);
  const [latestVivaEval, setLatestVivaEval] =
    useState<VivaEvaluationResult | null>(null);

  React.useEffect(() => {
    AsyncStorage.getItem('@solvmate:v2_latest_viva_eval')
      .then((raw) => {
        if (raw) {
          try {
            setLatestVivaEval(JSON.parse(raw) as VivaEvaluationResult);
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const handleCompleteViva = async (
    evaluation: VivaEvaluationResult,
    _transcript: readonly VivaTranscriptMessage[]
  ) => {
    setIsVivaModalVisible(false);
    setLatestVivaEval(evaluation);
    try {
      await AsyncStorage.setItem(
        '@solvmate:v2_latest_viva_eval',
        JSON.stringify(evaluation)
      );
    } catch (err) {
      console.error('Failed to save viva evaluation to storage:', err);
    }

    const currentCards = [
      {
        conceptId: 'concept-lom-2',
        stabilityDays: conceptState.fsrsCard?.stability ?? 1.5,
        difficulty: conceptState.fsrsCard?.difficulty ?? 5.0,
        consecutiveSpacedSuccesses: evaluation.graduatedToday ? 3 : 1,
        masteryState: evaluation.graduatedToday
          ? ('retained_mastery' as const)
          : ('needs_reinforcement' as const),
      },
      {
        conceptId: 'concept-lom-inclined',
        stabilityDays: 1.8,
        difficulty: 4.8,
        consecutiveSpacedSuccesses: evaluation.graduatedToday ? 3 : 1,
        masteryState: evaluation.graduatedToday
          ? ('retained_mastery' as const)
          : ('needs_reinforcement' as const),
      },
    ];
    applyVivaToConceptMasteryAndFSRS(currentCards, evaluation);

    if (evaluation.graduatedToday) {
      setConceptState((prev) => ({
        ...prev,
        isGraduatedToStudied: true,
        weaknessRank: 'very_good',
      }));
      try {
        await AsyncStorage.setItem(
          GRADUATED_CONCEPTS_STORAGE_KEY,
          JSON.stringify(['concept-lom-2', 'concept-lom-inclined'])
        );
      } catch {}
    }
  };

  const [interviewStep, setInterviewStep] = useState<
    'lecture_prompt' | 'vps_fallback_loading' | 'keyword_grill' | 'passion_chat' | 'graduated'
  >('lecture_prompt');
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [spokenTranscript, setSpokenTranscript] = useState<string>('');
  const [matchedAnchorIds, setMatchedAnchorIds] = useState<string[]>([]);
  const [vpsActiveNodeLabel, setVpsActiveNodeLabel] = useState<string>(
    'VPS Node #1 (Primary Local Audio LLM)'
  );
  const [loadingMicroCardFlipped, setLoadingMicroCardFlipped] =
    useState<boolean>(false);
  const [passionReply, setPassionReply] = useState<string>('');
  const [interviewTurns, setInterviewTurns] = useState<AiInterviewTurnLog[]>([
    {
      speaker: 'ai_coach',
      text: `Hey ${
        profile?.full_name?.split(' ')[0] ?? 'Super-Learner'
      }! You finished your 2-hour block! Before I graduate "Newton's Second Law & Inclined Forces" to your Studied FSRS Vault, tap the mic (or type) and give me a 60-second audio lecture of everything you learned today—especially why ignoring friction is a trap!`,
      badge: '🎙️ STEP 1 OF 3 • AUDIO RETRIEVAL LECTURE',
    },
  ]);

  const hobbyReference = useMemo(() => {
    return profile?.hobbies?.[0] ?? '⚽ Football';
  }, [profile?.hobbies]);

  const remainingAiMinutes = Math.max(
    0,
    (profile?.monthly_ai_minutes_limit ?? 350) -
      (profile?.monthly_ai_minutes_used ?? 42)
  );

  // Handle completion of the Implicit Zero-Button FSRS Workout
  const handleCompleteWeaknessWorkout = (
    results: V2QuestionAttemptSummary[]
  ) => {
    let runningConcept = { ...conceptState };
    const logs: typeof implicitLogs = [];

    for (const item of results) {
      const outcome = updateConceptWeaknessAndFsrs(runningConcept, {
        isCorrect: item.isFullyCorrect,
        usedHint: item.usedHint,
        responseTimeSeconds: item.responseTimeSeconds,
        timeLimitSeconds: 60,
        isRepeatedMistakeOnConcept: !item.isFullyCorrect,
      });

      runningConcept = outcome.updatedConcept;
      const ratingLabel =
        outcome.implicitRating === 4
          ? '⚡ Auto-Rated: EASY (Fast & Unassisted)'
          : outcome.implicitRating === 3
          ? '✓ Auto-Rated: GOOD (Solid Recall)'
          : outcome.implicitRating === 2
          ? '◐ Auto-Rated: HARD (Slow / Hint Used)'
          : '🔁 Auto-Rated: AGAIN (Scheduled Tomorrow +1d)';

      logs.push({
        questionId: item.questionId,
        autoRatingLabel: ratingLabel,
        responseTimeSeconds: item.responseTimeSeconds,
        nextDueDays: outcome.updatedFsrsCard.scheduled_days,
        newWeaknessRank: outcome.updatedConcept.weaknessRank,
      });
    }

    setConceptState(runningConcept);
    setImplicitLogs(logs);
    setWorkoutCompleted(true);
  };

  // Handle Student Audio Lecture Submission -> Simulated 3-VPS Fallback with Zero-Boredom Micro-Card
  const handleSubmitAudioLecture = () => {
    const trimmed = spokenTranscript.trim();
    if (!trimmed) return;

    setInterviewTurns((prev) => [
      ...prev,
      { speaker: 'student', text: trimmed },
    ]);

    // Show interactive topic micro-card while VPS fallback evaluates
    setVpsActiveNodeLabel(
      'VPS Node #1 → Fallback Node #2 (Zero-Lag Interactive Buffer)'
    );
    setLoadingMicroCardFlipped(false);
    setInterviewStep('vps_fallback_loading');

    setTimeout(() => {
      const evalResult = evaluateHigherOrderResponse({
        studentInput: trimmed,
        expectedAnswer:
          'Net force equals pull minus opposing friction, and acceleration equals net force divided by mass',
        previouslyMatchedAnchorIds: matchedAnchorIds,
      });

      setMatchedAnchorIds(evalResult.matchedAnchorIds);

      if (evalResult.passed) {
        setInterviewTurns((prev) => [
          ...prev,
          {
            speaker: 'ai_coach',
            text: `Awesome explanation (${evalResult.scorePct}% core & higher-order links verified)! Now, before we wrap up: since you love ${hobbyReference}, if you could design a new piece of gear or technology for ${hobbyReference} using Newton's laws, what part of the project would excite you most—building the physical hardware, coding the sensor math, or leading the team?`,
            badge: '🧭 STEP 2 OF 3 • PASSION & CAREER DISCOVERY CHAT',
          },
        ]);
        setSpokenTranscript('');
        setInterviewStep('passion_chat');
      } else {
        setInterviewTurns((prev) => [
          ...prev,
          {
            speaker: 'ai_coach',
            text: `${evalResult.feedbackMessage} Keyword Hint: ${
              evalResult.nudgePrompt ??
              'Explain how opposing friction changes Net Force before dividing by mass (F_net / m).'
            }`,
            badge: '🔍 KEYWORD HINT GRILL • FILL THE MISSING LINK',
          },
        ]);
        setSpokenTranscript('');
        setInterviewStep('keyword_grill');
      }
    }, 1800);
  };

  const handleCompletePassionAndGraduate = async () => {
    const replyText =
      passionReply.trim() ||
      `I love figuring out how the mechanics and math work together in ${hobbyReference}!`;

    setInterviewTurns((prev) => [
      ...prev,
      { speaker: 'student', text: replyText },
      {
        speaker: 'ai_coach',
        text: 'Logged to your 5-Year Career Profile & graduated "Newton’s Second Law" from NEW → STUDIED (FSRS Vault)!',
        badge: '🎓 TOPIC GRADUATED TO STUDIED',
      },
    ]);

    setConceptState((prev) => ({
      ...prev,
      isGraduatedToStudied: true,
      weaknessRank: 'good',
    }));

    try {
      await AsyncStorage.setItem(
        GRADUATED_CONCEPTS_STORAGE_KEY,
        JSON.stringify(['concept-lom-2'])
      );
      await AsyncStorage.setItem(
        CAREER_INTERVIEW_LOGS_KEY,
        JSON.stringify({
          recordedAt: new Date().toISOString(),
          studentReply: replyText,
          hobbyContext: hobbyReference,
        })
      );
    } catch {
      // Ignore demo storage error
    }

    setInterviewStep('graduated');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Header + Mode Switcher */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons color={Colors.light.textPrimary} name="arrow-back" size={22} />
        </Pressable>

        <View style={styles.modeTabsRow}>
          <Pressable
            onPress={() => setActiveMode('weakness_fsrs')}
            style={[
              styles.modeTabBtn,
              activeMode === 'weakness_fsrs' && styles.modeTabBtnActive,
            ]}
          >
            <Ionicons
              color={
                activeMode === 'weakness_fsrs'
                  ? Colors.light.primary
                  : Colors.light.textSubdued
              }
              name="flash-outline"
              size={15}
            />
            <ThemedText
              style={
                activeMode === 'weakness_fsrs'
                  ? styles.modeTabTextActive
                  : styles.modeTabText
              }
              variant="caption"
            >
              Implicit FSRS & Weakness Drill
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setActiveMode('ai_interviewer')}
            style={[
              styles.modeTabBtn,
              activeMode === 'ai_interviewer' && styles.modeTabBtnActive,
            ]}
          >
            <Ionicons
              color={
                activeMode === 'ai_interviewer'
                  ? Colors.light.primary
                  : Colors.light.textSubdued
              }
              name="mic-outline"
              size={15}
            />
            <ThemedText
              style={
                activeMode === 'ai_interviewer'
                  ? styles.modeTabTextActive
                  : styles.modeTabText
              }
              variant="caption"
            >
              AI Voice Interviewer ({remainingAiMinutes}m left)
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================================================================= */}
        {/* MODE 1: IMPLICIT ZERO-BUTTON FSRS & WEAKNESS PRIORITY WORKOUT     */}
        {/* ================================================================= */}
        {activeMode === 'weakness_fsrs' ? (
          <>
            <Card style={styles.infoBanner}>
              <View style={styles.rowBetween}>
                <View style={styles.badgePill}>
                  <ThemedText style={styles.badgePillText} variant="caption">
                    ZERO-BUTTON IMPLICIT FSRS v5 • AUTO-GRADED BY SPEED & ACCURACY
                  </ThemedText>
                </View>
                <ThemedText style={styles.primaryText} variant="caption">
                  Rank: {conceptState.weaknessRank.toUpperCase()}
                </ThemedText>
              </View>
              <ThemedText style={styles.secondaryText} variant="body">
                No self-rating buttons! The app automatically schedules your
                next review (Again +1d, Hard, Good, or Easy) from your accuracy,
                hints, and response speed.
              </ThemedText>
            </Card>

            {!workoutCompleted ? (
              <V2EntranceQuestionRunner
                questions={WEAKNESS_WORKOUT_QUESTIONS}
                onOpenSubNoteRemediation={(_conceptId, noteText) => {
                  setSubNoteModal({ visible: true, noteText });
                }}
                onCompleteAllQuestions={(results) =>
                  handleCompleteWeaknessWorkout(results)
                }
              />
            ) : (
              <Card style={styles.summaryCard}>
                <Ionicons
                  color={Colors.light.success}
                  name="checkmark-done-circle"
                  size={48}
                />
                <ThemedText variant="screenTitle">
                  Implicit FSRS & Weakness Ladder Updated!
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="body">
                  See how the engine automatically graded each question without
                  asking you to pick Again/Hard/Good/Easy:
                </ThemedText>

                <View style={styles.logsList}>
                  {implicitLogs.map((log, index) => (
                    <View key={log.questionId} style={styles.logItemBox}>
                      <View style={styles.rowBetween}>
                        <ThemedText variant="bodySemiBold">
                          Question #{index + 1} ({log.responseTimeSeconds}s)
                        </ThemedText>
                        <ThemedText
                          style={styles.secondaryAccentText}
                          variant="caption"
                        >
                          Next Review: in {log.nextDueDays} day(s)
                        </ThemedText>
                      </View>
                      <ThemedText style={styles.primaryText} variant="caption">
                        {log.autoRatingLabel}
                      </ThemedText>
                      <ThemedText style={styles.secondaryText} variant="caption">
                        Updated Topic Ladder Rank:{' '}
                        {log.newWeaknessRank.toUpperCase()}
                      </ThemedText>
                    </View>
                  ))}
                </View>

                <View style={styles.rowBetween}>
                  <Button
                    onPress={() => setWorkoutCompleted(false)}
                    title="Practice Another Shuffled Set"
                    variant="outline"
                  />
                  <Button
                    onPress={() => setActiveMode('ai_interviewer')}
                    title="Open End-of-Day AI Voice Interviewer →"
                    variant="primary"
                  />
                </View>
              </Card>
            )}
          </>
        ) : null}

        {/* ================================================================= */}
        {/* MODE 2: END-OF-DAY AI VOICE RETRIEVAL INTERVIEWER (PREMIUM PLAN)  */}
        {/* ================================================================= */}
        {activeMode === 'ai_interviewer' ? (
          <>
            {/* Quota & Graduation Status Header Card */}
            <Card style={styles.quotaCard}>
              <View style={styles.rowBetween}>
                <View style={styles.badgePill}>
                  <ThemedText style={styles.badgePillText} variant="caption">
                    🌟 PREMIUM AI INTERVIEWER • 3-VPS FALLBACK CHAIN
                  </ThemedText>
                </View>
                <ThemedText style={styles.primaryText} variant="caption">
                  Monthly Quota: {remainingAiMinutes} /{' '}
                  {profile?.monthly_ai_minutes_limit ?? 350} mins left
                </ThemedText>
              </View>

              <ThemedText variant="sectionHeader">
                🎙️ Post-Session Retrieval Lecture & &ldquo;Studied&rdquo; Gate
              </ThemedText>
              <ThemedText style={styles.secondaryText} variant="caption">
                Topics only graduate from &ldquo;New&rdquo; to &ldquo;Studied
                (FSRS Vault)&rdquo; once the AI Interviewer confirms your core
                and higher-order understanding!
              </ThemedText>
            </Card>

            {/* Primary 3-Layer Socratic Oral Viva Launcher */}
            <Card style={styles.launchVivaCard}>
              <View style={styles.rowBetween}>
                <ThemedText variant="bodySemiBold">
                  🎙️ 3-Layer Socratic Oral Retrieval Viva
                </ThemedText>
                <View style={styles.badgePill}>
                  <ThemedText style={styles.badgePillText} variant="caption">
                    {profile?.plan_tier === 'premium'
                      ? '🌟 Live AI Voice'
                      : '⚡ $0 Voice Dictation'}
                  </ThemedText>
                </View>
              </View>
              <ThemedText style={styles.secondaryText} variant="caption">
                Engage in oral Socratic dialogue with the AI teacher across 3 layers (Recall, Edge Cases, Misconception Traps) to graduate today&apos;s concepts into your FSRS Vault!
              </ThemedText>
              <Button
                onPress={() => {
                  setActiveVivaConcepts(DAILY_VIVA_CONCEPTS);
                  setIsVivaModalVisible(true);
                }}
                title="🎙️ Launch 3-Layer Socratic Oral Viva"
                variant="primary"
              />
            </Card>

            {/* Viva Scorecard View if an evaluation exists */}
            {latestVivaEval ? (
              <Card style={styles.scorecardWrapperCard}>
                <ThemedText variant="sectionHeader">
                  📊 Latest Oral Viva Scorecard &amp; 5 Rubrics
                </ThemedText>
                <VivaScorecardView
                  allConcepts={DAILY_VIVA_CONCEPTS}
                  evaluation={latestVivaEval}
                  onOpenMistakeReasoningSheet={(
                    conceptId,
                    conceptTitle,
                    detectedCrack
                  ) => {
                    setSubNoteModal({
                      visible: true,
                      noteText: `Concept: ${conceptTitle} (${conceptId})\n\n🚨 Diagnosed Reasoning Crack:\n${detectedCrack}\n\nRemediation Guide:\nReview F_net = m * a and resolve inclined forces carefully. Normal force = m*g*cos(theta), accelerating force = m*g*sin(theta).`,
                    });
                  }}
                  onOpenNeuralGraphReveal={() => {
                    router.push('/(student)/topics');
                  }}
                  onRetakeUnmastered={(unmastered) => {
                    setActiveVivaConcepts(unmastered);
                    setIsVivaModalVisible(true);
                  }}
                />
              </Card>
            ) : null}

            {/* Conversation History */}
            <View style={styles.chatStack}>
              {interviewTurns.map((turn, idx) => (
                <Card
                  key={idx}
                  style={[
                    styles.chatBubble,
                    turn.speaker === 'ai_coach'
                      ? styles.chatBubbleCoach
                      : styles.chatBubbleStudent,
                  ]}
                >
                  {turn.badge ? (
                    <ThemedText
                      style={styles.secondaryAccentText}
                      variant="caption"
                    >
                      {turn.badge}
                    </ThemedText>
                  ) : null}
                  <ThemedText variant="body">{turn.text}</ThemedText>
                </Card>
              ))}
            </View>

            {/* ZERO-BOREDOM INTERACTIVE MICRO-CARD WHILE 3-VPS FALLBACK LOADS */}
            {interviewStep === 'vps_fallback_loading' ? (
              <Card style={styles.loadingInteractiveCard}>
                <View style={styles.rowBetween}>
                  <ThemedText style={styles.primaryText} variant="caption">
                    ⚡ {vpsActiveNodeLabel}
                  </ThemedText>
                  <ThemedText
                    style={styles.secondaryAccentText}
                    variant="caption"
                  >
                    Analyzing your lecture...
                  </ThemedText>
                </View>

                <ThemedText variant="bodySemiBold">
                  While I check your keywords, tap this 2-second Brain-Link
                  card:
                </ThemedText>

                <Pressable
                  onPress={() => setLoadingMicroCardFlipped((p) => !p)}
                  style={styles.microFlashBox}
                >
                  <ThemedText style={styles.primaryText} variant="questionPrompt">
                    {loadingMicroCardFlipped
                      ? '✓ Answer: Impulse J = F × Δt = Δp (Same momentum change over longer time = smaller force!)'
                      : '🧠 Quick Flash: Why does bending your knees when landing from a jump protect your joints? (Tap to flip)'}
                  </ThemedText>
                </Pressable>
              </Card>
            ) : null}

            {/* STEP A & B: AUDIO LECTURE / KEYWORD GRILL INPUT */}
            {interviewStep === 'lecture_prompt' ||
            interviewStep === 'keyword_grill' ? (
              <Card style={styles.inputCard}>
                <View style={styles.rowBetween}>
                  <ThemedText variant="bodySemiBold">
                    {interviewStep === 'lecture_prompt'
                      ? 'Tap Mic to Record Your Audio Lecture (or Type Below):'
                      : 'Use the Keyword Hint Above & Complete Your Explanation:'}
                  </ThemedText>
                  <Pressable
                    onPress={() => {
                      setIsRecordingVoice((prev) => !prev);
                      if (!spokenTranscript) {
                        setSpokenTranscript(
                          'Today I learned that net force equals forward pull minus opposing friction, and acceleration equals net force divided by mass.'
                        );
                      }
                    }}
                    style={[
                      styles.micBtn,
                      isRecordingVoice && styles.micBtnRecording,
                    ]}
                  >
                    <Ionicons
                      color={Colors.light.card}
                      name={isRecordingVoice ? 'stop-circle' : 'mic'}
                      size={20}
                    />
                    <ThemedText style={styles.micBtnText} variant="caption">
                      {isRecordingVoice
                        ? 'Recording... (Tap to Stop)'
                        : '🎙️ Push-to-Talk Lecture'}
                    </ThemedText>
                  </Pressable>
                </View>

                <TextInput
                  multiline
                  onChangeText={setSpokenTranscript}
                  placeholder="Speak or type everything you learned today about Net Force, Friction, and F = ma..."
                  placeholderTextColor={Colors.light.textSubdued}
                  style={styles.multilineInput}
                  value={spokenTranscript}
                />

                <Button
                  onPress={handleSubmitAudioLecture}
                  title="Submit Retrieval Lecture for AI Verification →"
                  variant="primary"
                />
              </Card>
            ) : null}

            {/* STEP C: NATURAL PERSONAL PASSION / CAREER DISCOVERY TURN */}
            {interviewStep === 'passion_chat' ? (
              <Card style={styles.inputCard}>
                <ThemedText variant="bodySemiBold">
                  🧭 Your Personal Reply (Saved to Your 1–5 Year Career
                  Profile):
                </ThemedText>
                <TextInput
                  multiline
                  onChangeText={setPassionReply}
                  placeholder={`Tell us what part of ${hobbyReference} + Science excites you most...`}
                  placeholderTextColor={Colors.light.textSubdued}
                  style={styles.multilineInput}
                  value={passionReply}
                />
                <Button
                  onPress={handleCompletePassionAndGraduate}
                  title="🎓 Save Passion Insight & Graduate Topic to Studied →"
                  variant="secondary"
                />
              </Card>
            ) : null}

            {/* STEP D: TOPIC GRADUATED TO STUDIED */}
            {interviewStep === 'graduated' ? (
              <Card style={styles.summaryCard}>
                <Ionicons
                  color={Colors.light.secondary}
                  name="school"
                  size={48}
                />
                <ThemedText variant="screenTitle">
                  Topic Graduated to &ldquo;Studied&rdquo; Vault! 🎉
                </ThemedText>
                <ThemedText style={styles.secondaryText} variant="body">
                  1. Core & Higher-Order Mastery verified by AI Interviewer.
                  {'\n'}2. Topic unlocked for Implicit FSRS spaced-repetition
                  reviews (1d → 3d → 7d).{'\n'}3. Your passion response was
                  logged to your 5-Year Stream & Career Discovery database!
                </ThemedText>

                <Button
                  onPress={() => router.push('/(student)/topics')}
                  title="Next: Watch Obsidian 3D Brain Map Wire Together →"
                  variant="primary"
                />
              </Card>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      {/* Sub-Note Remediation Modal */}
      <Modal
        animationType="fade"
        onRequestClose={() =>
          setSubNoteModal({ visible: false, noteText: '' })
        }
        transparent
        visible={subNoteModal.visible}
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <ThemedText variant="sectionHeader">
              🔧 Concept Crack Sub-Note
            </ThemedText>
            <ThemedText variant="body">{subNoteModal.noteText}</ThemedText>
            <Button
              onPress={() => setSubNoteModal({ visible: false, noteText: '' })}
              title="Got It — Back to Workout"
              variant="primary"
            />
          </Card>
        </View>
      </Modal>
          <VivaAgentModal
        concepts={activeVivaConcepts}
        examAmbition={
          (profile?.ambitions?.[0] as 'NEET' | 'JEE' | 'OLYMPIAD' | undefined) ?? 'NEET'
        }
        grade={
          profile?.grade_level === 'class_8'
            ? 8
            : profile?.grade_level === 'class_9'
            ? 9
            : profile?.grade_level === 'class_11'
            ? 11
            : profile?.grade_level === 'class_12'
            ? 12
            : 10
        }
        hobbies={profile?.hobbies ?? ['Physics', 'Coding']}
        onClose={() => setIsVivaModalVisible(false)}
        onCompleteViva={handleCompleteViva}
        planTier={
          profile?.plan_tier === 'premium' ? 'premium' : 'normal'
        }
        studentId={profile?.id ?? 'student-demo-id'}
        studentName={profile?.full_name ?? 'Adhil'}
        visible={isVivaModalVisible}
        vivaSessionId={`viva-session-${Date.now()}`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.xs,
  },
  backBtn: {
    padding: Spacing.xs,
  },
  modeTabsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  modeTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 4,
  },
  modeTabBtnActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  modeTabText: {
    color: Colors.light.textSubdued,
  },
  modeTabTextActive: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  infoBanner: {
    padding: Spacing.md,
    gap: Spacing.xs,
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.border,
  },
  quotaCard: {
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  badgePill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  badgePillText: {
    color: Colors.light.secondary,
    fontWeight: '700',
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
  summaryCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    alignItems: 'center',
  },
  logsList: {
    width: '100%',
    gap: Spacing.sm,
  },
  logItemBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 4,
  },
  chatStack: {
    gap: Spacing.sm,
  },
  chatBubble: {
    padding: Spacing.md,
    gap: 4,
  },
  chatBubbleCoach: {
    backgroundColor: Colors.light.card,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  chatBubbleStudent: {
    backgroundColor: Colors.light.secondaryLight,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.secondary,
  },
  loadingInteractiveCard: {
    padding: Spacing.lg,
    backgroundColor: Colors.light.warningBg,
    borderColor: Colors.light.warning,
    gap: Spacing.sm,
  },
  microFlashBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
  },
  inputCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  micBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    gap: 6,
  },
  micBtnRecording: {
    backgroundColor: Colors.light.error,
  },
  micBtnText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  multilineInput: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    padding: Spacing.md,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    textAlignVertical: 'top',
    ...Typography.body,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: `${Colors.light.textPrimary}8C`,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  launchVivaCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    ...Shadows.sm,
  },
  scorecardWrapperCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  modalCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
});
