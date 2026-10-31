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

const BRAIN_LAB_PROGRESS_KEY = '@solvmate:brain_lab_completed_ids';

interface BrainLabModule {
  id: string;
  weekLabel: string;
  badgeTitle: string;
  title: string;
  summary: string;
  youtubeUrl: string;
  keySteps: string[];
  howToApplyInCurriculum: string;
  quickCheckQuestion: string;
  quickCheckOptions: string[];
  correctOptionIndex: number;
}

const STARTER_BRAIN_LAB_MODULES: readonly BrainLabModule[] = [
  {
    id: 'meta-mod-1',
    weekLabel: 'WEEK 1 • CLASS 1',
    badgeTitle: '🧠 Tool #1: 2D-to-3D Mind Architect',
    title: 'How to Turn 2D Textbook Paragraphs into a 3D Brain Network',
    summary:
      'Textbooks flatten a scientist’s 3D web of ideas into 2D lines of text. Learn how to rebuild the 3D network in your own head so you never have to mug-up again.',
    youtubeUrl: 'https://www.youtube.com/watch?v=5MgBikgcWnY',
    keySteps: [
      'Step 1: Circle only the core actors/variables (e.g., Force, Mass, Acceleration) instead of highlighting whole sentences.',
      'Step 2: Draw arrows showing "What causes what?" (Cause → Mechanism → Effect).',
      'Step 3: Connect every new node to 1 thing you already know from everyday life or an earlier chapter.',
    ],
    howToApplyInCurriculum:
      'Apply this in Stage 4 (Analogies & Student Mind-Map Canvas) on your Physics and Biology chapters today!',
    quickCheckQuestion:
      'Why do top learners build a 3D node-and-arrow mind map instead of re-reading 2D textbook paragraphs 5 times?',
    quickCheckOptions: [
      'Because your brain stores memories by cause-and-effect connections between nodes, not by page order',
      'Because drawing takes more time than reading',
      'So you can memorize exact textbook sentences word-for-word',
    ],
    correctOptionIndex: 0,
  },
  {
    id: 'meta-mod-2',
    weekLabel: 'WEEK 1 • CLASS 2',
    badgeTitle: '⚡ Tool #2: 25/5 Feynman Focus Engine',
    title: 'The 25-Minute Focus Block & Why Your Brain Needs a 5-Min Cool-Down',
    summary:
      'Discover why studying in 25-minute distraction-free sprints followed by a 5-minute non-Instagram cool-down locks concepts into long-term memory.',
    youtubeUrl: 'https://www.youtube.com/watch?v=IlU-zDU6aQ0',
    keySteps: [
      'Step 1: Commit to at least 25 minutes of uninterrupted focus (quitting at 15m wipes out neural consolidation).',
      'Step 2: During your 5-minute break, NEVER open reels or social media—let your hippocampus replay what you just studied.',
      'Step 3: Explain the core idea out loud in simple Class-8 language as if teaching a younger friend.',
    ],
    howToApplyInCurriculum:
      'Apply this today during your 4 × 25-minute blocks and inside your End-of-Day Retrieval Lecture!',
    quickCheckQuestion:
      'What happens if you scroll Instagram Reels during your 5-minute break right after a 25-minute Physics block?',
    quickCheckOptions: [
      'New visual noise overwrites the fragile neural pathways before your brain can consolidate the Physics lesson',
      'It helps you remember formulas faster',
      'Nothing changes as long as you return in 5 minutes',
    ],
    correctOptionIndex: 0,
  },
  {
    id: 'meta-mod-3',
    weekLabel: 'WEEK 2 • CLASS 3',
    badgeTitle: '🔬 Tool #3: Model-to-Clone Problem Cracker',
    title: 'How to Master 1 Model Question to Solve 30 Unfamiliar Variations',
    summary:
      'Stop memorizing solutions! Learn how to dissect the step-by-step skeleton of a Model Question so you can solve any numerical twist.',
    youtubeUrl: 'https://www.youtube.com/watch?v=ukLnPbIffxE',
    keySteps: [
      'Step 1: On the Model Question, ask "Why did Step 1 lead to Step 2?" before looking at numbers.',
      'Step 2: Immediately test yourself on 2 Clone Questions where the numbers or direction change.',
      'Step 3: When you miss an MCQ option, inspect the "Concept Crack" note to fix the root rule.',
    ],
    howToApplyInCurriculum:
      'Apply this in Stage 2 & Stage 3 right after watching the Model Question Step-by-Step Reveal!',
    quickCheckQuestion:
      'When studying a worked Model Question, what should you focus on most?',
    quickCheckOptions: [
      'The decision rule of why each step was chosen, so you can apply it when numbers change in Clone Questions',
      'Memorizing the final numerical answer of the example',
      'Skipping straight to the test without reading the steps',
    ],
    correctOptionIndex: 0,
  },
  {
    id: 'meta-mod-4',
    weekLabel: 'WEEK 2 • CLASS 4',
    badgeTitle: '🛡️ Tool #4: 60-Second Visual Memory Vault',
    title: 'Encoding Constants, Formulas & Exceptions in 60 Seconds',
    summary:
      'How to use your 60-second Stage 5 timer to build vivid mental hooks for values, units, and scientific constants.',
    youtubeUrl: 'https://www.youtube.com/watch?v=9ebJlcZMx3c',
    keySteps: [
      'Step 1: Spend the first 20 seconds reading the unit and physical meaning—never just the bare number.',
      'Step 2: Link the number to a visual picture or extreme comparison during the remaining 40 seconds.',
      'Step 3: Let Implicit FSRS schedule your 1d → 3d → 7d reviews automatically based on your speed.',
    ],
    howToApplyInCurriculum:
      'Apply this inside Stage 5 (Evidence & Reference 60s Drill) on every chapter!',
    quickCheckQuestion:
      'Why does Stage 5 give you a full 60 seconds on a reference card before testing you?',
    quickCheckOptions: [
      'So you can deeply encode the unit, meaning, and visual hook instead of relying on 2-second visual echo',
      'So you can leave the phone idle',
      'Because the app is loading',
    ],
    correctOptionIndex: 0,
  },
];

