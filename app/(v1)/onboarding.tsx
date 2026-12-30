// File: app/(v1)/onboarding.tsx
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-context';
import {
  MAX_HOBBY_LENGTH,
  MAX_STUDY_STRUGGLE_LENGTH,
  ONBOARDING_HOBBY_COUNT,
  type SchoolLevel,
  type SessionStudent,
} from '@/lib/identity/contracts';

const SCHOOL_LEVEL_OPTIONS: ReadonlyArray<{
  value: SchoolLevel;
  label: string;
  subtitle: string;
}> = [
  { value: 'grade_10', label: 'Grade 10', subtitle: 'Foundation year before stream selection' },
  { value: 'plus_1', label: 'Plus 1', subtitle: 'First year of the entrance syllabus' },
  { value: 'plus_2', label: 'Plus 2', subtitle: 'Final entrance preparation year' },
];

const HOBBY_PRESETS: readonly string[] = [
  'Football',
  'Cricket',
  'Robotics',
  'Chess',
  'Music',
  'Drawing',
  'Space',
  'Coding',
  'Reading',
  'Gaming',
  'Fitness',
  'Storytelling',
];

function schoolLevelLabel(level: SchoolLevel | null): string {
  if (level === 'grade_10') return 'Grade 10';
  if (level === 'plus_1') return 'Plus 1';
  if (level === 'plus_2') return 'Plus 2';
  return 'Not set';
}

