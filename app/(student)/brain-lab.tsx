// File: app/(student)/brain-lab.tsx
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const BRAIN_LAB_STATE_STORAGE_KEY = '@solvmate:v2_brain_lab_skill_progress';

export interface SkillReinforcementDayDrill {
  dayNumber: 1 | 2 | 3 | 4 | 5;
  dayTitle: string;
  entranceSubjectTag: string;
  exerciseTypeLabel: string;
  scenarioPrompt: string;
  options: string[];
  correctIndex: number;
  skillReflexTakeaway: string;
}

export interface BrainLabSkillModule {
  id: string;
  weekBadge: string;
  badgeTitle: string;
  title: string;
  summary: string;
  youtubeUrl: string;
  keySteps: string[];
  howToApplyInCurriculum: string;
  quickCheckQuestion: string;
  quickCheckOptions: string[];
  correctOptionIndex: number;
  fiveDayReinforcementDrills: readonly SkillReinforcementDayDrill[];
}

const BRAIN_LAB_SKILL_MODULES: readonly BrainLabSkillModule[] = [
  {
    id: 'meta-mod-1',
    weekBadge: 'WEEK 1 • SESSIONS 1–2 + 5-DAY SKILL DRILL',
    badgeTitle: '🧠 Skill #1: 2D-to-3D Mind Architect',
    title: 'Turning 2D Textbook Paragraphs into a 3D Cause-Effect Network',
    summary:
      'First watch the 1–2 weekly classes to learn how to extract Cause → Mechanism → Effect nodes, then complete the 5-Day Skill Reinforcement Drills using high-yield Entrance concepts!',
    youtubeUrl: 'https://www.youtube.com/watch?v=5MgBikgcWnY',
    keySteps: [
      'Step 1: Strip away filler words and circle only the active physical or biological variables.',
      'Step 2: Wire directed arrows showing [Driving Cause] → [System Opposition] → [Net Effect].',
      'Step 3: Anchor the new 3D triangle to an everyday system you already know.',
    ],
    howToApplyInCurriculum:
      'Practiced for 25 mins in Block 1 across Physics, Chemistry, Biology & Maths entrance points.',
    quickCheckQuestion:
      'Why do we convert a 2D textbook paragraph into a 3D node-and-arrow web before memorizing formulas?',
    quickCheckOptions: [
      'Because long-term memory locks in cause-and-effect relationships between nodes, not page order',
      'Because drawing boxes takes up more time',
      'So we can memorize every word in the paragraph verbatim',
    ],
    correctOptionIndex: 0,
    fiveDayReinforcementDrills: [
      {
        dayNumber: 1,
        dayTitle: 'Day 1 Drill: Physics Force-Friction Node Extraction',
        entranceSubjectTag: 'PHYSICS ENTRANCE POINT • NEWTON’S SECOND LAW',
        exerciseTypeLabel: '2D-to-3D Node Extractor',
        scenarioPrompt:
          'Paragraph: "When a 30 N forward thrust acts on a 5 kg block across a rough surface with 10 N kinetic friction, the block accelerates at 4 m/s²." Which 3D causal chain correctly extracts this paragraph?',
        options: [
          '[Cause: 30N Pull - 10N Friction = 20N Net Force] → [Opposition: 5kg Mass] → [Effect: 4 m/s² Acceleration]',
          '[Cause: 5kg Mass] → [Opposition: 4 m/s²] → [Effect: 30N Pull]',
          '[Cause: 30N + 10N = 40N] → [Effect: 8 m/s² Acceleration]',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Always group (Driving Push - Opposing Friction) as the single Net Cause node!',
      },
      {
        dayNumber: 2,
        dayTitle: 'Day 2 Drill: Biology Osmosis & Cell Turgor Chain',
        entranceSubjectTag: 'BIOLOGY ENTRANCE POINT • CELL TRANSPORT',
        exerciseTypeLabel: '2D-to-3D Node Extractor',
        scenarioPrompt:
          'Paragraph: "Placing a plant cell in a hypotonic solution causes water to enter across the semi-permeable membrane, building turgor pressure against the rigid cell wall." Pick the exact 3D causal web:',
        options: [
          '[Cause: Higher Water Potential Outside (Hypotonic)] → [Mechanism: Endosmosis Across Membrane] → [Effect: Turgor Pressure Against Cell Wall]',
          '[Cause: Cell Wall Breaks] → [Effect: Hypotonic Solution Forms]',
          '[Cause: Exosmosis] → [Effect: Plasmolysis Shrinkage]',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: In Biology, always wire [Concentration Gradient] → [Membrane Direction] → [Structural Pressure]!',
      },
      {
        dayNumber: 3,
        dayTitle: 'Day 3 Drill: Chemistry Atomic Radius Trend Web',
        entranceSubjectTag: 'CHEMISTRY ENTRANCE POINT • PERIODIC TRENDS',
        exerciseTypeLabel: '2D-to-3D Node Extractor',
        scenarioPrompt:
          'Moving left to right across a Period, atomic radius decreases. How do you wire the 3D cause-and-effect nodes in your head?',
        options: [
          '[Cause: +1 Proton Added to Same Shell] → [Mechanism: Higher Effective Nuclear Charge (Z_eff) Pull] → [Effect: Valence Electron Cloud Pulled Closer]',
          '[Cause: New Electron Shells Added] → [Effect: Atom Gets Larger]',
          '[Cause: Shielding Increases Rapidly] → [Effect: Radius Expands]',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Never mug up periodic trends—wire [Nuclear Charge vs. Shell Count] → [Electrostatic Pull]!',
      },
      {
        dayNumber: 4,
        dayTitle: 'Day 4 Drill: Maths Trigonometric Component Split',
        entranceSubjectTag: 'MATHS & PHYSICS POINT • VECTOR RESOLUTION',
        exerciseTypeLabel: '20-Second Entrance Trap Spotter',
        scenarioPrompt:
          'A ramp makes angle θ with the horizontal floor. Gravity mg pulls straight down. Which 3D mental rule prevents swapping sin θ and cos θ?',
        options: [
          'Test θ = 0° (flat floor): at 0°, sliding pull down the ramp is 0, and sin 0° = 0 — so down-ramp MUST be mg sin θ!',
          'Always guess mg cos θ for every ramp direction',
          'Memorize page numbers from the textbook',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Extreme-angle testing (θ = 0° or 90°) verifies any 3D physics diagram in 5 seconds!',
      },
      {
        dayNumber: 5,
        dayTitle: 'Day 5 Drill: Cross-Subject Master Synthesis',
        entranceSubjectTag: 'HIGH-YIELD SYNTHESIS • FLUIDS, CIRCUITS & MOTION',
        exerciseTypeLabel: 'Cross-Chapter 3D Bridge',
        scenarioPrompt:
          'Final Day 5 Skill Lock: What single 3D equation skeleton unites Acceleration (a = F_net/m), Electric Current (I = V/R), and Heat Flow?',
        options: [
          'Rate of Flow / Change = (Net Driving Potential or Push) ÷ (System Inertia or Resistance)',
          'Every chapter uses a completely unrelated random rule',
          'Flow = Resistance × Opposition',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          '100% Skill Familiarity Achieved! You now automatically convert 2D text into 3D networks.',
      },
    ],
  },
  {
    id: 'meta-mod-2',
    weekBadge: 'WEEK 2 • SESSIONS 1–2 + 5-DAY SKILL DRILL',
    badgeTitle: '⚡ Skill #2: Feynman First-Principles Simplifier',
    title: 'Eliminating Jargon & Spotting Entrance Misconception Traps',
    summary:
      'Learn how to strip complex textbook definitions down to Class-8 plain language and spot common entrance exam traps before calculating.',
    youtubeUrl: 'https://www.youtube.com/watch?v=IlU-zDU6aQ0',
    keySteps: [
      'Step 1: Explain the concept without using any fancy textbook jargon words.',
      'Step 2: Check where your explanation gets fuzzy—that exact spot is your Concept Crack.',
      'Step 3: Check units and extreme cases (zero, infinity, negative) to trap-proof the rule.',
    ],
    howToApplyInCurriculum:
      'Used in Block 1 skill workouts and during your End-of-Day Socratic Oral Viva.',
    quickCheckQuestion:
      'According to the Feynman technique, what is the fastest way to tell if you only memorized a word without understanding it?',
    quickCheckOptions: [
      'Try explaining why it works to a younger student without using the textbook definition word',
      'Read the bold heading 10 times silently',
      'Copy the paragraph into a notebook in neat handwriting',
    ],
    correctOptionIndex: 0,
    fiveDayReinforcementDrills: [
      {
        dayNumber: 1,
        dayTitle: 'Day 1 Drill: Stripping Jargon from "Inertia"',
        entranceSubjectTag: 'PHYSICS ENTRANCE POINT • INERTIA & MASS',
        exerciseTypeLabel: 'Feynman Jargon Eliminator',
        scenarioPrompt:
          'Which plain-English explanation captures "Inertia is proportional to mass" with zero mug-up jargon?',
        options: [
          'Heavier objects hate changing their speed or direction more than lighter objects—so a loaded truck is harder to start or stop than a bicycle',
          'Inertia is the inherent property of a material body by virtue of which it cannot change its state',
          'Mass and velocity are identical quantities',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Plain-English physical picture first, formal symbol second!',
      },
      {
        dayNumber: 2,
        dayTitle: 'Day 2 Drill: Spotting the Action-Reaction Cancellation Trap',
        entranceSubjectTag: 'PHYSICS ENTRANCE POINT • NEWTON’S THIRD LAW',
        exerciseTypeLabel: '20-Second Entrance Trap Spotter',
        scenarioPrompt:
          'Trap Statement: "Since Action and Reaction are equal and opposite, they cancel each other out so nothing can ever move." Spot the flaw in 10 seconds:',
        options: [
          'Action and Reaction act on TWO DIFFERENT objects (Foot pushes Ground; Ground pushes Foot), so they never cancel on the same Free-Body Diagram!',
          'Action is always 2x larger than Reaction',
          'Reaction only happens after 10 seconds',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Forces only cancel if they act on the SAME body!',
      },
      {
        dayNumber: 3,
        dayTitle: 'Day 3 Drill: Chemistry Mole Concept in Plain Words',
        entranceSubjectTag: 'CHEMISTRY ENTRANCE POINT • STOICHIOMETRY',
        exerciseTypeLabel: 'Feynman Jargon Eliminator',
        scenarioPrompt:
          'How do you explain "1 Mole of any substance" using the Feynman everyday analogy?',
        options: [
          'Just like "1 dozen" always means 12 items (whether 12 feathers or 12 bricks), "1 mole" always means 6.022 × 10²³ particles—even though their total weights differ!',
          '1 mole always weighs 1 gram for every element',
          '1 mole is a unit of temperature',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Counting unit (Mole) vs. Mass unit (Grams) is never confused again!',
      },
      {
        dayNumber: 4,
        dayTitle: 'Day 4 Drill: Biology ATP Currency Analogy',
        entranceSubjectTag: 'BIOLOGY ENTRANCE POINT • CELLULAR RESPIRATION',
        exerciseTypeLabel: 'Feynman Jargon Eliminator',
        scenarioPrompt:
          'Why doesn’t a cell burn glucose directly for every tiny muscle twitch instead of making ATP?',
        options: [
          'Glucose is like a ₹2,000 note and ATP is like ₹10 loose change—cells convert big glucose into small ATP coins so they don’t waste energy on tiny tasks!',
          'Glucose has zero chemical energy',
          'ATP is only found outside living cells',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          'Reflex Locked: Everyday currency analogy locks in biological bioenergetics permanently!',
      },
      {
        dayNumber: 5,
        dayTitle: 'Day 5 Drill: Unit & Sign Sanity Check Reflex',
        entranceSubjectTag: 'MATHS & PHYSICS POINT • DIMENSIONAL CHECKING',
        exerciseTypeLabel: '20-Second Entrance Trap Spotter',
        scenarioPrompt:
          'In an entrance exam, three options for distance travelled are: (A) vt², (B) ut + ½at², (C) v / t. How do you eliminate (A) and (C) in 5 seconds without solving?',
        options: [
          'Check units: Distance must be in meters (m). Only ut (m/s × s = m) and ½at² (m/s² × s² = m) give meters!',
          'Guess option C because it looks shortest',
          'Skip every kinematics question',
        ],
        correctIndex: 0,
        skillReflexTakeaway:
          '100% Skill Familiarity Achieved! Dimensional sanity checking is now an automatic reflex.',
      },
    ],
  },
];

interface PersistedSkillState {
  masterclassPassedById: Record<string, boolean>;
  completedDrillDaysById: Record<string, number[]>;
}

export default function BrainLabSkillLoopScreen() {
  const router = useRouter();

  const [skillState, setSkillState] = useState<PersistedSkillState>({
    masterclassPassedById: {},
    completedDrillDaysById: {},
  });

  // Masterclass Modal State (1–2 Sessions/Week)
  const [activeMasterclassMod, setActiveMasterclassMod] =
    useState<BrainLabSkillModule | null>(null);
  const [selectedClassOption, setSelectedClassOption] = useState<number | null>(
    null
  );
  const [classFeedback, setClassFeedback] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);

  // 5-Day Skill-Reinforcement Exercise Modal State (Days 3–7 in Block 1)
  const [activeDrillMod, setActiveDrillMod] =
    useState<BrainLabSkillModule | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [selectedDrillOption, setSelectedDrillOption] = useState<number | null>(
    null
  );
  const [drillFeedback, setDrillFeedback] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(BRAIN_LAB_STATE_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setSkillState(JSON.parse(raw) as PersistedSkillState);
        }
      })
      .catch(() => {});
  }, []);

  const persistState = async (next: PersistedSkillState) => {
    setSkillState(next);
    try {
      await AsyncStorage.setItem(
        BRAIN_LAB_STATE_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore demo storage error
    }
  };

  const handleVerifyMasterclass = async () => {
    if (!activeMasterclassMod || selectedClassOption === null) return;
    if (selectedClassOption === activeMasterclassMod.correctOptionIndex) {
      const next: PersistedSkillState = {
        ...skillState,
        masterclassPassedById: {
          ...skillState.masterclassPassedById,
          [activeMasterclassMod.id]: true,
        },
      };
      await persistState(next);
      setClassFeedback({
        passed: true,
        message:
          '🎉 Masterclass Completed! You have unlocked the 5-Day Skill-Reinforcement Exercises for this technique!',
      });
    } else {
      setClassFeedback({
        passed: false,
        message:
          'Re-read the 3 Execution Steps above and pick the option that builds deep cause-and-effect understanding.',
      });
    }
  };

  const handleSubmitSkillDrill = async () => {
    if (!activeDrillMod || selectedDrillOption === null) return;
    const currentDrill =
      activeDrillMod.fiveDayReinforcementDrills[selectedDayIndex];
    if (!currentDrill) return;

    if (selectedDrillOption === currentDrill.correctIndex) {
      const existingDays =
        skillState.completedDrillDaysById[activeDrillMod.id] ?? [];
      const updatedDays = Array.from(
        new Set([...existingDays, currentDrill.dayNumber])
      );
      const next: PersistedSkillState = {
        ...skillState,
        masterclassPassedById: {
          ...skillState.masterclassPassedById,
          [activeDrillMod.id]: true,
        },
        completedDrillDaysById: {
          ...skillState.completedDrillDaysById,
          [activeDrillMod.id]: updatedDays,
        },
      };
      await persistState(next);
      setDrillFeedback({
        passed: true,
        message: `✓ Day ${currentDrill.dayNumber} Reinforced! ${currentDrill.skillReflexTakeaway}`,
      });
    } else {
      setDrillFeedback({
        passed: false,
        message:
          'Not quite! Apply the study skill step-by-step to the entrance concept above and try again.',
      });
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Header */}
        <View style={styles.headerBlock}>
          <View style={styles.pillBadge}>
            <Ionicons color={Colors.light.secondary} name="sparkles" size={14} />
            <ThemedText style={styles.pillBadgeText} variant="caption">
              BLOCK 1 (25 MINS DAILY) • 1–2 CLASSES + 5 DAYS SKILL REINFORCEMENT
            </ThemedText>
          </View>
          <ThemedText style={styles.screenTitle} variant="screenTitle">
            🧠 How to Learn: Skill & Reflex Lab
          </ThemedText>
          <ThemedText style={styles.subtitle} variant="body">
            Learn a study technique in 1–2 classes per week, then spend the next
            5 days repeating and reinforcing that skill on high-yield Entrance
            Exam concepts until it becomes automatic!
          </ThemedText>
        </View>

        {/* Win-Win Architecture Banner */}
        <Card style={styles.winWinBanner}>
          <View style={styles.rowStart}>
            <Ionicons color={Colors.light.primary} name="construct-outline" size={24} />
            <View style={styles.flexOne}>
              <ThemedText style={styles.primaryText} variant="bodySemiBold">
                Win-Win Design: Train Study Skills Using Entrance Exam Points
              </ThemedText>
              <ThemedText style={styles.subtitle} variant="caption">
                Every 5-Day Skill Reinforcement Exercise below uses real
                Physics, Chemistry, Biology & Maths entrance examination points—so
                you sharpen your learning reflex and entrance knowledge at the
                same time without cluttering your FSRS flashcard deck!
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Modules & 5-Day Skill Familiarity Cards */}
        {BRAIN_LAB_SKILL_MODULES.map((mod) => {
          const isClassPassed = Boolean(
            skillState.masterclassPassedById[mod.id]
          );
          const completedDays =
            skillState.completedDrillDaysById[mod.id] ?? [];
          const familiarityPct = Math.min(
            100,
            (isClassPassed ? 20 : 0) + completedDays.length * 16
          );

          const familiarityLabel =
            familiarityPct >= 100
              ? '🌟 Automatic Long-Term Reflex (100%)'
              : familiarityPct >= 50
              ? `⚡ Familiarizing (${familiarityPct}%)`
              : `🌱 New Skill (${familiarityPct}%)`;

          return (
            <Card key={mod.id} style={styles.moduleCard}>
              <View style={styles.rowBetween}>
                <ThemedText style={styles.weekText} variant="caption">
                  {mod.weekBadge}
                </ThemedText>
                <View style={styles.familiarityBadge}>
                  <ThemedText style={styles.primaryText} variant="caption">
                    {familiarityLabel}
                  </ThemedText>
                </View>
              </View>

              <ThemedText variant="sectionHeader">{mod.title}</ThemedText>
              <ThemedText style={styles.subtitle} variant="body">
                {mod.summary}
              </ThemedText>

              {/* Long-Term Skill Familiarity Progress Bar */}
              <View style={styles.meterSection}>
                <View style={styles.rowBetween}>
                  <ThemedText style={styles.subtitle} variant="caption">
                    5-Day Repetition Reflex Meter ({completedDays.length}/5
                    Reinforcement Days Done)
                  </ThemedText>
                  <ThemedText style={styles.secondaryAccent} variant="caption">
                    {familiarityPct}%
                  </ThemedText>
                </View>
                <View style={styles.meterTrack}>
                  <View
                    style={[
                      styles.meterFill,
                      { width: `${Math.max(5, familiarityPct)}%` },
                    ]}
                  />
                </View>
              </View>

              {/* 5-Day Reinforcement Day Pills */}
              <View style={styles.daysPillsRow}>
                {mod.fiveDayReinforcementDrills.map((drill, idx) => {
                  const isDayDone = completedDays.includes(drill.dayNumber);
                  return (
                    <Pressable
                      key={drill.dayNumber}
                      onPress={() => {
                        setActiveDrillMod(mod);
                        setSelectedDayIndex(idx);
                        setSelectedDrillOption(null);
                        setDrillFeedback(null);
                      }}
                      style={[
                        styles.dayPill,
                        isDayDone && styles.dayPillCompleted,
                      ]}
                    >
                      <Ionicons
                        name={isDayDone ? 'checkmark-circle' : 'fitness-outline'}
                        size={14}
                        color={isDayDone ? Colors.light.success : Colors.light.primary}
                      />
                      <ThemedText
                        variant="caption"
                        style={isDayDone ? styles.successText : styles.primaryText}
                      >
                        Day {drill.dayNumber}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.cardFooterRow}>
                <Button
                  onPress={() => {
                    setActiveMasterclassMod(mod);
                    setSelectedClassOption(null);
                    setClassFeedback(null);
                  }}
                  title={
                    isClassPassed
                      ? '🎥 Review Weekly Class'
                      : '▶ Step 1: Watch Weekly Masterclass'
                  }
                  variant={isClassPassed ? 'outline' : 'primary'}
                />
                <Button
                  onPress={() => {
                    const nextIdx = mod.fiveDayReinforcementDrills.findIndex(
                      (d) => !completedDays.includes(d.dayNumber)
                    );
                    setActiveDrillMod(mod);
                    setSelectedDayIndex(nextIdx >= 0 ? nextIdx : 0);
                    setSelectedDrillOption(null);
                    setDrillFeedback(null);
                  }}
                  title={`🏋️ Step 2: 5-Day Skill Exercises (${completedDays.length}/5)`}
                  variant="secondary"
                />
              </View>
            </Card>
          );
        })}
      </ScrollView>

      {/* MODAL 1: WEEKLY MASTERCLASS (1-2 SESSIONS/WEEK) */}
      <Modal
        animationType="slide"
        onRequestClose={() => setActiveMasterclassMod(null)}
        visible={Boolean(activeMasterclassMod)}
      >
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
          {activeMasterclassMod ? (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.rowBetween}>
                <ThemedText style={styles.weekText} variant="caption">
                  {activeMasterclassMod.badgeTitle}
                </ThemedText>
                <Pressable onPress={() => setActiveMasterclassMod(null)}>
                  <Ionicons color={Colors.light.textSecondary} name="close-circle" size={28} />
                </Pressable>
              </View>

              <ThemedText variant="screenTitle">
                {activeMasterclassMod.title}
              </ThemedText>

              <Card style={styles.videoCard}>
                <Ionicons color={Colors.light.primary} name="videocam" size={34} />
                <ThemedText style={styles.primaryText} variant="bodySemiBold">
                  🎥 How-to-Learn Weekly Class ({activeMasterclassMod.youtubeUrl})
                </ThemedText>
              </Card>

              <Card style={styles.moduleCard}>
                <ThemedText variant="sectionHeader">
                  The 3-Step Execution Formula
                </ThemedText>
                {activeMasterclassMod.keySteps.map((s, idx) => (
                  <View key={idx} style={styles.rowStart}>
                    <Ionicons color={Colors.light.secondary} name="checkmark-done-circle" size={18} />
                    <ThemedText style={styles.flexOne} variant="body">
                      {s}
                    </ThemedText>
                  </View>
                ))}
              </Card>

              <Card style={styles.moduleCard}>
                <ThemedText variant="sectionHeader">
                  Quick Class Check (Unlocks 5-Day Skill Exercises)
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {activeMasterclassMod.quickCheckQuestion}
                </ThemedText>

                <View style={styles.optionsCol}>
                  {activeMasterclassMod.quickCheckOptions.map((opt, idx) => {
                    const selected = selectedClassOption === idx;
                    return (
                      <Pressable
                        key={idx}
                        onPress={() => setSelectedClassOption(idx)}
                        style={[
                          styles.optionButton,
                          selected && styles.optionButtonSelected,
                        ]}
                      >
                        <ThemedText
                          variant="body"
                          style={selected ? styles.primaryText : styles.defaultText}
                        >
                          {opt}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {classFeedback ? (
                  <View
                    style={[
                      styles.feedbackBanner,
                      classFeedback.passed
                        ? styles.feedbackSuccess
                        : styles.feedbackError,
                    ]}
                  >
                    <ThemedText
                      variant="bodySemiBold"
                      style={
                        classFeedback.passed
                          ? styles.successText
                          : styles.errorText
                      }
                    >
                      {classFeedback.message}
                    </ThemedText>
                  </View>
                ) : null}

                <View style={styles.cardFooterRow}>
                  <Button
                    onPress={handleVerifyMasterclass}
                    title="Verify Class & Unlock 5-Day Drills"
                    variant="primary"
                  />
                  {classFeedback?.passed ? (
                    <Button
                      onPress={() => {
                        const mod = activeMasterclassMod;
                        setActiveMasterclassMod(null);
                        setActiveDrillMod(mod);
                        setSelectedDayIndex(0);
                        setSelectedDrillOption(null);
                        setDrillFeedback(null);
                      }}
                      title="Start Day 1 Skill Exercise Now →"
                      variant="secondary"
                    />
                  ) : null}
                </View>
              </Card>
            </ScrollView>
          ) : null}
        </SafeAreaView>
      </Modal>

      {/* MODAL 2: 5-DAY SKILL-REINFORCEMENT EXERCISES (BUILT ON ENTRANCE POINTS) */}
      <Modal
        animationType="slide"
        onRequestClose={() => setActiveDrillMod(null)}
        visible={Boolean(activeDrillMod)}
      >
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
          {activeDrillMod ? (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.rowBetween}>
                <ThemedText style={styles.weekText} variant="caption">
                  5-DAY SKILL REINFORCEMENT • BLOCK 1 (25M WORKOUT)
                </ThemedText>
                <Pressable onPress={() => setActiveDrillMod(null)}>
                  <Ionicons color={Colors.light.textSecondary} name="close-circle" size={28} />
                </Pressable>
              </View>

              <ThemedText variant="screenTitle">
                {activeDrillMod.badgeTitle}
              </ThemedText>

              {/* Day 1..5 Selector Tabs */}
              <View style={styles.daysPillsRow}>
                {activeDrillMod.fiveDayReinforcementDrills.map((d, idx) => {
                  const isCurrent = idx === selectedDayIndex;
                  const isDone = (
                    skillState.completedDrillDaysById[activeDrillMod.id] ?? []
                  ).includes(d.dayNumber);

                  return (
                    <Pressable
                      key={d.dayNumber}
                      onPress={() => {
                        setSelectedDayIndex(idx);
                        setSelectedDrillOption(null);
                        setDrillFeedback(null);
                      }}
                      style={[
                        styles.dayPill,
                        isCurrent && styles.optionButtonSelected,
                        isDone && styles.dayPillCompleted,
                      ]}
                    >
                      <ThemedText
                        variant="caption"
                        style={isCurrent ? styles.primaryText : styles.defaultText}
                      >
                        {isDone ? '✓ ' : ''}Day {d.dayNumber}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>

              {(() => {
                const currentDrill =
                  activeDrillMod.fiveDayReinforcementDrills[selectedDayIndex];
                if (!currentDrill) return null;

                return (
                  <Card style={styles.moduleCard}>
                    <View style={styles.rowBetween}>
                      <View style={styles.pillBadge}>
                        <ThemedText style={styles.pillBadgeText} variant="caption">
                          {currentDrill.entranceSubjectTag}
                        </ThemedText>
                      </View>
                      <ThemedText style={styles.primaryText} variant="caption">
                        {currentDrill.exerciseTypeLabel}
                      </ThemedText>
                    </View>

                    <ThemedText variant="sectionHeader">
                      {currentDrill.dayTitle}
                    </ThemedText>

                    <ThemedText variant="questionPrompt">
                      {currentDrill.scenarioPrompt}
                    </ThemedText>

                    <View style={styles.optionsCol}>
                      {currentDrill.options.map((opt, idx) => {
                        const selected = selectedDrillOption === idx;
                        return (
                          <Pressable
                            key={idx}
                            onPress={() => setSelectedDrillOption(idx)}
                            style={[
                              styles.optionButton,
                              selected && styles.optionButtonSelected,
                            ]}
                          >
                            <ThemedText
                              variant="bodySemiBold"
                              style={selected ? styles.primaryText : styles.defaultText}
                            >
                              {opt}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>

                    {drillFeedback ? (
                      <View
                        style={[
                          styles.feedbackBanner,
                          drillFeedback.passed
                            ? styles.feedbackSuccess
                            : styles.feedbackError,
                        ]}
                      >
                        <ThemedText
                          variant="bodySemiBold"
                          style={
                            drillFeedback.passed
                              ? styles.successText
                              : styles.errorText
                          }
                        >
                          {drillFeedback.message}
                        </ThemedText>
                      </View>
                    ) : null}

                    <View style={styles.cardFooterRow}>
                      <Button
                        onPress={handleSubmitSkillDrill}
                        title={`Lock Day ${currentDrill.dayNumber} Skill In Reflex`}
                        variant="primary"
                      />
                      {drillFeedback?.passed &&
                      selectedDayIndex <
                        activeDrillMod.fiveDayReinforcementDrills.length - 1 ? (
                        <Button
                          onPress={() => {
                            setSelectedDayIndex((p) => p + 1);
                            setSelectedDrillOption(null);
                            setDrillFeedback(null);
                          }}
                          title={`Next: Day ${currentDrill.dayNumber + 1} Exercise →`}
                          variant="secondary"
                        />
                      ) : null}
                      {drillFeedback?.passed ? (
                        <Button
                          onPress={() => {
                            setActiveDrillMod(null);
                            router.push('/(student)/study');
                          }}
                          title="Return to 2-Hour Flow →"
                          variant="outline"
                        />
                      ) : null}
                    </View>
                  </Card>
                );
              })()}
            </ScrollView>
          ) : null}
        </SafeAreaView>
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
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  headerBlock: {
    gap: Spacing.xs,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    gap: Spacing.xs,
  },
  pillBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  screenTitle: {
    color: Colors.light.textPrimary,
  },
  subtitle: {
    color: Colors.light.textSecondary,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccent: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  defaultText: {
    color: Colors.light.textPrimary,
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  errorText: {
    color: Colors.light.error,
    fontWeight: '700',
  },
  winWinBanner: {
    padding: Spacing.md,
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.border,
  },
  rowStart: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  moduleCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  weekText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  familiarityBadge: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  meterSection: {
    gap: 4,
  },
  meterTrack: {
    height: 8,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: Colors.light.secondary,
  },
  daysPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  dayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
    gap: 4,
  },
  dayPillCompleted: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
  },
  cardFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  videoCard: {
    padding: Spacing.lg,
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    gap: Spacing.xs,
  },
  optionsCol: {
    gap: Spacing.sm,
  },
  optionButton: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  optionButtonSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  feedbackBanner: {
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  feedbackSuccess: {
    backgroundColor: Colors.light.successBg,
  },
  feedbackError: {
    backgroundColor: Colors.light.errorBg,
  },
});
