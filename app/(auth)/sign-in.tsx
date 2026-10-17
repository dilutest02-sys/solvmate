import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function SignInScreen() {
  const router = useRouter();
  const { signInWithDemoRole } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (
          error.message.toLowerCase().includes('email not confirmed') ||
          error.message.toLowerCase().includes('email not verified')
        ) {
          setErrorMessage(
            'Email not verified. Please check your inbox, confirm your user in the Supabase Dashboard, or disable "Confirm email" under Supabase Auth -> Providers -> Email.'
          );
        } else if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMessage(
            'Invalid login credentials. If you just registered, your email may still be unconfirmed in Supabase, or check your password.'
          );
        } else {
          setErrorMessage(error.message);
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <ThemedText variant="screenTitle" style={styles.brandTitle}>
              Solvmate
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              Learning that lasts. Understanding that transfers.
            </ThemedText>
          </View>

          {/* Sign In Card */}
          <Card style={styles.card}>
            <ThemedText variant="sectionHeader" style={styles.cardTitle}>
              Sign In
            </ThemedText>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <ThemedText variant="caption" color={Colors.light.error}>
                  {errorMessage}
                </ThemedText>
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Email Address
              </ThemedText>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="student@example.com"
                placeholderTextColor={Colors.light.textSubdued}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Password
              </ThemedText>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={Colors.light.textSubdued}
                secureTextEntry
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <Button
              title="Sign In"
              variant="primary"
              onPress={handleSignIn}
              loading={loading}
              style={styles.submitBtn}
            />

            <Button
              title="Create a Student Account"
              variant="outline"
              onPress={() => router.push('/(auth)/sign-up')}
              style={styles.signupBtn}
            />
          </Card>

          {/* Quick Demo Mode Card for Instant Local Testing */}
          <Card style={styles.demoCard}>
            <ThemedText variant="sectionHeader" style={styles.demoTitle}>
              Quick Demo Testing Mode
            </ThemedText>
            <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.demoSubtitle}>
              Bypass login to test navigation tabs and UI instantly:
            </ThemedText>
            <View style={styles.demoBtnRow}>
              <Button
                title="Enter as Student"
                variant="secondary"
                size="sm"
                iconName="school-outline"
                onPress={() => signInWithDemoRole('student')}
                style={styles.demoBtn}
              />
              <Button
                title="Enter as Teacher"
                variant="outline"
                size="sm"
                iconName="briefcase-outline"
                onPress={() => signInWithDemoRole('teacher')}
                style={styles.demoBtn}
              />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  brandTitle: {
    color: Colors.light.primary,
    marginBottom: Spacing.xs,
  },
  card: {
    gap: Spacing.md,
  },
  cardTitle: {
    color: Colors.light.textPrimary,
  },
  errorBox: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 1,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
  },
  inputGroup: {
    gap: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    ...Typography.body,
    color: Colors.light.textPrimary,
  },
  submitBtn: {
    marginTop: Spacing.xs,
  },
  signupBtn: {
    marginTop: Spacing.xs,
  },
  demoCard: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.xs,
  },
  demoTitle: {
    color: Colors.light.textSecondary,
    fontSize: 16,
  },
  demoSubtitle: {
    marginBottom: Spacing.sm,
  },
  demoBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  demoBtn: {
    flex: 1,
  },
});
