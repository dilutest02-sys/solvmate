// File: app/(student)/curriculum/lesson-unit.tsx
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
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
  selectModelAndCloneQuestions,
  V2EvaluableQuestion,
} from '@/lib/evaluation/v2-question-evaluators';
import {
  V2EntranceQuestionRunner,
  V2QuestionAttemptSummary,
} from '@/components/learning/V2EntranceQuestionRunner';

type SubNotePhase = 1 | 2 | 3 | 4;

const SUB_NOTE_TABS: ReadonlyArray<{
  phase: SubNotePhase;
  shortTitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { phase: 1, shortTitle: '1. Video Note', icon: 'videocam-outline' },
  { phase: 2, shortTitle: '2. Visual Note', icon: 'sparkles-outline' },
  { phase: 3, shortTitle: '3. Model Q Reveal', icon: 'eye-outline' },
  { phase: 4, shortTitle: '4. Clone Practice', icon: 'checkmark-done-outline' },
];

const STARTER_CONCEPT_QUESTION_VAULT: readonly V2EvaluableQuestion[] = [
  // 1. MODEL QUESTION ARCHETYPE (Step-by-Step Reveal — Student does not answer)
  {
    id: 'model-q-lom-2',
    v2_format: 'model_archetype',
    prompt_text:
      'MODEL QUESTION: A 4 kg robotics rover on a horizontal floor is pulled forward by a 28 N motor thrust while experiencing 8 N of opposing friction. Find (a) the Net Force and (b) the acceleration of the rover.',
    correct_answer: '5 m/s²',
    step_by_step_reveal_json: [
      {
        stepNumber: 1,
        title: 'Step 1: List Given Values in SI Units',
        formulaOrText: 'Mass (m) = 4 kg  |  Forward Pull (F_pull) = 28 N  |  Friction (f) = 8 N',
        explanation:
          'Check that mass is already in kilograms (kg) and forces are in Newtons (N).',
      },
      {
        stepNumber: 2,
        title: 'Step 2: Calculate Net Unbalanced Force (F_net)',
        formulaOrText: 'F_net = F_pull - f = 28 N - 8 N = 20 N (forward)',
        explanation:
          'Because friction acts opposite to motion, subtract friction from the forward motor thrust.',
      },
      {
        stepNumber: 3,
        title: 'Step 3: Apply Newton’s Second Law (a = F_net / m)',
        formulaOrText: 'a = 20 N / 4 kg = 5 m/s²',
        explanation:
          'Divide Net Force (never raw pull force!) by mass to get acceleration = 5 m/s².',
      },
    ],
  },
  // 2. CLONE VARIATION #1 (Different values — Single MCQ)
  {
    id: 'clone-q-lom-2a',
    v2_format: 'single_mcq',
    parent_model_question_id: 'model-q-lom-2',
    prompt_text:
      'CLONE VARIATION #1: A 5 kg drone sled is pushed forward with 35 N of force against 10 N of opposing friction. What is the acceleration of the sled?',
    correct_answer: 'A',
    correct_option_ids: ['A'],
    options_json: [
      {
        id: 'A',
        text: '5 m/s² (F_net = 35 - 10 = 25 N; a = 25 / 5 = 5 m/s²)',
        linked_concept_id: 'concept-lom-2',
      },
      {
        id: 'B',
        text: '7 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'You divided 35 N directly by 5 kg and forgot to subtract the 10 N opposing friction force first!',
      },
      {
        id: 'C',
        text: '9 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'You added friction (35 + 10 = 45 N) instead of subtracting opposing friction!',
      },
      {
        id: 'D',
        text: '125 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'You multiplied Net Force by mass (25 × 5) instead of dividing F_net / m!',
      },
    ],
    explanation:
      'Step 1: F_net = 35 N - 10 N = 25 N. Step 2: a = F_net / m = 25 N / 5 kg = 5 m/s².',
  },
  // 3. CLONE VARIATION #2 (Different values — Multi-Correct MCQ with Amber/Red diagnostics)
  {
    id: 'clone-q-lom-2b',
    v2_format: 'multi_mcq',
    parent_model_question_id: 'model-q-lom-2',
    prompt_text:
      'CLONE VARIATION #2 (Multi-Correct): A 2 kg football is kicked with a horizontal force of 16 N while grass friction opposes it with 4 N. Which of the following statements are CORRECT? (Select all that apply)',
    correct_answer: 'A,B,C',
    correct_option_ids: ['A', 'B', 'C'],
    options_json: [
      {
        id: 'A',
        text: 'The Net Force acting on the football is 12 N forward',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'Forward force (16 N) minus opposing grass friction (4 N) equals 12 N net force.',
      },
      {
        id: 'B',
        text: 'The acceleration of the football at that instant is 6 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'Using a = F_net / m → 12 N / 2 kg = 6 m/s².',
      },
      {
        id: 'C',
        text: 'If the mass of the ball were doubled to 4 kg with the same 12 N net force, acceleration would halve to 3 m/s²',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'Acceleration is inversely proportional to mass (a = F_net / m).',
      },
      {
        id: 'D',
        text: 'The acceleration of the football is 8 m/s² because only the 16 N kick force counts',
        linked_concept_id: 'concept-lom-2',
        misconception_note:
          'Trap! You cannot ignore opposing friction when calculating net acceleration.',
      },
    ],
    explanation:
      'Statements A (F_net = 12 N), B (a = 12/2 = 6 m/s²), and C (doubling mass halves acceleration to 3 m/s²) are all true; D ignores friction.',
  },
  // 4. ASSERTION & REASONING CHECK
  {
    id: 'clone-q-lom-2c',
    v2_format: 'assertion_reason',
    prompt_text:
      'Evaluate the following Assertion (A) and Reason (R) regarding Newton’s Second Law:',
    correct_answer: 'A',
    assertion_text:
      'A cricketer pulls their hands backward while catching a fast-moving cricket ball.',
    reason_text:
      'Increasing the stopping time Δt for a given change in momentum Δp reduces the impact force F = Δp / Δt on the hands.',
    explanation:
      'By F = Δp / Δt, increasing the time interval Δt directly decreases the rate of change of momentum and therefore reduces the stinging force on the palms.',
  },
  // 5. INTERACTIVE NODE-CONNECTING "MATCH THE FOLLOWING"
  {
    id: 'clone-q-lom-2d',
    v2_format: 'match_nodes',
    prompt_text:
      'Wire each Physics quantity on the left to its exact physical meaning or SI relation on the right:',
    correct_answer: 'MATCH',
    match_pairs_json: [
      {
        id: 'pair-1',
        leftNodeText: 'Net Force (F_net)',
        rightNodeText: 'Rate of change of momentum (Δp / Δt)',
        linkedConceptId: 'concept-lom-2',
        misconceptionNote: 'Newton’s Second Law states F_net = Δp / Δt = m·a.',
      },
      {
        id: 'pair-2',
        leftNodeText: 'Linear Momentum (p)',
        rightNodeText: 'Product of mass and velocity (m × v)',
        linkedConceptId: 'concept-lom-2',
        misconceptionNote: 'Momentum is defined as p = m × v (kg·m/s).',
      },
      {
        id: 'pair-3',
        leftNodeText: 'Impulse (J)',
        rightNodeText: 'Force × Time duration (F × Δt = Δp)',
        linkedConceptId: 'concept-lom-2',
        misconceptionNote: 'Impulse equals total change in momentum.',
      },
    ],
    explanation:
      'Connecting Force, Momentum, and Impulse forms the core triangle of Newton’s Second Law.',
  },
];

