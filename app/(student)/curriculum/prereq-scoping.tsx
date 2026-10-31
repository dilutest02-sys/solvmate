// File: app/(student)/curriculum/prereq-scoping.tsx
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  evaluatePrerequisiteGateAttempt,
  sampleShuffledPrerequisiteQuestions,
  shuffleItems,
} from '@/lib/evaluation/v2-question-evaluators';

interface PrerequisiteCarouselSlide {
  slideNumber: number;
  tag: string;
  title: string;
  formulaHighlight: string;
  explanation: string;
  workedMiniExample: string;
}

interface PrerequisitePoolQuestion {
  id: string;
  prerequisite_id: string;
  promptText: string;
  options: string[];
  correctAnswer: string;
  conceptReminder: string;
}

const PREREQ_CAROUSEL_SLIDES: readonly PrerequisiteCarouselSlide[] = [
  {
    slideNumber: 1,
    tag: 'FOUNDATION 1 OF 4 • TRIGONOMETRY VALUES',
    title: 'Essential Sine & Cosine Angles (0°, 30°, 45°, 60°, 90°)',
    formulaHighlight: 'sin 0° = 0  |  sin 30° = 1/2  |  cos 60° = 1/2  |  sin 90° = 1',
    explanation:
      'Whenever a force pulls at an angle or a block slides down a ramp, we split the force using sin θ (opposite side) and cos θ (adjacent side).',
    workedMiniExample:
      'If a 20 N force acts at 30° to the ground, its vertical upward pull is 20 × sin 30° = 20 × (1/2) = 10 N.',
  },
  {
    slideNumber: 2,
    tag: 'FOUNDATION 2 OF 4 • VECTOR COMPONENTS',
    title: 'Splitting a Tilted Vector into Horizontal & Vertical Parts',
    formulaHighlight: 'Adjacent to θ → F cos θ   |   Opposite to θ → F sin θ',
    explanation:
      'The side touching the angle θ always gets cos θ ("co-sign = close side"). The side across from θ gets sin θ.',
    workedMiniExample:
      'For a 10 N force at 60° with the horizontal X-axis: Fx = 10 cos 60° = 5 N, and Fy = 10 sin 60° = 8.66 N.',
  },
  {
    slideNumber: 3,
    tag: 'FOUNDATION 3 OF 4 • SI UNITS & CONVERSIONS',
    title: 'Converting Grams to Kilograms & cm/s² to m/s²',
    formulaHighlight: '1 kg = 1000 g   |   1 N = 1 kg·m/s²   |   500 g = 0.5 kg',
    explanation:
      'Newton’s laws only work in standard SI units (kilograms, meters, seconds). Always convert grams (g) to kilograms (kg) before multiplying!',
    workedMiniExample:
      'A 250 g ball has mass m = 250 / 1000 = 0.25 kg. If a = 4 m/s², Force F = 0.25 × 4 = 1 N.',
  },
  {
    slideNumber: 4,
    tag: 'FOUNDATION 4 OF 4 • NET FORCE & SIGNS',
    title: 'Adding & Subtracting Forces Along a Straight Line',
    formulaHighlight: 'Same Direction: F_net = F1 + F2   |   Opposite: F_net = F1 - F2',
    explanation:
      'Forces are vectors—direction matters! Tug-of-war forces in opposite directions subtract; forces pushing the same way add together.',
    workedMiniExample:
      'If 15 N pulls right and 6 N friction pulls left, Net Force = 15 - 6 = 9 N to the right.',
  },
];

