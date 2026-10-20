import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function StudyStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.light.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="session" />
      <Stack.Screen name="set-goal" />
      <Stack.Screen name="review-deck" />
    </Stack>
  );
}
