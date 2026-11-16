// File: app/(student)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

export default function StudentThreeTabFocusedLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.light.primary,
        tabBarInactiveTintColor: Colors.light.textSubdued,
        tabBarStyle: {
          backgroundColor: Colors.light.card,
          borderTopColor: Colors.light.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
        },
      }}
    >
      {/* TAB 1: UNIFIED WINDING S-CURVE PATH */}
      <Tabs.Screen
        name="study"
        options={{
          title: 'Path',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="git-commit-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />

      {/* TAB 2: BRAIN VAULT (SCOPED MIND-MAP & CONCEPT NETWORK) */}
      <Tabs.Screen
        name="topics"
        options={{
          title: 'Brain Vault',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="git-network-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />

      {/* TAB 3: PROFILE & SILENT BACKGROUND PACING SETTINGS */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-circle-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />

      {/* HIDDEN ROUTES (ACCESSIBLE VIA NAVIGATION ONLY) */}
      <Tabs.Screen name="curriculum" options={{ tabBarButton: () => null }} />
      <Tabs.Screen name="how-to-learn" options={{ href: null }} />
      <Tabs.Screen name="concept/[id]" options={{ href: null }} />
    </Tabs>
  );
}
