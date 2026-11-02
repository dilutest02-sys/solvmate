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
    height: 62,
    paddingBottom: 8,
    paddingTop: 6,
  },
} as const;

export default function StudentZeroDistractionTabsLayout() {
  return (
    <Tabs screenOptions={STUDENT_TAB_SCREEN_OPTIONS}>
      <Tabs.Screen
        name="study"
        options={{
          title: "Today's Path",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              color={typeof color === 'string' ? color : undefined}
              name="map-outline"
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="topics"
        options={{
          title: '3D Brain Vault',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              color={typeof color === 'string' ? color : undefined}
              name="git-network-outline"
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Rank & Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              color={typeof color === 'string' ? color : undefined}
              name="trophy-outline"
              size={size}
            />
          ),
        }}
      />
      {/* Routable via Stepping Stones on Today's Path without cluttering the bottom tab bar */}
      <Tabs.Screen
        name="brain-lab"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="curriculum"
        options={{
          href: null,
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