export default function BrainLabScreen() {
  const router = useRouter();
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [activeModule, setActiveModule] = useState<BrainLabModule | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkFeedback, setCheckFeedback] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(BRAIN_LAB_PROGRESS_KEY)
      .then((raw) => {
        if (raw) {
          setCompletedIds(JSON.parse(raw) as string[]);
        }
      })
      .catch(() => {});
  }, []);

  const handleOpenModule = (mod: BrainLabModule) => {
    setActiveModule(mod);
    setSelectedOption(null);
    setCheckFeedback(null);
  };

  const handleVerifyTechnique = async () => {
    if (!activeModule || selectedOption === null) return;
    if (selectedOption === activeModule.correctOptionIndex) {
      const next = Array.from(new Set([...completedIds, activeModule.id]));
      setCompletedIds(next);
      await AsyncStorage.setItem(BRAIN_LAB_PROGRESS_KEY, JSON.stringify(next));
      setCheckFeedback({
        passed: true,
        message: `🎉 Unlocked "${activeModule.badgeTitle}"! Now apply this technique inside your Subject Curriculum!`,
      });
    } else {
      setCheckFeedback({
        passed: false,
        message:
          'Not quite! Re-read the 3 Key Steps above and pick the option that focuses on deep cause-and-effect learning.',
      });
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.headerBlock}>
          <View style={styles.pillBadge}>
            <Ionicons name="flash" size={14} color={Colors.light.secondary} />
            <ThemedText variant="caption" style={styles.pillBadgeText}>
              PILLAR 1 • 1–2 CLASSES PER WEEK • ZERO FSRS MIXING
            </ThemedText>
          </View>
          <ThemedText variant="screenTitle" style={styles.screenTitle}>
            🧠 Brain Lab: How to Learn Fast
          </ThemedText>
          <ThemedText variant="body" style={styles.subtitle}>
            Learn the super-learner techniques here (1–2 times a week), then
            practice them on your Physics, Chemistry, Biology & Maths curriculum!
          </ThemedText>
        </View>

        {/* Separation Guarantee Banner */}
        <Card style={styles.separationBanner}>
          <View style={styles.separationRow}>
            <Ionicons name="shield-checkmark" size={22} color={Colors.light.primary} />
            <View style={styles.separationTextWrap}>
              <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                Unlocked Brain Tools: {completedIds.length} /{' '}
                {STARTER_BRAIN_LAB_MODULES.length}
              </ThemedText>
              <ThemedText variant="caption" style={styles.subtitle}>
                These classes teach you HOW to study. They are never mixed into
                your daily Physics/Chemistry/Biology/Maths FSRS flashcard deck.
              </ThemedText>
            </View>
          </View>
        </Card>

        {/* Modules List */}
        {STARTER_BRAIN_LAB_MODULES.map((mod) => {
          const isCompleted = completedIds.includes(mod.id);
          return (
            <Card key={mod.id} style={styles.moduleCard}>
              <View style={styles.moduleTopRow}>
                <ThemedText variant="caption" style={styles.weekText}>
                  {mod.weekLabel}
                </ThemedText>
                <View
                  style={[
                    styles.statusBadge,
                    isCompleted ? styles.statusBadgeDone : styles.statusBadgeTodo,
                  ]}
                >
                  <Ionicons
                    name={isCompleted ? 'checkmark-circle' : 'play-circle-outline'}
                    size={15}
                    color={isCompleted ? Colors.light.success : Colors.light.primary}
                  />
                  <ThemedText
                    variant="caption"
                    style={isCompleted ? styles.statusTextDone : styles.statusTextTodo}
                  >
                    {isCompleted ? 'Tool Unlocked' : '10-Min Masterclass'}
                  </ThemedText>
                </View>
              </View>

              <ThemedText variant="sectionHeader" style={styles.moduleTitle}>
                {mod.title}
              </ThemedText>
              <ThemedText variant="body" style={styles.subtitle}>
                {mod.summary}
              </ThemedText>

              <View style={styles.applyBox}>
                <ThemedText variant="caption" style={styles.applyBoxText}>
                  🎯 Where you practice this: {mod.howToApplyInCurriculum}
                </ThemedText>
              </View>

              <View style={styles.cardFooterRow}>
                <Button
                  title={isCompleted ? 'Review Tool' : '▶ Watch Masterclass & Unlock'}
                  variant={isCompleted ? 'outline' : 'primary'}
                  onPress={() => handleOpenModule(mod)}
                />
                {isCompleted ? (
                  <Button
                    title="Practice in Curriculum →"
                    variant="secondary"
                    onPress={() => router.push('/(student)/curriculum')}
                  />
                ) : null}
              </View>
            </Card>
          );
        })}
      </ScrollView>

      {/* Interactive Brain Lab Masterclass Modal */}
      <Modal
        animationType="slide"
        visible={Boolean(activeModule)}
        onRequestClose={() => setActiveModule(null)}
      >
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.modalSafe}>
          {activeModule ? (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.modalHeaderRow}>
                <ThemedText variant="caption" style={styles.weekText}>
                  {activeModule.badgeTitle}
                </ThemedText>
                <Pressable onPress={() => setActiveModule(null)}>
                  <Ionicons
                    name="close-circle"
                    size={28}
                    color={Colors.light.textSecondary}
                  />
                </Pressable>
              </View>

              <ThemedText variant="screenTitle" style={styles.screenTitle}>
                {activeModule.title}
              </ThemedText>

              {/* Video Lesson Card */}
              <Card style={styles.videoCard}>
                <Ionicons name="videocam" size={32} color={Colors.light.primary} />
                <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                  🎥 Masterclass Video Lesson (6–8 Mins)
                </ThemedText>
                <ThemedText variant="caption" style={styles.subtitle}>
                  Source: {activeModule.youtubeUrl}
                </ThemedText>
              </Card>

              {/* 3 Actionable Steps */}
              <Card style={styles.stepsCard}>
                <ThemedText variant="sectionHeader">
                  The 3-Step Execution Formula
                </ThemedText>
                {activeModule.keySteps.map((s, idx) => (
                  <View key={idx} style={styles.stepItemRow}>
                    <Ionicons
                      name="checkmark-done-circle"
                      size={18}
                      color={Colors.light.secondary}
                    />
                    <ThemedText variant="body" style={styles.stepItemText}>
                      {s}
                    </ThemedText>
                  </View>
                ))}
              </Card>

              {/* 1-Time Quick Technique Check */}
              <Card style={styles.stepsCard}>
                <ThemedText variant="sectionHeader">
                  ⚡ Quick Technique Check (Unlock Your Tool Badge)
                </ThemedText>
                <ThemedText variant="bodySemiBold">
                  {activeModule.quickCheckQuestion}
                </ThemedText>

                <View style={styles.optionsCol}>
                  {activeModule.quickCheckOptions.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    return (
                      <Pressable
                        key={idx}
                        onPress={() => setSelectedOption(idx)}
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected,
                        ]}
                      >
                        <ThemedText
                          variant="body"
                          style={isSelected ? styles.primaryText : styles.optionTextDefault}
                        >
                          {opt}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>

                {checkFeedback ? (
                  <View
                    style={[
                      styles.feedbackBanner,
                      checkFeedback.passed ? styles.feedbackSuccess : styles.feedbackError,
                    ]}
                  >
                    <ThemedText
                      variant="bodySemiBold"
                      style={checkFeedback.passed ? styles.statusTextDone : styles.errorText}
                    >
                      {checkFeedback.message}
                    </ThemedText>
                  </View>
                ) : null}

                <View style={styles.cardFooterRow}>
                  <Button
                    title="Verify & Unlock Badge"
                    variant="primary"
                    onPress={handleVerifyTechnique}
                  />
                  {checkFeedback?.passed ? (
                    <Button
                      title="Done — Apply in Curriculum →"
                      variant="secondary"
                      onPress={() => {
                        setActiveModule(null);
                        router.push('/(student)/curriculum');
                      }}
                    />
                  ) : null}
                </View>
              </Card>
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
  modalSafe: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 720,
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
  },
  separationBanner: {
    padding: Spacing.md,
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.border,
  },
  separationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  separationTextWrap: {
    flex: 1,
    gap: 2,
  },
  moduleCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  moduleTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    gap: Spacing.xs,
  },
  statusBadgeDone: {
    backgroundColor: Colors.light.successBg,
  },
  statusBadgeTodo: {
    backgroundColor: Colors.light.primaryLight,
  },
  statusTextDone: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  statusTextTodo: {
    color: Colors.light.primary,
    fontWeight: '600',
  },
  moduleTitle: {
    color: Colors.light.textPrimary,
  },
  applyBox: {
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  applyBoxText: {
    color: Colors.light.textPrimary,
    fontWeight: '600',
  },
  cardFooterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  videoCard: {
    padding: Spacing.lg,
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    gap: Spacing.xs,
  },
  stepsCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  stepItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  stepItemText: {
    flex: 1,
    color: Colors.light.textPrimary,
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
    ...Shadows.sm,
  },
  optionButtonSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  optionTextDefault: {
    color: Colors.light.textPrimary,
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
  errorText: {
    color: Colors.light.error,
  },
});
