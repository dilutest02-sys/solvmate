// File: app/(student)/onboarding.tsx
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  DebtRepaymentMode,
  PlanTier,
  StudentGradeLevel,
} from '@/types/database';

const GRADE_OPTIONS: ReadonlyArray<{
  value: StudentGradeLevel;
  label: string;
  subtitle: string;
}> = [
  {
    value: 'class_8',
    label: 'Class 8 (8th Std)',
    subtitle: 'Early Foundation • Build Super-Learner Habits & Explore Passions',
  },
  {
    value: 'class_9',
    label: 'Class 9 (9th Std)',
    subtitle: 'Core Foundation • Master 3D Mind Mapping & Entrance Logic',
  },
  {
    value: 'class_10',
    label: 'Class 10 (10th Std)',
    subtitle: 'Stream Decision Year • Prepare for Plus-One & Discover Best Stream',
  },
  {
    value: 'class_11',
    label: 'Plus-One (Class 11)',
    subtitle: 'Deep Entrance Syllabus & Cumulative Concept Integration',
  },
  {
    value: 'class_12',
    label: 'Plus-Two (Class 12)',
    subtitle: 'Advanced Application, Speed Mastery & Career Launch',
  },
];

const HOBBY_PRESETS: readonly string[] = [
  '⚽ Football',
  '🏏 Cricket',
  '🤖 Robotics & Drones',
  '🎮 Gaming & Strategy',
  '♟️ Chess & Puzzles',
  '🎵 Music & Instruments',
  '🎨 Drawing & 3D Design',
  '🏎️ Cars, Bikes & F1',
  '🚀 Space & Astronomy',
  '🧬 Nature & Human Body',
  '💻 Coding & Apps',
  '🎬 Movies & Storytelling',
];

const INTEREST_PRESETS: readonly string[] = [
  'How Machines & Forces Work',
  'How Doctors Heal the Body',
  'How AI & Computers Think',
  'Chemical Reactions & Materials',
  'Solving Math & Logic Riddles',
  'Designing Cool Products & Buildings',
  'Leading Teams & Starting Businesses',
];

const AMBITION_PRESETS: readonly string[] = [
  'Become a Top 1% Fast Learner',
  'Find My True Passion Before Plus-One',
  'Crack IIT / NIT Engineering',
  'Crack AIIMS / Medical Entrance',
  'Become an AI / Robotics Innovator',
  'Become a Scientist / Researcher',
];

const DEBT_MODE_OPTIONS: ReadonlyArray<{
  mode: DebtRepaymentMode;
  title: string;
  desc: string;
}> = [
  {
    mode: 'plus_10_daily',
    title: '+10 Minutes / Day Dilution (Recommended)',
    desc: 'If you miss 30 mins today, we add just +10 mins/day over the next 3 days until cleared.',
  },
  {
    mode: 'weekend_bucket',
    title: 'Weekend Catch-Up Bucket (Max 2 Hours)',
    desc: 'Keep weekdays at 2h 00m and move unfinished minutes to Saturday/Sunday.',
  },
  {
    mode: 'full_today',
    title: 'Clear Full Debt Tomorrow',
    desc: 'Add all missed minutes directly to tomorrow’s study target.',
  },
];

