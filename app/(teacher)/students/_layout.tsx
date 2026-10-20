import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function TeacherStudentsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.light.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[studentId]/analytics" />
    </Stack>
  );
}