export default function Stage2And3LessonUnitScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ initialPhase?: string }>();
  const { profile } = useAuth();

  const initialTab: SubNotePhase =
    params.initialPhase === '2'
      ? 2
      : params.initialPhase === '3'
      ? 3
      : params.initialPhase === '4'
      ? 4
      : 1;

  const [activePhase, setActivePhase] = useState<SubNotePhase>(initialTab);
  const [visualSlideIdx, setVisualSlideIdx] = useState<number>(0);
  const [formulaUncovered, setFormulaUncovered] = useState<boolean>(false);
  const [revealedModelSteps, setRevealedModelSteps] = useState<number>(1);

  // Remediation Drawer State (triggered when tapping Amber/Red concept cracks)
  const [remediationModal, setRemediationModal] = useState<{
    visible: boolean;
    conceptId: string | null;
    noteText: string;
  }>({
    visible: false,
    conceptId: null,
    noteText: '',
  });

  const [practiceSummary, setPracticeSummary] = useState<{
    completed: boolean;
    avgScorePct: number;
  } | null>(null);

  const { modelQuestion } = useMemo(() => {
    return selectModelAndCloneQuestions(
      STARTER_CONCEPT_QUESTION_VAULT,
      'model-q-lom-2',
      2
    );
  }, []);

  const practiceQuestions = useMemo(() => {
    return STARTER_CONCEPT_QUESTION_VAULT.filter(
      (q) => q.v2_format !== 'model_archetype'
    );
  }, []);

  const hobbyExample =
    profile?.hobbies && profile.hobbies.length > 0
      ? profile.hobbies[0]
      : '⚽ Football';

  const visualSubNotes = [
    {
      title: 'Sub-Note 2.1: What Causes Acceleration?',
      body: `Imagine your favorite activity (${hobbyExample}): a stationary object never changes velocity unless an UNBALANCED Net Force acts on it. When multiple forces act at once, only the leftover Net Force (F_net) creates acceleration!`,
      formulaPill: 'F_net = m × a   ⟺   a = F_net / m',
    },
    {
      title: 'Sub-Note 2.2: Momentum & The Cushioning Secret',
      body: 'Momentum (p = m × v) measures how hard it is to stop a moving body. Newton realized that Net Force is simply how fast momentum changes over time!',
      formulaPill: 'F_net = Δp / Δt = m(v - u) / t',
    },
  ];

  const currentVisualNote = visualSubNotes[visualSlideIdx];
  const modelSteps = modelQuestion?.step_by_step_reveal_json ?? [];

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top 4-Sub-Note Navigation Bar (One Cognitive Action Per Screen) */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={Colors.light.textPrimary}
          />
        </Pressable>

        <View style={styles.subNoteTabsRow}>
          {SUB_NOTE_TABS.map((tab) => {
            const isActive = tab.phase === activePhase;
            return (
              <Pressable
                key={tab.phase}
                onPress={() => setActivePhase(tab.phase)}
                style={[
                  styles.subNoteTabBtn,
                  isActive && styles.subNoteTabBtnActive,
                ]}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={
                    isActive
                      ? Colors.light.primary
                      : Colors.light.textSubdued
                  }
                />
                <ThemedText
                  variant="caption"
                  style={
                    isActive
                      ? styles.subNoteTabTextActive
                      : styles.subNoteTabText
                  }
                >
                  {tab.shortTitle}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* SUB-NOTE 1: CUSTOM-SKINNED VIDEO NOTE */}
        {activePhase === 1 ? (
          <Card style={styles.phaseCard}>
            <View style={styles.badgePill}>
              <ThemedText variant="caption" style={styles.badgePillText}>
                SUB-NOTE 1 OF 4 • VIDEO LESSON • IDLE TIMER PAUSED WHILE PLAYING
              </ThemedText>
            </View>

            <ThemedText variant="screenTitle">
              🎥 Newton’s Second Law & Net Force
            </ThemedText>
            <ThemedText variant="body" style={styles.secondaryText}>
              Personalized for {profile?.grade_level?.replace('_', ' ').toUpperCase() ?? 'CLASS 9'} • Connected to your interest in {hobbyExample}.
            </ThemedText>

            <View style={styles.videoStageBox}>
              <Ionicons
                name="play-circle"
                size={60}
                color={Colors.light.primary}
              />
              <ThemedText variant="sectionHeader" style={styles.primaryText}>
                Solvmate Cinema Player (07:45)
              </ThemedText>
              <ThemedText variant="caption" style={styles.secondaryText}>
                Zero YouTube distractions • Clean chapter markers
              </ThemedText>
            </View>

            <View style={styles.focusGoalBox}>
              <ThemedText variant="caption" style={styles.primaryText}>
                🎯 WHAT TO WATCH FOR IN THIS VIDEO
              </ThemedText>
              <ThemedText variant="body">
                Notice why we always subtract opposing friction BEFORE dividing
                by mass m to find acceleration!
              </ThemedText>
            </View>

            <Button
              title="Next Sub-Note: Interactive Visual Slides →"
              onPress={() => setActivePhase(2)}
              variant="primary"
            />
          </Card>
        ) : null}

        {/* SUB-NOTE 2: INTERACTIVE OPUS HTML / VISUAL SLIDES */}
        {activePhase === 2 ? (
          <Card style={styles.phaseCard}>
            <View style={styles.topRowBetween}>
              <View style={styles.badgePill}>
                <ThemedText variant="caption" style={styles.badgePillText}>
                  SUB-NOTE 2 OF 4 • INTERACTIVE VISUAL SLIDE {visualSlideIdx + 1}{' '}
                  OF {visualSubNotes.length}
                </ThemedText>
              </View>
              <ThemedText variant="caption" style={styles.secondaryText}>
                Idle Guard: 180s
              </ThemedText>
            </View>

            <ThemedText variant="screenTitle">
              {currentVisualNote.title}
            </ThemedText>
            <ThemedText variant="body">{currentVisualNote.body}</ThemedText>

            {/* Tap-to-Uncover Formula Pill */}
            <Pressable
              onPress={() => setFormulaUncovered((prev) => !prev)}
              style={[
                styles.formulaRevealBox,
                formulaUncovered && styles.formulaRevealBoxOpen,
              ]}
            >
              <Ionicons
                name={formulaUncovered ? 'lock-open-outline' : 'finger-print'}
                size={22}
                color={Colors.light.secondary}
              />
              <View style={styles.flexOne}>
                <ThemedText variant="caption" style={styles.secondaryAccentText}>
                  {formulaUncovered
                    ? '✓ CORE FORMULA UNCOVERED'
                    : '👆 TAP TO UNCOVER THE CORE FORMULA'}
                </ThemedText>
                <ThemedText variant="questionPrompt">
                  {formulaUncovered
                    ? currentVisualNote.formulaPill
                    : '•••••• = ••• × •••  (Predict it in your head first!)'}
                </ThemedText>
              </View>
            </Pressable>

            <View style={styles.navRowBetween}>
              <Button
                title="← Prev Note"
                onPress={() => {
                  setVisualSlideIdx((p) => Math.max(0, p - 1));
                  setFormulaUncovered(false);
                }}
                disabled={visualSlideIdx === 0}
                variant="outline"
              />
              {visualSlideIdx < visualSubNotes.length - 1 ? (
                <Button
                  title="Next Visual Sub-Note →"
                  onPress={() => {
                    setVisualSlideIdx((p) => p + 1);
                    setFormulaUncovered(false);
                  }}
                  variant="primary"
                />
              ) : (
                <Button
                  title="Next: Model Question Step-by-Step Reveal →"
                  onPress={() => {
                    setRevealedModelSteps(1);
                    setActivePhase(3);
                  }}
                  variant="primary"
                />
              )}
            </View>
          </Card>
        ) : null}

        {/* SUB-NOTE 3: MODEL QUESTION ARCHETYPE (STEP-BY-STEP WORKED REVEAL — NO TYPING) */}
        {activePhase === 3 && modelQuestion ? (
          <Card style={styles.phaseCard}>
            <View style={styles.badgePill}>
              <ThemedText variant="caption" style={styles.badgePillText}>
                SUB-NOTE 3 OF 4 • MODEL QUESTION STEP-BY-STEP REVEAL (NO TYPING)
              </ThemedText>
            </View>

            <ThemedText variant="screenTitle">
              🔬 Worked Model Question Blueprint
            </ThemedText>
            <ThemedText variant="body" style={styles.secondaryText}>
              You don’t need to answer this question! Reveal each logical step
              one by one and understand the recipe—then you will solve 2 similar
              Clone Questions with different numbers in Sub-Note 4.
            </ThemedText>

            <View style={styles.modelPromptBox}>
              <ThemedText variant="questionPrompt">
                {modelQuestion.prompt_text}
              </ThemedText>
            </View>

            {/* Step-by-Step Reveal Stack */}
            <View style={styles.stepsStack}>
              {modelSteps.slice(0, revealedModelSteps).map((step) => (
                <View key={step.stepNumber} style={styles.revealedStepCard}>
                  <ThemedText variant="caption" style={styles.secondaryAccentText}>
                    {step.title.toUpperCase()}
                  </ThemedText>
                  <ThemedText variant="questionPrompt" style={styles.primaryText}>
                    {step.formulaOrText}
                  </ThemedText>
                  <ThemedText variant="body" style={styles.secondaryText}>
                    {step.explanation}
                  </ThemedText>
                </View>
              ))}
            </View>

            {revealedModelSteps < modelSteps.length ? (
              <Button
                title={`👆 Tap to Reveal Step ${revealedModelSteps + 1} of ${
                  modelSteps.length
                }`}
                onPress={() =>
                  setRevealedModelSteps((prev) =>
                    Math.min(modelSteps.length, prev + 1)
                  )
                }
                variant="secondary"
              />
            ) : (
              <Button
                title="✓ I Understand the Model — Solve Clone Questions Now →"
                onPress={() => {
                  setPracticeSummary(null);
                  setActivePhase(4);
                }}
                variant="primary"
              />
            )}
          </Card>
        ) : null}

        {/* SUB-NOTE 4: 2 CLONE QUESTIONS + 4 ENTRANCE QUESTION FORMATS */}
        {activePhase === 4 ? (
          <>
            {!practiceSummary?.completed ? (
              <V2EntranceQuestionRunner
                questions={practiceQuestions}
                onOpenSubNoteRemediation={(conceptId, noteText) => {
                  setRemediationModal({
                    visible: true,
                    conceptId,
                    noteText,
                  });
                }}
                onCompleteAllQuestions={(_results: V2QuestionAttemptSummary[], avgScorePct: number) => {
                  setPracticeSummary({
                    completed: true,
                    avgScorePct,
                  });
                }}
              />
            ) : (
              <Card style={styles.phaseCard}>
                <Ionicons
                  name={
                    practiceSummary.avgScorePct >= 70
                      ? 'trophy'
                      : 'refresh-circle'
                  }
                  size={48}
                  color={
                    practiceSummary.avgScorePct >= 70
                      ? Colors.light.success
                      : Colors.light.warning
                  }
                />
                <ThemedText variant="screenTitle">
                  {practiceSummary.avgScorePct >= 70
                    ? `Concept Mastered (${practiceSummary.avgScorePct}%)! 🎉`
                    : `Scored ${practiceSummary.avgScorePct}% (70% Gate Required)`}
                </ThemedText>
                <ThemedText variant="body" style={styles.secondaryText}>
                  {practiceSummary.avgScorePct >= 70
                    ? 'Your speed and accuracy have been automatically logged into the Implicit Zero-Button FSRS & Weakness Priority Engine!'
                    : 'Review the Model Question steps or retry the Clone Questions to reach the 70% mastery gate.'}
                </ThemedText>

                <View style={styles.navRowBetween}>
                  <Button
                    title="Retry Clone Questions"
                    onPress={() => setPracticeSummary(null)}
                    variant="outline"
                  />
                  <Button
                    title="Continue 2-Hour Mission Flow →"
                    onPress={() => {
                      (router.replace as (href: string) => void)(
                        '/(student)/study'
                      );
                    }}
                    variant="primary"
                  />
                </View>
              </Card>
            )}
          </>
        ) : null}
      </ScrollView>

      {/* Instant Sub-Note Remediation Modal when student clicks an Amber or Red Concept Crack */}
      <Modal
        animationType="slide"
        transparent
        visible={remediationModal.visible}
        onRequestClose={() =>
          setRemediationModal((prev) => ({ ...prev, visible: false }))
        }
      >
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <View style={styles.topRowBetween}>
              <ThemedText variant="caption" style={styles.primaryText}>
                🔧 INSTANT SUB-NOTE REMEDIATION • REPAIR CONCEPT CRACK
              </ThemedText>
              <Pressable
                onPress={() =>
                  setRemediationModal((prev) => ({ ...prev, visible: false }))
                }
              >
                <Ionicons
                  name="close-circle"
                  size={26}
                  color={Colors.light.textSecondary}
                />
              </Pressable>
            </View>

            <ThemedText variant="sectionHeader">
              Missing Connection Note
            </ThemedText>
            <ThemedText variant="body">{remediationModal.noteText}</ThemedText>

            <View style={styles.focusGoalBox}>
              <ThemedText variant="caption" style={styles.secondaryAccentText}>
                CORE SUB-NOTE SUMMARY
              </ThemedText>
              <ThemedText variant="body">
                Always draw all forces acting on the mass first. Subtract
                opposing forces (F_net = F_pull - f), and only then divide by
                mass (a = F_net / m).
              </ThemedText>
            </View>

            <View style={styles.navRowBetween}>
              <Button
                title="Open Visual Sub-Note 2"
                onPress={() => {
                  setRemediationModal((prev) => ({ ...prev, visible: false }));
                  setActivePhase(2);
                }}
                variant="outline"
              />
              <Button
                title="Got It — Back to Question"
                onPress={() =>
                  setRemediationModal((prev) => ({ ...prev, visible: false }))
                }
                variant="primary"
              />
            </View>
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
  flexOne: {
    flex: 1,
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
  subNoteTabsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  subNoteTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 3,
  },
  subNoteTabBtnActive: {
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  subNoteTabText: {
    color: Colors.light.textSubdued,
    fontSize: 11,
  },
  subNoteTabTextActive: {
    color: Colors.light.primary,
    fontWeight: '700',
    fontSize: 11,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  phaseCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  topRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  navRowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  badgePill: {
    alignSelf: 'flex-start',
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
  videoStageBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.xl,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.xs,
  },
  focusGoalBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: 4,
  },
  formulaRevealBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.surfaceMuted,
    gap: Spacing.sm,
  },
  formulaRevealBoxOpen: {
    borderColor: Colors.light.secondary,
    backgroundColor: Colors.light.secondaryLight,
  },
  modelPromptBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  stepsStack: {
    gap: Spacing.sm,
  },
  revealedStepCard: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.secondary,
    gap: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: `${Colors.light.textPrimary}8C`,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
});
