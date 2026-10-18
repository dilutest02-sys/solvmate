import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function StudentCurriculumLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.light.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="prereq-scoping" />
      <Stack.Screen name="lesson-unit" />
      <Stack.Screen name="integration-quiz" />
      <Stack.Screen name="analogies" />
      <Stack.Screen name="evidence-drill" />
    </Stack>
  );
}
