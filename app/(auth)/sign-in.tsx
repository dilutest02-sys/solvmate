// File: app/(auth)/sign-in.tsx
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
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
import { UserRole } from '@/types/database';

interface PortalTabConfig {
  role: UserRole;
  shortLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  headline: string;
  subheadline: string;
  deviceBadge: string;
}

const PORTAL_TABS: readonly PortalTabConfig[] = [
  {
    role: 'student',
    shortLabel: 'Student',
    icon: 'school-outline',
    headline: 'Class 8, 9 & 10 Super-Learner Portal',
    subheadline:
      'Master how to learn 2x faster, build your 3D Brain Map, and discover your ideal stream & career.',
    deviceBadge: '📱 Optimized for Student Mobile App',
  },
  {
    role: 'parent',
    shortLabel: 'Parent',
    icon: 'people-outline',
    headline: 'Parent Live Progress & Career Portal',
    subheadline:
      'Track daily Effective vs. Idle study time, S–F focus grades, Post-10th stream fit, and instant alerts.',
    deviceBadge: '📲 Optimized for Parent Mobile View',
  },
  {
    role: 'teacher',
    shortLabel: 'Teacher Studio',
    icon: 'laptop-outline',
    headline: 'Founder & Teacher Laptop Web Studio',
    subheadline:
      'Design 5-Stage curricula, import Opus 5.5 HTML & 30x clone pools, and monitor student escalations.',
    deviceBadge: '💻 Optimized for Laptop Web Browser',
  },
];

