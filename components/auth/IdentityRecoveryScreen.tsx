import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import type { IdentityPhase } from '@/lib/identity/lifecycle';

export function IdentityRecoveryScreen({ phase, onRetry, onSignOut }: {
  phase: IdentityPhase;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  const signingOut = phase === 'signing_out';
  const incomplete = phase === 'sign_out_incomplete';
  const unavailable = phase === 'access_unavailable';
  const expired = phase === 'session_expired';
  const title = signingOut ? 'Signing out…' : incomplete ? 'Sign-out incomplete'
    : unavailable ? 'Access unavailable' : expired ? 'Sign-in could not be verified'
    : 'Could not verify your access';
  const message = signingOut ? 'Your information is hidden while sign-out finishes.'
    : incomplete ? 'Your information is hidden, but sign-out could not finish. Check your connection and retry sign-out.'
    : unavailable ? 'Contact the Owner about your access to Solvmate.'
    : expired ? 'Try verifying your session again. If it still fails, sign out and sign in again.'
    : 'We could not confirm your current access. Check your connection and tap Retry. Learning will resume after verification succeeds.';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {signingOut ? <ActivityIndicator size="large" color={Colors.light.primary} /> : (
            <Ionicons name={unavailable ? 'lock-closed-outline' : 'alert-circle-outline'}
              size={32} color={Colors.light.warning} />
          )}
          <View accessibilityLiveRegion="polite" style={styles.copy}>
            <ThemedText variant="sectionHeader" accessibilityRole="header">{title}</ThemedText>
            <ThemedText variant="body" style={styles.message}>{message}</ThemedText>
          </View>
          {!signingOut && (
            <View style={styles.actions}>
              {incomplete ? <Button title="Retry sign-out" size="lg" onPress={onSignOut} /> : (
                <>
                  <Button title="Retry" size="lg" onPress={onRetry} />
                  <Button title={expired ? 'Sign out and sign in again' : 'Sign out'}
                    size="lg" variant="outline" onPress={onSignOut} />
                </>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.background },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  card: {
    width: '100%', maxWidth: 480, padding: Spacing.xl, gap: Spacing.lg,
    backgroundColor: Colors.light.card, borderColor: Colors.light.border,
    borderWidth: 1, borderRadius: Radii.lg,
  },
  copy: { gap: Spacing.sm },
  message: { color: Colors.light.textSecondary },
  actions: { gap: Spacing.sm },
});