export default function StudentOnboardingScreen() {
  const router = useRouter();
  const { profile, updateStudentOnboardingProfile } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState<string>(profile?.full_name ?? '');
  const [gradeLevel, setGradeLevel] = useState<StudentGradeLevel>(
    profile?.grade_level ?? 'class_9'
  );
  const [hobbies, setHobbies] = useState<string[]>(
    profile?.hobbies && profile.hobbies.length > 0
      ? profile.hobbies
      : ['⚽ Football', '🤖 Robotics & Drones']
  );
  const [customHobby, setCustomHobby] = useState<string>('');
  const [interests, setInterests] = useState<string[]>(
    profile?.interests && profile.interests.length > 0
      ? profile.interests
      : ['How Machines & Forces Work', 'How AI & Computers Think']
  );
  const [ambitions, setAmbitions] = useState<string[]>(
    profile?.ambitions && profile.ambitions.length > 0
      ? profile.ambitions
      : ['Become a Top 1% Fast Learner', 'Find My True Passion Before Plus-One']
  );
  const [debtMode, setDebtMode] = useState<DebtRepaymentMode>(
    profile?.debt_repayment_mode ?? 'plus_10_daily'
  );
  const [planTier, setPlanTier] = useState<PlanTier>(
    profile?.plan_tier ?? 'premium'
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const toggleItem = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) => {
    if (list.includes(item)) {
      if (list.length > 1) {
        setList(list.filter((i) => i !== item));
      }
    } else {
      setList([...list, item]);
    }
  };

  const handleAddCustomHobby = () => {
    const trimmed = customHobby.trim();
    if (!trimmed) return;
    if (!hobbies.includes(trimmed)) {
      setHobbies([...hobbies, trimmed]);
    }
    setCustomHobby('');
  };

  const handleCompleteOnboarding = async () => {
    setIsSaving(true);
    await updateStudentOnboardingProfile({
      full_name: fullName.trim() || profile?.full_name || 'Student',
      grade_level: gradeLevel,
      plan_tier: planTier,
      hobbies,
      interests,
      ambitions,
      debt_repayment_mode: debtMode,
      onboarding_completed: true,
    });
    setIsSaving(false);
    router.replace('/(student)/study');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Progress Header */}
        <View style={styles.headerRow}>
          <View>
            <ThemedText variant="caption" style={styles.stepBadge}>
              PERSONALIZATION • STEP {step} OF 3
            </ThemedText>
            <ThemedText variant="screenTitle" style={styles.titleText}>
              {step === 1
                ? 'Welcome! Tell Us Your Class'
                : step === 2
                ? 'Your Hobbies & Curiosities'
                : 'Your Study Style & Plan'}
            </ThemedText>
          </View>
          <View style={styles.editableNotePill}>
            <Ionicons name="create-outline" size={14} color={Colors.light.secondary} />
            <ThemedText variant="caption" style={styles.editableNoteText}>
              Editable anytime in Settings
            </ThemedText>
          </View>
        </View>

        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.round((step / 3) * 100)}%` },
            ]}
          />
        </View>

        {step === 1 ? (
          <Card style={styles.card}>
            <ThemedText variant="body" style={styles.subtitleText}>
              Solvmate teaches you how to learn 2x faster, builds your Plus-One
              entrance foundation, and discovers your ideal career as you grow
              from Class 8 to 12.
            </ThemedText>

            <View style={styles.fieldBlock}>
              <ThemedText variant="bodySemiBold">Your Full Name</ThemedText>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="e.g., Aarav Menon"
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.textInput}
              />
            </View>

            <ThemedText variant="bodySemiBold" style={styles.sectionLabel}>
              Select Your Current Class / Standard
            </ThemedText>
            <View style={styles.optionsList}>
              {GRADE_OPTIONS.map((item) => {
                const selected = item.value === gradeLevel;
                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setGradeLevel(item.value)}
                    style={[
                      styles.gradeCard,
                      selected && styles.gradeCardActive,
                    ]}
                  >
                    <View style={styles.gradeCardMain}>
                      <ThemedText
                        variant="bodySemiBold"
                        style={selected ? styles.gradeTitleActive : styles.gradeTitle}
                      >
                        {item.label}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.gradeSub}>
                        {item.subtitle}
                      </ThemedText>
                    </View>
                    <Ionicons
                      name={selected ? 'checkmark-circle' : 'radio-button-off'}
                      size={22}
                      color={selected ? Colors.light.primary : Colors.light.borderStrong}
                    />
                  </Pressable>
                );
              })}
            </View>

            <Button
              title="Next: Hobbies & Interests →"
              variant="primary"
              onPress={() => setStep(2)}
            />
          </Card>
        ) : null}

        {step === 2 ? (
          <Card style={styles.card}>
            <ThemedText variant="body" style={styles.subtitleText}>
              We use your hobbies and interests to create fun examples and
              analogies—and as you grow from Class 8 to 10, you can update these
              anytime!
            </ThemedText>

            <ThemedText variant="bodySemiBold">
              1. Pick Your Favorite Hobbies (Select 2 or more)
            </ThemedText>
            <View style={styles.ChipsWrap}>
              {HOBBY_PRESETS.map((hobby) => {
                const active = hobbies.includes(hobby);
                return (
                  <Pressable
                    key={hobby}
                    onPress={() => toggleItem(hobbies, setHobbies, hobby)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <ThemedText
                      variant="caption"
                      style={active ? styles.chipTextActive : styles.chipText}
                    >
                      {hobby}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.customHobbyRow}>
              <TextInput
                value={customHobby}
                onChangeText={setCustomHobby}
                placeholder="Add another hobby (e.g., Badminton, Gardening)"
                placeholderTextColor={Colors.light.textSubdued}
                style={[styles.textInput, styles.flexInput]}
              />
              <Button title="+ Add" variant="outline" onPress={handleAddCustomHobby} />
            </View>

            <ThemedText variant="bodySemiBold" style={styles.sectionLabel}>
              2. What Topics Make You Most Curious?
            </ThemedText>
            <View style={styles.ChipsWrap}>
              {INTEREST_PRESETS.map((interest) => {
                const active = interests.includes(interest);
                return (
                  <Pressable
                    key={interest}
                    onPress={() => toggleItem(interests, setInterests, interest)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <ThemedText
                      variant="caption"
                      style={active ? styles.chipTextActive : styles.chipText}
                    >
                      {interest}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <ThemedText variant="bodySemiBold" style={styles.sectionLabel}>
              3. Your Current Goals & Ambitions
            </ThemedText>
            <View style={styles.ChipsWrap}>
              {AMBITION_PRESETS.map((amb) => {
                const active = ambitions.includes(amb);
                return (
                  <Pressable
                    key={amb}
                    onPress={() => toggleItem(ambitions, setAmbitions, amb)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <ThemedText
                      variant="caption"
                      style={active ? styles.chipTextActive : styles.chipText}
                    >
                      {amb}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.navButtonsRow}>
              <Button title="← Back" variant="outline" onPress={() => setStep(1)} />
              <Button title="Next: Study Rules & Plan →" variant="primary" onPress={() => setStep(3)} />
            </View>
          </Card>
        ) : null}

        {step === 3 ? (
          <Card style={styles.card}>
            <View style={styles.twoHourInfoBox}>
              <Ionicons name="timer-outline" size={22} color={Colors.light.primary} />
              <View style={styles.twoHourInfoTextWrap}>
                <ThemedText variant="bodySemiBold" style={styles.primaryText}>
                  Daily 2-Hour Super-Learner Flow (4 × 25m Blocks + 5m Breaks)
                </ThemedText>
                <ThemedText variant="caption" style={styles.subtitleText}>
                  Your timer starts automatically when you study. Every 25-minute
                  focus block unlocks a 5-minute Mind-Cooling Break!
                </ThemedText>
              </View>
            </View>

            <ThemedText variant="bodySemiBold">
              1. If You Miss Study Time One Day, How Should We Handle It?
            </ThemedText>
            <View style={styles.optionsList}>
              {DEBT_MODE_OPTIONS.map((opt) => {
                const selected = opt.mode === debtMode;
                return (
                  <Pressable
                    key={opt.mode}
                    onPress={() => setDebtMode(opt.mode)}
                    style={[
                      styles.gradeCard,
                      selected && styles.gradeCardActive,
                    ]}
                  >
                    <View style={styles.gradeCardMain}>
                      <ThemedText
                        variant="bodySemiBold"
                        style={selected ? styles.gradeTitleActive : styles.gradeTitle}
                      >
                        {opt.title}
                      </ThemedText>
                      <ThemedText variant="caption" style={styles.gradeSub}>
                        {opt.desc}
                      </ThemedText>
                    </View>
                    <Ionicons
                      name={selected ? 'checkmark-circle' : 'radio-button-off'}
                      size={22}
                      color={selected ? Colors.light.primary : Colors.light.borderStrong}
                    />
                  </Pressable>
                );
              })}
            </View>

            <ThemedText variant="bodySemiBold" style={styles.sectionLabel}>
              2. Choose Your Learning Plan Tier
            </ThemedText>
            <View style={styles.optionsList}>
              <Pressable
                onPress={() => setPlanTier('premium')}
                style={[
                  styles.gradeCard,
                  planTier === 'premium' && styles.gradeCardActive,
                ]}
              >
                <View style={styles.gradeCardMain}>
                  <ThemedText
                    variant="bodySemiBold"
                    style={planTier === 'premium' ? styles.gradeTitleActive : styles.gradeTitle}
                  >
                    🌟 Premium Plan (AI Voice Interviewer + 5-Year Career Coach)
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.gradeSub}>
                    Includes End-of-Day AI Voice Interviewer that grills you
                    until you master higher-order links (graduating topics to
                    Studied) + deep conversational passion & career discovery.
                  </ThemedText>
                </View>
                <Ionicons
                  name={planTier === 'premium' ? 'checkmark-circle' : 'radio-button-off'}
                  size={22}
                  color={planTier === 'premium' ? Colors.light.primary : Colors.light.borderStrong}
                />
              </Pressable>

              <Pressable
                onPress={() => setPlanTier('normal')}
                style={[
                  styles.gradeCard,
                  planTier === 'normal' && styles.gradeCardActive,
                ]}
              >
                <View style={styles.gradeCardMain}>
                  <ThemedText
                    variant="bodySemiBold"
                    style={planTier === 'normal' ? styles.gradeTitleActive : styles.gradeTitle}
                  >
                    ⚡ Normal Plan (Zero-AI Core Learning Engine)
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.gradeSub}>
                    Includes the full 2-Hour Guided Flow, Brain Lab classes,
                    5-Stage Curriculum, Model Questions + 30x Clones, and
                    Implicit FSRS Memory Recall.
                  </ThemedText>
                </View>
                <Ionicons
                  name={planTier === 'normal' ? 'checkmark-circle' : 'radio-button-off'}
                  size={22}
                  color={planTier === 'normal' ? Colors.light.primary : Colors.light.borderStrong}
                />
              </Pressable>
            </View>

            <View style={styles.navButtonsRow}>
              <Button title="← Back" variant="outline" onPress={() => setStep(2)} />
              <Button
                title={isSaving ? 'Saving Profile...' : '🚀 Launch My 2-Hour Mission Flow'}
                variant="primary"
                onPress={handleCompleteOnboarding}
              />
            </View>
          </Card>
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
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  stepBadge: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  titleText: {
    color: Colors.light.textPrimary,
    marginTop: Spacing.xs,
  },
  editableNotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    gap: Spacing.xs,
  },
  editableNoteText: {
    color: Colors.light.secondary,
    fontWeight: '600',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.light.primary,
  },
  card: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  subtitleText: {
    color: Colors.light.textSecondary,
  },
  primaryText: {
    color: Colors.light.primary,
  },
  fieldBlock: {
    gap: Spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.background,
    ...Typography.body,
  },
  flexInput: {
    flex: 1,
  },
  sectionLabel: {
    marginTop: Spacing.xs,
    color: Colors.light.textPrimary,
  },
  optionsList: {
    gap: Spacing.sm,
  },
  gradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    gap: Spacing.md,
  },
  gradeCardActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
    ...Shadows.sm,
  },
  gradeCardMain: {
    flex: 1,
    gap: Spacing.xs,
  },
  gradeTitle: {
    color: Colors.light.textPrimary,
  },
  gradeTitleActive: {
    color: Colors.light.primary,
  },
  gradeSub: {
    color: Colors.light.textSecondary,
  },
  ChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  chipActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  chipText: {
    color: Colors.light.textSecondary,
  },
  chipTextActive: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  customHobbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  navButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  twoHourInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: Radii.md,
    gap: Spacing.sm,
  },
  twoHourInfoTextWrap: {
    flex: 1,
    gap: Spacing.xs,
  },
});