// Starter Prerequisite Question Pool (12 distinct questions; supports 50+ teacher-uploaded questions)
const PREREQUISITE_QUESTION_POOL: readonly PrerequisitePoolQuestion[] = [
  {
    id: 'pq-1',
    prerequisite_id: 'prereq-lom',
    promptText: 'What is the exact value of sin 30°?',
    options: ['1/2 (0.5)', '√3 / 2', '1', '0'],
    correctAnswer: '1/2 (0.5)',
    conceptReminder: 'Slide 1: sin 30° = 1/2 (0.5).',
  },
  {
    id: 'pq-2',
    prerequisite_id: 'prereq-lom',
    promptText: 'What is the exact value of cos 60°?',
    options: ['1/2 (0.5)', '0', '√2 / 2', '1'],
    correctAnswer: '1/2 (0.5)',
    conceptReminder: 'Slide 1: cos 60° equals sin 30° = 1/2.',
  },
  {
    id: 'pq-3',
    prerequisite_id: 'prereq-lom',
    promptText: 'Before using F = ma, what is 400 grams expressed in SI units (kilograms)?',
    options: ['0.4 kg', '4 kg', '40 kg', '0.04 kg'],
    correctAnswer: '0.4 kg',
    conceptReminder: 'Slide 3: Divide grams by 1000 → 400 / 1000 = 0.4 kg.',
  },
  {
    id: 'pq-4',
    prerequisite_id: 'prereq-lom',
    promptText: 'If a force F makes an angle θ with the horizontal X-axis, which component lies along the X-axis (touching θ)?',
    options: ['F cos θ', 'F sin θ', 'F tan θ', 'F / θ'],
    correctAnswer: 'F cos θ',
    conceptReminder: 'Slide 2: The side touching angle θ always gets cos θ.',
  },
  {
    id: 'pq-5',
    prerequisite_id: 'prereq-lom',
    promptText: 'A box is pulled right with 18 N while friction pulls left with 5 N. What is the Net Force?',
    options: ['13 N to the right', '23 N to the right', '13 N to the left', '90 N'],
    correctAnswer: '13 N to the right',
    conceptReminder: 'Slide 4: Opposite forces subtract → 18 N - 5 N = 13 N right.',
  },
  {
    id: 'pq-6',
    prerequisite_id: 'prereq-lom',
    promptText: 'What is the value of sin 0° and cos 0° respectively?',
    options: ['sin 0° = 0 and cos 0° = 1', 'sin 0° = 1 and cos 0° = 0', 'Both are 0', 'Both are 1/2'],
    correctAnswer: 'sin 0° = 0 and cos 0° = 1',
    conceptReminder: 'Slide 1: At 0°, sin 0° = 0 and cos 0° = 1.',
  },
  {
    id: 'pq-7',
    prerequisite_id: 'prereq-lom',
    promptText: 'A 30 N force acts at 30° above the horizontal. What is its vertical upward component (F sin 30°)?',
    options: ['15 N', '30 N', '10 N', '60 N'],
    correctAnswer: '15 N',
    conceptReminder: 'Slide 1 & 2: 30 × sin 30° = 30 × (1/2) = 15 N.',
  },
  {
    id: 'pq-8',
    prerequisite_id: 'prereq-lom',
    promptText: 'Which combination of units equals 1 Newton (1 N)?',
    options: ['1 kg · m/s²', '1 g · cm/s²', '1 kg · m/s', '1 kg / s²'],
    correctAnswer: '1 kg · m/s²',
    conceptReminder: 'Slide 3: 1 Newton is defined in SI units as 1 kg · m/s².',
  },
  {
    id: 'pq-9',
    prerequisite_id: 'prereq-lom',
    promptText: 'Two friends push a stalled car in the SAME direction with 120 N and 80 N. What is the net push force?',
    options: ['200 N', '40 N', '9600 N', '100 N'],
    correctAnswer: '200 N',
    conceptReminder: 'Slide 4: Forces in the same direction add → 120 + 80 = 200 N.',
  },
  {
    id: 'pq-10',
    prerequisite_id: 'prereq-lom',
    promptText: 'What is 2500 grams converted into kilograms (kg)?',
    options: ['2.5 kg', '25 kg', '0.25 kg', '250 kg'],
    correctAnswer: '2.5 kg',
    conceptReminder: 'Slide 3: 2500 / 1000 = 2.5 kg.',
  },
];

