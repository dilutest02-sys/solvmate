// File: app/(student)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

const STUDENT_TAB_SCREEN_OPTIONS = {
  headerShown: false,
  tabBarActiveTintColor: Colors.light.primary,
  tabBarInactiveTintColor: Colors.light.tabIconDefault,
  tabBarStyle: {
    backgroundColor: Colors.light.card,
    borderTopColor: Colors.light.border,
  },
} as const;

export default function StudentTabsLayout() {
  return (
    <Tabs screenOptions={STUDENT_TAB_SCREEN_OPTIONS}>
      <Tabs.Screen
        name="study"
        options={{
          title: 'Today (2h Flow)',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={typeof color === 'string' ? color : undefined} name="flame-outline" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="brain-lab"
        options={{
          title: 'How to Learn',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={typeof color === 'string' ? color : undefined} name="bulb-outline" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="curriculum"
        options={{
          title: 'Subjects',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={typeof color === 'string' ? color : undefined} name="book-outline" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="topics"
        options={{
          title: '3D Brain Map',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={typeof color === 'string' ? color : undefined} name="git-network-outline" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile & Career',
          tabBarIcon: ({ color, size }) => (
            <Ionicons color={typeof color === 'string' ? color : undefined} name="person-outline" size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="onboarding"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="concept/[id]"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
