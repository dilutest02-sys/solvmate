import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function V1FoundationLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.light.background },
      }}
    />
  );
}
