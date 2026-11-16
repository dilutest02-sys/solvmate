import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useHostedAuth } from '@clerk/expo/hosted-auth';
import { Colors, Spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';

export type ClerkAuthMode = 'sign-in' | 'sign-up';

interface ClerkAuthPanelProps {
  mode: ClerkAuthMode;
}

/**
 * Native panel: Clerk's hosted Account Portal runs in a browser authentication
 * session and activates the created Clerk session when the deep link returns.
 * The base file is used on native; ClerkAuthPanel.web.tsx overrides it on web.
 */
export function ClerkAuthPanel({ mode }: ClerkAuthPanelProps) {
  const { startHostedAuth } = useHostedAuth();
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handlePress = async () => {
    setErrorMessage(null);
    setIsBusy(true);
    try {
      const result = await startHostedAuth({ mode });
      if (!result.createdSessionId) {
        setErrorMessage('Authentication was cancelled before a session was created.');
      }
    } catch {
      setErrorMessage('Could not open Clerk authentication. Check your connection and try again.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <ThemedText variant="body" style={styles.description}>
        {mode === 'sign-in'
          ? 'Continue in the secure Clerk Account Portal. Your Solvmate role and activation status are verified by the server after sign-in.'
          : 'Create your account in the secure Clerk Account Portal. New accounts start as students awaiting mentor activation.'}
      </ThemedText>

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <ThemedText variant="caption" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        </View>
      ) : null}

      <Button
        title={isBusy ? 'Opening Clerk…' : mode === 'sign-in' ? 'Continue with Clerk' : 'Create Clerk Account'}
        variant="primary"
        onPress={handlePress}
        disabled={isBusy}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  description: {
    color: Colors.light.textSecondary,
  },
  errorBanner: {
    backgroundColor: Colors.light.errorBg,
    padding: Spacing.sm,
    borderRadius: Spacing.sm,
  },
  errorText: {
    color: Colors.light.error,
  },
});
