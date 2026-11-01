// File: app/(student)/study/_layout.tsx
import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

const STUDY_STACK_SCREEN_OPTIONS = {
  headerShown: false,
  contentStyle: { backgroundColor: Colors.light.background },
} as const;

export default function StudyStackLayout() {
  return (
    <Stack screenOptions={STUDY_STACK_SCREEN_OPTIONS}>
      <Stack.Screen name="index" />
      <Stack.Screen name="session" />
    </Stack>
  );
}
