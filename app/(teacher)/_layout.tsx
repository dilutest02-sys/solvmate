// File: app/(teacher)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

const TEACHER_STUDIO_TAB_OPTIONS = {
  headerShown: false,
  tabBarActiveTintColor: Colors.light.primary,
  tabBarInactiveTintColor: Colors.light.tabIconDefault,
  tabBarStyle: {
    backgroundColor: Colors.light.card,
    borderTopColor: Colors.light.border,
    height: 62,
    paddingBottom: 8,
    paddingTop: 6,
  },
} as const;

export default function TeacherTwoTabStudioLayout() {
  return (
    <Tabs screenOptions={TEACHER_STUDIO_TAB_OPTIONS}>
      <Tabs.Screen
        name="curriculum"
        options={{
          title: '1. Obsidian Studio & Live Simulator',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="document-text-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="students"
        options={{
          title: '2. Students & Weekly DeepTutor Audit',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="analytics-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      {/* Legacy tabs hidden from bottom bar for a clean, zero-clutter prototype */}
      <Tabs.Screen
        name="decks"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
