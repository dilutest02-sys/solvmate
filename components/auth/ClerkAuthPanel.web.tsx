import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SignIn, SignUp } from '@clerk/expo/web';
import { Colors, Spacing } from '@/constants/theme';

export type ClerkAuthMode = 'sign-in' | 'sign-up';

interface ClerkAuthPanelProps {
  mode: ClerkAuthMode;
}

/**
 * Web panel: Clerk's hosted React components. Hash routing keeps Expo Router in
 * control of the app routes while Clerk owns the authentication sub-flow.
 */
export function ClerkAuthPanel({ mode }: ClerkAuthPanelProps) {
  return (
    <View style={styles.container}>
      {mode === 'sign-in' ? (
        <SignIn
          routing="hash"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/"
        />
      ) : (
        <SignUp
          routing="hash"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
  },
});