function OnboardingForm({ student }: { student: SessionStudent }) {
  const router = useRouter();
  const { completeOnboarding, signOut } = useAuth();

  const [schoolLevel, setSchoolLevel] = useState<SchoolLevel>(
    student.schoolLevel ?? 'grade_10'
  );
  const [hobbies, setHobbies] = useState<string[]>(student.hobbies.slice(0, ONBOARDING_HOBBY_COUNT));
  const [customHobby, setCustomHobby] = useState('');
  const [struggle, setStruggle] = useState(student.biggestStudyStruggle ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hobbyHint, setHobbyHint] = useState<string | null>(null);

  const toggleHobby = (hobby: string) => {
    setHobbyHint(null);
    if (hobbies.includes(hobby)) {
      setHobbies(hobbies.filter((item) => item !== hobby));
      return;
    }
    if (hobbies.length >= ONBOARDING_HOBBY_COUNT) {
      setHobbyHint('Exactly three. Remove one hobby before adding another.');
      return;
    }
    setHobbies([...hobbies, hobby]);
  };

  const addCustomHobby = () => {
    setHobbyHint(null);
    const value = customHobby.trim().replace(/\s+/g, ' ');
    if (!value) return;
    if (value.length > MAX_HOBBY_LENGTH) {
      setHobbyHint(`Keep each hobby under ${MAX_HOBBY_LENGTH} characters.`);
      return;
    }
    if (hobbies.includes(value)) {
      setHobbyHint('That hobby is already selected.');
      return;
    }
    if (hobbies.length >= ONBOARDING_HOBBY_COUNT) {
      setHobbyHint('Exactly three. Remove one hobby before adding another.');
      return;
    }
    setHobbies([...hobbies, value]);
    setCustomHobby('');
  };

  const canSubmit =
    hobbies.length === ONBOARDING_HOBBY_COUNT &&
    struggle.trim().length > 0 &&
    !isSaving &&
    !isSigningOut;

  const handleSubmit = async () => {
    setErrorMessage(null);
    setIsSaving(true);
    const result = await completeOnboarding({
      schoolLevel,
      hobbies,
      biggestStudyStruggle: struggle,
    });
    setIsSaving(false);
    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    // The root route gate follows the accepted current identity. A late submit
    // must never navigate a new account or bypass an incomplete sign-out.
  };

  const handleSignOut = async () => {
    if (isSigningOut || isSaving) return;
    setErrorMessage(null);
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      setErrorMessage('Could not sign out right now. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  if (student.onboardingCompleted) {
    return (
      <View style={styles.completedWrap}>
        <Card style={styles.card}>
          <Ionicons name="checkmark-circle" size={28} color={Colors.light.success} />
          <ThemedText variant="sectionHeader" style={styles.title}>
            Your setup is already complete
          </ThemedText>
          <ThemedText variant="body" style={styles.subtitle}>
            School level: {schoolLevelLabel(student.schoolLevel)}. The Owner still needs to
            activate your account before study access unlocks.
          </ThemedText>
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
              <ThemedText variant="caption" style={styles.errorText}>
                {errorMessage}
              </ThemedText>
            </View>
          ) : null}
          <Button
            title="Go to Activation Status →"
            variant="primary"
            disabled={isSigningOut}
            onPress={() => router.replace('/(v1)/pending-activation')}
          />
          <Button
            title={isSigningOut ? 'Signing out…' : 'Sign out'}
            variant="ghost"
            loading={isSigningOut}
            disabled={isSigningOut}
            onPress={() => void handleSignOut()}
          />
        </Card>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.stepPill}>
            <Ionicons name="timer-outline" size={14} color={Colors.light.secondary} />
            <ThemedText variant="caption" style={styles.stepPillText}>
              15-SECOND SETUP
            </ThemedText>
          </View>
          <Button
            title={isSigningOut ? 'Signing out…' : 'Sign out'}
            variant="ghost"
            loading={isSigningOut}
            disabled={isSaving || isSigningOut}
            onPress={() => void handleSignOut()}
          />
        </View>
        <ThemedText variant="screenTitle" style={styles.title}>
          Tell the Owner the essentials
        </ThemedText>
        <ThemedText variant="body" style={styles.subtitle}>
          Three answers. No long wizard. The Owner uses this to personalise examples and
          verify that you are ready to start.
        </ThemedText>
      </View>

      <Card style={styles.card}>
        <ThemedText variant="bodySemiBold">1. Which school level are you in?</ThemedText>
        <View style={styles.optionsList}>
          {SCHOOL_LEVEL_OPTIONS.map((option) => {
            const selected = schoolLevel === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setSchoolLevel(option.value)}
                style={[styles.optionCard, selected && styles.optionCardSelected]}
              >
                <View style={styles.optionTextWrap}>
                  <ThemedText
                    variant="bodySemiBold"
                    style={selected ? styles.optionTitleSelected : styles.optionTitle}
                  >
                    {option.label}
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.optionSubtitle}>
                    {option.subtitle}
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

        <View style={styles.sectionDivider} />

        <View style={styles.sectionTitleRow}>
          <ThemedText variant="bodySemiBold">2. Pick exactly three hobbies</ThemedText>
          <ThemedText variant="caption" style={styles.counterText}>
            {hobbies.length}/{ONBOARDING_HOBBY_COUNT}
          </ThemedText>
        </View>
        <View style={styles.chipsWrap}>
          {HOBBY_PRESETS.map((hobby) => {
            const selected = hobbies.includes(hobby);
            return (
              <Pressable
                key={hobby}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() => toggleHobby(hobby)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                {selected ? (
                  <Ionicons name="checkmark" size={14} color={Colors.light.primary} />
                ) : null}
                <ThemedText
                  variant="caption"
                  style={selected ? styles.chipTextSelected : styles.chipText}
                >
                  {hobby}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.customRow}>
          <TextInput
            value={customHobby}
            onChangeText={setCustomHobby}
            placeholder="Or type another hobby"
            placeholderTextColor={Colors.light.textSubdued}
            maxLength={MAX_HOBBY_LENGTH}
            style={[styles.textInput, styles.flexInput]}
            onSubmitEditing={addCustomHobby}
            returnKeyType="done"
          />
          <Button title="Add" variant="outline" size="sm" onPress={addCustomHobby} />
        </View>
        {hobbyHint ? (
          <ThemedText variant="caption" style={styles.hintText}>
            {hobbyHint}
          </ThemedText>
        ) : null}

        <View style={styles.sectionDivider} />

        <ThemedText variant="bodySemiBold">3. Biggest study struggle right now</ThemedText>
        <TextInput
          value={struggle}
          onChangeText={setStruggle}
          placeholder="e.g., I understand lessons but freeze in timed tests."
          placeholderTextColor={Colors.light.textSubdued}
          multiline
          maxLength={MAX_STUDY_STRUGGLE_LENGTH}
          textAlignVertical="top"
          style={[styles.textInput, styles.struggleInput]}
        />
        <ThemedText variant="caption" style={styles.hintText}>
          {struggle.length}/{MAX_STUDY_STRUGGLE_LENGTH} characters
        </ThemedText>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
            <ThemedText variant="caption" style={styles.errorText}>
              {errorMessage}
            </ThemedText>
          </View>
        ) : null}

        <Button
          title={isSaving ? 'Saving setup…' : 'Save my 15-second setup →'}
          variant="primary"
          size="lg"
          loading={isSaving}
          disabled={!canSubmit}
          onPress={handleSubmit}
        />
      </Card>
    </ScrollView>
  );
}

export default function V1OnboardingScreen() {
  const { principal } = useAuth();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {principal?.kind === 'student' ? (
        <OnboardingForm student={principal.student} />
      ) : (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={Colors.light.primary} size="large" />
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
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  header: {
    gap: Spacing.xs,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  stepPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  stepPillText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  title: {
    color: Colors.light.textPrimary,
  },
  subtitle: {
    color: Colors.light.textSecondary,
  },
  card: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  optionsList: {
    gap: Spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  optionCardSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
    ...Shadows.sm,
  },
  optionTextWrap: {
    flex: 1,
    gap: Spacing.xs,
  },
  optionTitle: {
    color: Colors.light.textPrimary,
  },
  optionTitleSelected: {
    color: Colors.light.primary,
  },
  optionSubtitle: {
    color: Colors.light.textSecondary,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: Spacing.xs,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counterText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.background,
  },
  chipSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  chipText: {
    color: Colors.light.textSecondary,
  },
  chipTextSelected: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  flexInput: {
    flex: 1,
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
  struggleInput: {
    minHeight: 96,
  },
  hintText: {
    color: Colors.light.textSubdued,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.errorBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  errorText: {
    color: Colors.light.error,
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
});