const CHAPTER_SCOPING_ROADMAP_STEPS = [
  {
    stage: 'Stage 1 (Current)',
    title: 'Prerequisites & Big-Picture Scoping',
    desc: 'Verify Trigonometry, Vectors, and SI Units before touching Newton’s Laws.',
  },
  {
    stage: 'Stage 2',
    title: 'Core Concepts + Model Questions + 1..N Cumulative Quizzes',
    desc: 'Inertia → F = ma → Action-Reaction, each taught via bite-sized Sub-Notes and Model Question reveals.',
  },
  {
    stage: 'Stage 3',
    title: 'Step-by-Step Procedure Recipes',
    desc: 'Algorithmic recipes for Free-Body Diagrams (FBD) and Inclined Plane numericals.',
  },
  {
    stage: 'Stage 4',
    title: 'Cross-Subject Analogies & Your 3D Mind-Map Canvas',
    desc: 'Connect Force & Motion to Fluid Pressure and build your own 3D network map.',
  },
  {
    stage: 'Stage 5',
    title: '60-Second Evidence & Reference Vault',
    desc: 'Lock in SI constants, friction coefficients, and angle values with 100% accuracy.',
  },
];

export default function Stage1PrerequisiteAndScopingScreen() {
  const router = useRouter();

  // 3 Sequential Phases inside Stage 1:
  // 1. 'carousel_study' -> Student reads colorful Prerequisite Carousel/PDF & clicks "Okay"
  // 2. 'shuffled_5q_gate' -> 5 shuffled questions from pool (must get 5/5 = 100%, else back to carousel!)
  // 3. 'chapter_scoping' -> Watch 7-10m Scoping Video & view Sequential Chapter Roadmap
  const [phase, setPhase] = useState<
    'carousel_study' | 'shuffled_5q_gate' | 'chapter_scoping'
  >('carousel_study');

  const [currentSlideIdx, setCurrentSlideIdx] = useState<number>(0);
  const [shuffleRoundSeed, setShuffleRoundSeed] = useState<number>(1);
  const [currentQIdx, setCurrentQIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answersRecord, setAnswersRecord] = useState<
    Array<{ question: PrerequisitePoolQuestion; chosen: string; isCorrect: boolean }>
  >([]);
  const [gateFinishedResult, setGateFinishedResult] = useState<
    ReturnType<typeof evaluatePrerequisiteGateAttempt> | null
  >(null);

  // Sample 5 shuffled questions from the Prerequisite Pool whenever a new attempt starts
  const activeFiveQuestions = useMemo(() => {
    const sampled = sampleShuffledPrerequisiteQuestions(
      PREREQUISITE_QUESTION_POOL,
      'prereq-lom',
      5
    );
    return sampled.map((q) => ({
      ...q,
      options: shuffleItems(q.options),
    }));
  }, [shuffleRoundSeed]);

  const activeSlide = PREREQ_CAROUSEL_SLIDES[currentSlideIdx];
  const activeQuestion = activeFiveQuestions[currentQIdx];

  const handleCloseCarouselAndStartGate = () => {
    setShuffleRoundSeed((prev) => prev + 1);
    setCurrentQIdx(0);
    setSelectedOption(null);
    setAnswersRecord([]);
    setGateFinishedResult(null);
    setPhase('shuffled_5q_gate');
  };

  const handleSubmitQuestionAnswer = () => {
    if (!activeQuestion || !selectedOption) return;
    const isCorrect = selectedOption === activeQuestion.correctAnswer;
    const nextRecord = [
      ...answersRecord,
      { question: activeQuestion, chosen: selectedOption, isCorrect },
    ];
    setAnswersRecord(nextRecord);
    setSelectedOption(null);

    if (currentQIdx + 1 < activeFiveQuestions.length) {
      setCurrentQIdx(currentQIdx + 1);
    } else {
      const correctTotal = nextRecord.filter((r) => r.isCorrect).length;
      const evaluation = evaluatePrerequisiteGateAttempt(
        correctTotal,
        activeFiveQuestions.length
      );
      setGateFinishedResult(evaluation);
    }
  };

  const handleReturnToCarouselAfterMiss = () => {
    setCurrentSlideIdx(0);
    setGateFinishedResult(null);
    setPhase('carousel_study');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Top Stage 1 Progress Header */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={Colors.light.textPrimary}
          />
        </Pressable>
        <View style={styles.headerCenter}>
          <ThemedText variant="caption" style={styles.stageBadge}>
            STAGE 1 OF 5 • PREREQUISITE 5/5 GATE & CHAPTER SCOPING
          </ThemedText>
          <ThemedText variant="bodySemiBold">
            {phase === 'carousel_study'
              ? 'Step 1: Read Colorful Prerequisite Carousel'
              : phase === 'shuffled_5q_gate'
              ? 'Step 2: 5-Question Shuffled Gate (5/5 Required)'
              : 'Step 3: Big-Picture Chapter Scoping'}
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* PHASE 1: COLORFUL PREREQUISITE CAROUSEL / PDF STUDY PAGE */}
        {phase === 'carousel_study' ? (
          <>
            <Card style={styles.infoBanner}>
              <View style={styles.bannerRow}>
                <Ionicons
                  name="layers-outline"
                  size={24}
                  color={Colors.light.primary}
                />
                <View style={styles.bannerTextCol}>
                  <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                    2-Minute Foundation Carousel (Read Carefully!)
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.secondaryText}>
                    Study all {PREREQ_CAROUSEL_SLIDES.length} prerequisite
                    slides below. When you click “Okay, I Understand”,
                    this page will close and we will shuffle 5 questions from the
                    prerequisite pool. You must score 5/5 (100%) to unlock
                    Lesson 1!
                  </ThemedText>
                </View>
              </View>
            </Card>

            {/* Slide Indicator Dots */}
            <View style={styles.dotsRow}>
              {PREREQ_CAROUSEL_SLIDES.map((s, idx) => (
                <Pressable
                  key={s.slideNumber}
                  onPress={() => setCurrentSlideIdx(idx)}
                  style={[
                    styles.dotPill,
                    idx === currentSlideIdx && styles.dotPillActive,
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    style={
                      idx === currentSlideIdx
                        ? styles.dotTextActive
                        : styles.secondaryText
                    }
                  >
                    Slide {s.slideNumber}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            {/* Colorful Carousel Card */}
            <Card style={styles.carouselCard}>
              <View style={styles.carouselTagPill}>
                <ThemedText variant="caption" style={styles.carouselTagText}>
                  {activeSlide.tag}
                </ThemedText>
              </View>

              <ThemedText variant="screenTitle">{activeSlide.title}</ThemedText>

              <View style={styles.formulaBox}>
                <ThemedText variant="questionPrompt" style={styles.formulaText}>
                  {activeSlide.formulaHighlight}
                </ThemedText>
              </View>

              <ThemedText variant="body" style={styles.bodyText}>
                {activeSlide.explanation}
              </ThemedText>

              <View style={styles.exampleBox}>
                <ThemedText variant="caption" style={styles.primaryText}>
                  💡 WORKED MINI-EXAMPLE
                </ThemedText>
                <ThemedText variant="bodySemiBold" style={styles.bodyText}>
                  {activeSlide.workedMiniExample}
                </ThemedText>
              </View>

              <View style={styles.carouselNavRow}>
                <Button
                  title="← Previous Slide"
                  onPress={() =>
                    setCurrentSlideIdx((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentSlideIdx === 0}
                  variant="outline"
                />
                {currentSlideIdx < PREREQ_CAROUSEL_SLIDES.length - 1 ? (
                  <Button
                    title="Next Slide →"
                    onPress={() =>
                      setCurrentSlideIdx((prev) =>
                        Math.min(PREREQ_CAROUSEL_SLIDES.length - 1, prev + 1)
                      )
                    }
                    variant="primary"
                  />
                ) : (
                  <Button
                    title="✓ Okay, I Understand All — Start 5/5 Check"
                    onPress={handleCloseCarouselAndStartGate}
                    variant="secondary"
                  />
                )}
              </View>
            </Card>

            <Card style={styles.readyFooterCard}>
              <ThemedText variant="bodySemiBold">
                Already know all 4 foundation slides thoroughly?
              </ThemedText>
              <Button
                title="Close Prerequisite Page & Shuffle 5 Questions →"
                onPress={handleCloseCarouselAndStartGate}
                variant="primary"
              />
            </Card>
          </>
        ) : null}

        {/* PHASE 2: SHUFFLED 5-QUESTION VERIFICATION GATE (5/5 = 100% REQUIRED) */}
        {phase === 'shuffled_5q_gate' ? (
          <>
            {!gateFinishedResult ? (
              <Card style={styles.quizCard}>
                <View style={styles.quizTopRow}>
                  <View style={styles.carouselTagPill}>
                    <ThemedText variant="caption" style={styles.carouselTagText}>
                      SHUFFLED QUESTION {currentQIdx + 1} OF{' '}
                      {activeFiveQuestions.length} • 5/5 REQUIRED
                    </ThemedText>
                  </View>
                  <ThemedText variant="caption" style={styles.secondaryText}>
                    Pool Size: {PREREQUISITE_QUESTION_POOL.length}+ Qs
                  </ThemedText>
                </View>

                <ThemedText variant="questionPrompt">
                  {activeQuestion.promptText}
                </ThemedText>

                <View style={styles.optionsCol}>
                  {activeQuestion.options.map((opt) => {
                    const isSelected = selectedOption === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => setSelectedOption(opt)}
                        style={[
                          styles.optionBtn,
                          isSelected && styles.optionBtnSelected,
                        ]}
                      >
                        <Ionicons
                          name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                          size={20}
                          color={
                            isSelected
                              ? Colors.light.primary
                              : Colors.light.textSubdued
                          }
                        />
                        <ThemedText
                          variant="bodySemiBold"
                          style={
                            isSelected
                              ? styles.primaryText
                              : styles.bodyText
                          }
                        >
                          {opt}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                <Button
                  title={
                    currentQIdx + 1 < activeFiveQuestions.length
                      ? 'Submit & Next Prerequisite Question →'
                      : 'Lock Answer & Check 5/5'
                  }
                  onPress={handleSubmitQuestionAnswer}
                  disabled={!selectedOption}
                  variant="primary"
                />
              </Card>
            ) : (
              <Card
                style={[
                  styles.quizCard,
                  gateFinishedResult.passedGate
                    ? styles.resultCardPass
                    : styles.resultCardFail,
                ]}
              >
                <View style={styles.bannerRow}>
                  <Ionicons
                    name={
                      gateFinishedResult.passedGate
                        ? 'checkmark-done-circle'
                        : 'refresh-circle'
                    }
                    size={34}
                    color={
                      gateFinishedResult.passedGate
                        ? Colors.light.success
                        : Colors.light.error
                    }
                  />
                  <View style={styles.bannerTextCol}>
                    <ThemedText variant="screenTitle">
                      {gateFinishedResult.passedGate
                        ? '5/5 Perfect Prerequisite Mastery!'
                        : `Scored ${gateFinishedResult.correctCount}/${gateFinishedResult.totalRequired} — Re-Read Required`}
                    </ThemedText>
                    <ThemedText variant="body" style={styles.bodyText}>
                      {gateFinishedResult.actionMessage}
                    </ThemedText>
                  </View>
                </View>

                {/* Show any missed prerequisite reminders so student knows what to re-read */}
                {!gateFinishedResult.passedGate ? (
                  <View style={styles.missedList}>
                    {answersRecord
                      .filter((r) => !r.isCorrect)
                      .map((missed) => (
                        <View key={missed.question.id} style={styles.missedItemBox}>
                          <ThemedText variant="bodySemiBold" style={styles.errorText}>
                            ✗ Missed: {missed.question.promptText}
                          </ThemedText>
                          <ThemedText variant="caption" style={styles.bodyText}>
                            What to review in Carousel:{' '}
                            {missed.question.conceptReminder}
                          </ThemedText>
                        </View>
                      ))}
                  </View>
                ) : null}

                {gateFinishedResult.passedGate ? (
                  <Button
                    title="Continue to Step 3: Chapter Scoping Video & Map →"
                    onPress={() => setPhase('chapter_scoping')}
                    variant="primary"
                  />
                ) : (
                  <Button
                    title="📖 Re-Read Prerequisite Carousel (Then Re-Shuffle 5 Qs)"
                    onPress={handleReturnToCarouselAfterMiss}
                    variant="primary"
                  />
                )}
              </Card>
            )}
          </>
        ) : null}

        {/* PHASE 3: BIG-PICTURE CHAPTER SCOPING VIDEO & SEQUENTIAL ROADMAP */}
        {phase === 'chapter_scoping' ? (
          <>
            <Card style={styles.videoScopingCard}>
              <View style={styles.carouselTagPill}>
                <ThemedText variant="caption" style={styles.carouselTagText}>
                  STAGE 1.2 • 7–10 MIN BIG-PICTURE ORIENTATION VIDEO
                </ThemedText>
              </View>
              <ThemedText variant="screenTitle">
                🎥 Chapter Scoping: Why Laws of Motion Matter
              </ThemedText>
              <ThemedText variant="body" style={styles.secondaryText}>
                Before learning individual formulas, watch how Inertia, Force,
                Momentum, and Friction connect into one big-picture story.
              </ThemedText>

              <View style={styles.videoPlayerMock}>
                <Ionicons
                  name="play-circle"
                  size={54}
                  color={Colors.light.primary}
                />
                <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                  Inline Custom-Skinned Concept Player (08:30)
                </ThemedText>
                <ThemedText variant="caption" style={styles.secondaryText}>
                  Distraction-free playback • Auto-pauses idle timer while playing
                </ThemedText>
              </View>
            </Card>

            <Card style={styles.quizCard}>
              <ThemedText variant="sectionHeader">
                🗺️ Sequential Chapter Structural Roadmap
              </ThemedText>
              <ThemedText variant="caption" style={styles.secondaryText}>
                Here is the exact 5-Stage journey you will follow to master this
                chapter:
              </ThemedText>

              <View style={styles.roadmapList}>
                {CHAPTER_SCOPING_ROADMAP_STEPS.map((item, index) => (
                  <View key={item.stage} style={styles.roadmapRow}>
                    <View style={styles.roadmapBadgeCircle}>
                      <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                        {index + 1}
                      </ThemedText>
                    </View>
                    <View style={styles.roadmapTextCol}>
                      <ThemedText variant="caption" style={styles.stageBadge}>
                        {item.stage}
                      </ThemedText>
                      <ThemedText variant="bodySemiBold">
                        {item.title}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.secondaryText}>
                        {item.desc}
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>

              <Button
                title="🚀 Complete Stage 1 & Launch Concept 1 Sub-Notes →"
                onPress={() => {
                  (router.replace as (href: string) => void)(
                    '/(student)/curriculum/lesson-unit'
                  );
                }}
                variant="primary"
              />
            </Card>
          </>
        ) : null}
      </ScrollView>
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
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  backBtn: {
    padding: Spacing.xs,
  },
  headerCenter: {
    flex: 1,
  },
  stageBadge: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  infoBanner: {
    padding: Spacing.md,
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.border,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  bannerTextCol: {
    flex: 1,
    gap: 4,
  },
  primaryText: {
    color: Colors.light.primary,
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
  bodyText: {
    color: Colors.light.textPrimary,
  },
  errorText: {
    color: Colors.light.error,
  },
  dotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  dotPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  dotPillActive: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  dotTextActive: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  carouselCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.md,
  },
  carouselTagPill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  carouselTagText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  formulaBox: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },
  formulaText: {
    color: Colors.light.primary,
  },
  exampleBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: 4,
  },
  carouselNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  readyFooterCard: {
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quizCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  quizTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  optionsCol: {
    gap: Spacing.sm,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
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
  resultCardPass: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  resultCardFail: {
    borderColor: Colors.light.error,
    backgroundColor: Colors.light.errorBg,
  },
  missedList: {
    gap: Spacing.sm,
  },
  missedItemBox: {
    backgroundColor: Colors.light.card,
    padding: Spacing.md,
    borderRadius: Radii.sm,
    gap: 4,
  },
  videoScopingCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  videoPlayerMock: {
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.xl,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.xs,
  },
  roadmapList: {
    gap: Spacing.md,
  },
  roadmapRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  roadmapBadgeCircle: {
    width: 30,
    height: 30,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roadmapTextCol: {
    flex: 1,
    gap: 2,
  },
});