export default function SignInScreen() {
  const router = useRouter();
  const { signIn, signInWithGoogle, sendPasswordReset, enableDemoRole } =
    useAuth();

  const [selectedPortal, setSelectedPortal] = useState<UserRole>('student');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Forgot Password Modal State
  const [forgotModalVisible, setForgotModalVisible] = useState<boolean>(false);
  const [resetEmail, setResetEmail] = useState<string>('');
  const [resetFeedback, setResetFeedback] = useState<string | null>(null);
  const [isSendingReset, setIsSendingReset] = useState<boolean>(false);

  const activeConfig =
    PORTAL_TABS.find((t) => t.role === selectedPortal) ?? PORTAL_TABS[0];

  const handleEmailSignIn = async () => {
    setErrorMessage(null);
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }
    setIsSubmitting(true);
    const { error } = await signIn(email, password, selectedPortal);
    setIsSubmitting(false);
    if (error) {
      setErrorMessage(error);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    const { error } = await signInWithGoogle(selectedPortal);
    setIsSubmitting(false);
    if (error) {
      setErrorMessage(error);
    }
  };

  const handleSendPasswordReset = async () => {
    setResetFeedback(null);
    setIsSendingReset(true);
    const { error } = await sendPasswordReset(resetEmail || email);
    setIsSendingReset(false);
    if (error) {
      setResetFeedback(error);
    } else {
      setResetFeedback(
        '✓ Password reset link sent! Check your email inbox to set a new password.'
      );
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Brand Header */}
          <View style={styles.brandHeader}>
            <View style={styles.logoBadge}>
              <Ionicons name="sparkles" size={24} color={Colors.light.primary} />
            </View>
            <ThemedText variant="screenTitle" style={styles.brandTitle}>
              Solvmate
            </ThemedText>
            <ThemedText variant="caption" style={styles.brandTagline}>
              Learn How to Learn • Entrance Foundation • 5-Year Career Discovery
            </ThemedText>
          </View>

          {/* 3-Portal Selector Tabs */}
          <View style={styles.portalTabsRow}>
            {PORTAL_TABS.map((tab) => {
              const isSelected = tab.role === selectedPortal;
              return (
                <Pressable
                  key={tab.role}
                  onPress={() => {
                    setSelectedPortal(tab.role);
                    setErrorMessage(null);
                  }}
                  style={[
                    styles.portalTabButton,
                    isSelected && styles.portalTabButtonActive,
                  ]}
                >
                  <Ionicons
                    name={tab.icon}
                    size={18}
                    color={isSelected ? Colors.light.primary : Colors.light.textSubdued}
                  />
                  <ThemedText
                    variant="caption"
                    style={[
                      styles.portalTabLabel,
                      isSelected && styles.portalTabLabelActive,
                    ]}
                  >
                    {tab.shortLabel}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {/* Main Login Card */}
          <Card style={styles.authCard}>
            <View style={styles.devicePill}>
              <ThemedText variant="caption" style={styles.devicePillText}>
                {activeConfig.deviceBadge}
              </ThemedText>
            </View>

            <ThemedText variant="sectionHeader" style={styles.portalHeadline}>
              {activeConfig.headline}
            </ThemedText>
            <ThemedText variant="body" style={styles.portalSubheadline}>
              {activeConfig.subheadline}
            </ThemedText>

            {errorMessage ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
                <ThemedText variant="caption" style={styles.errorBannerText}>
                  {errorMessage}
                </ThemedText>
              </View>
            ) : null}

            {/* Google OAuth Button */}
            <Pressable
              disabled={isSubmitting}
              onPress={handleGoogleLogin}
              style={styles.googleButton}
            >
              <Ionicons name="logo-google" size={18} color={Colors.light.primary} />
              <ThemedText variant="bodySemiBold" style={styles.googleButtonText}>
                Continue with Google ({activeConfig.shortLabel})
              </ThemedText>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <ThemedText variant="caption" style={styles.dividerLabel}>
                or sign in with email
              </ThemedText>
              <View style={styles.dividerLine} />
            </View>

            {/* Email Input */}
            <View style={styles.fieldGroup}>
              <ThemedText variant="caption" style={styles.fieldLabel}>
                Email Address
              </ThemedText>
              <TextInput
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder={
                  selectedPortal === 'teacher'
                    ? 'teacher@solvmate.in'
                    : selectedPortal === 'parent'
                    ? 'parent@example.com'
                    : 'student@example.com'
                }
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.textInput}
              />
            </View>

            {/* Password Input + Forgot Password Link */}
            <View style={styles.fieldGroup}>
              <View style={styles.passwordLabelRow}>
                <ThemedText variant="caption" style={styles.fieldLabel}>
                  Password
                </ThemedText>
                <Pressable
                  onPress={() => {
                    setResetEmail(email);
                    setResetFeedback(null);
                    setForgotModalVisible(true);
                  }}
                >
                  <ThemedText variant="caption" style={styles.forgotLinkText}>
                    Forgot password?
                  </ThemedText>
                </Pressable>
              </View>
              <TextInput
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor={Colors.light.textSubdued}
                style={styles.textInput}
              />
            </View>

            {isSubmitting ? (
              <ActivityIndicator size="small" color={Colors.light.primary} style={styles.spinner} />
            ) : (
              <Button
                title={`Sign In to ${activeConfig.shortLabel}`}
                variant="primary"
                onPress={handleEmailSignIn}
              />
            )}

            {selectedPortal !== 'teacher' ? (
              <Pressable
                onPress={() => router.push('/(auth)/sign-up')}
                style={styles.signUpLinkWrap}
              >
                <ThemedText variant="caption" style={styles.signUpLinkText}>
                  New {selectedPortal === 'parent' ? 'Parent' : 'Student (Class 8–10)'}?{' '}
                  <ThemedText variant="caption" style={styles.signUpLinkHighlight}>
                    Create an Account →
                  </ThemedText>
                </ThemedText>
              </Pressable>
            ) : null}
          </Card>

          {/* 1-Tap Quick Demo Mode Card (Production & Testing Feature 1) */}
          <Card style={styles.demoCard}>
            <ThemedText variant="bodySemiBold" style={styles.demoCardTitle}>
              ⚡ Instant Quick Demo Mode (Zero Login Friction)
            </ThemedText>
            <ThemedText variant="caption" style={styles.demoCardSub}>
              Jump directly into any portal with pre-seeded Class 8–10 foundation data:
            </ThemedText>

            <View style={styles.demoButtonsGrid}>
              <Button
                title="👨‍🎓 Student Demo (2h Flow)"
                variant="secondary"
                onPress={() => enableDemoRole('student')}
              />
              <Button
                title="👨‍👩‍👧 Parent Demo (Live Alerts)"
                variant="outline"
                onPress={() => enableDemoRole('parent')}
              />
              <Button
                title="💻 Teacher Laptop Studio"
                variant="outline"
                onPress={() => enableDemoRole('teacher')}
              />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal
        animationType="fade"
        transparent
        visible={forgotModalVisible}
        onRequestClose={() => setForgotModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ThemedText variant="sectionHeader">Reset Your Password</ThemedText>
            <ThemedText variant="body" style={styles.modalDesc}>
              Enter the email linked to your Solvmate account and we will send a
              secure password reset link.
            </ThemedText>

            <TextInput
              autoCapitalize="none"
              keyboardType="email-address"
              value={resetEmail}
              onChangeText={setResetEmail}
              placeholder="your.email@example.com"
              placeholderTextColor={Colors.light.textSubdued}
              style={styles.textInput}
            />

            {resetFeedback ? (
              <View style={styles.resetFeedbackBox}>
                <ThemedText variant="caption" style={styles.resetFeedbackText}>
                  {resetFeedback}
                </ThemedText>
              </View>
            ) : null}

            <View style={styles.modalActionsRow}>
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => setForgotModalVisible(false)}
              />
              <Button
                title={isSendingReset ? 'Sending...' : 'Send Reset Link'}
                variant="primary"
                onPress={handleSendPasswordReset}
              />
            </View>
          </View>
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  brandHeader: {
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  brandTitle: {
    color: Colors.light.primary,
  },
  brandTagline: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  portalTabsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surfaceMuted,
    padding: Spacing.xs,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
  },
  portalTabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
    gap: Spacing.xs,
  },
  portalTabButtonActive: {
    backgroundColor: Colors.light.card,
    ...Shadows.sm,
  },
  portalTabLabel: {
    color: Colors.light.textSubdued,
  },
  portalTabLabelActive: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  authCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  devicePill: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.pill,
  },
  devicePillText: {
    color: Colors.light.secondary,
    fontWeight: '600',
  },
  portalHeadline: {
    color: Colors.light.textPrimary,
  },
  portalSubheadline: {
    color: Colors.light.textSecondary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.errorBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    gap: Spacing.sm,
  },
  errorBannerText: {
    color: Colors.light.error,
    flex: 1,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  googleButtonText: {
    color: Colors.light.textPrimary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.light.border,
  },
  dividerLabel: {
    color: Colors.light.textSubdued,
  },
  fieldGroup: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    color: Colors.light.textSecondary,
    fontWeight: '600',
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgotLinkText: {
    color: Colors.light.primary,
    fontWeight: '600',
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
  spinner: {
    marginVertical: Spacing.sm,
  },
  signUpLinkWrap: {
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  signUpLinkText: {
    color: Colors.light.textSecondary,
  },
  signUpLinkHighlight: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  demoCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    backgroundColor: Colors.light.primaryLight,
    borderColor: Colors.light.border,
  },
  demoCardTitle: {
    color: Colors.light.primary,
  },
  demoCardSub: {
    color: Colors.light.textSecondary,
  },
  demoButtonsGrid: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  modalDesc: {
    color: Colors.light.textSecondary,
  },
  resetFeedbackBox: {
    backgroundColor: Colors.light.infoBg,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
  },
  resetFeedbackText: {
    color: Colors.light.info,
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
});
