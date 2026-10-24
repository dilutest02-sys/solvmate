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
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function SignUpScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Public signup always creates a student account per Spec 04 rules
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role: 'student',
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        // Logged in immediately, navigation guard will route to /(student)/study
        return;
      }

      setSuccessMessage('Account created successfully! Redirecting to Sign In...');
      setTimeout(() => {
        router.replace('/(auth)/sign-in');
      }, 1000);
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
              Create Account
            </ThemedText>
            <ThemedText variant="body" color={Colors.light.textSecondary}>
              Join Solvmate to begin your durable learning journey.
            </ThemedText>
          </View>

          {/* Sign Up Card */}
          <Card style={styles.card}>
            {errorMessage ? (
              <View style={styles.errorBox}>
                <ThemedText variant="caption" color={Colors.light.error}>
                  {errorMessage}
                </ThemedText>
              </View>
            ) : null}

            {successMessage ? (
              <View style={styles.successBox}>
                <ThemedText variant="caption" color={Colors.light.success}>
                  {successMessage}
                </ThemedText>
                <Button
                  title="Go to Sign In Now →"
                  variant="primary"
                  size="sm"
                  onPress={() => router.replace('/(auth)/sign-in')}
                  style={{ marginTop: Spacing.xs }}
                />
              </View>
            ) : null}

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Full Name
              </ThemedText>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Adil"
                placeholderTextColor={Colors.light.textSubdued}
                autoCapitalize="words"
                style={styles.input}
              />
            </View>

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
                Password (min 6 chars)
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

            <View style={styles.inputGroup}>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Confirm Password
              </ThemedText>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
                placeholderTextColor={Colors.light.textSubdued}
                secureTextEntry
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <Button
              title="Create Student Account"
              variant="primary"
              onPress={handleSignUp}
              loading={loading}
              style={styles.submitBtn}
            />

            <Button
              title="Already have an account? Sign In"
              variant="ghost"
              onPress={() => router.push('/(auth)/sign-in')}
              style={styles.signinBtn}
            />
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
  errorBox: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
    borderWidth: 1,
    borderRadius: Radii.sm,
    padding: Spacing.sm,
  },
  successBox: {
    backgroundColor: Colors.light.successBg,
    borderColor: Colors.light.success,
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
  signinBtn: {
    marginTop: Spacing.xs,
  },
});
