// File: app/(teacher)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';

export default function TeacherAndSuperAdminWorkspaceLayout() {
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
          height: 54,
          paddingBottom: 5,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
        },
      }}
    >
      <Tabs.Screen
        name="curriculum/index"
        options={{
          title: 'Tracks & Curriculum Studio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="layers-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="students/index"
        options={{
          title: 'Students & Track Audit',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people-outline"
              size={size}
              color={typeof color === 'string' ? color : undefined}
            />
          ),
        }}
      />

      {/* HIDE LEGACY TABS SO STUDIO HAS ZERO CLUTTER */}
      <Tabs.Screen name="decks/index" options={{ href: null }} />
      <Tabs.Screen name="decks/import" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="students/[studentId]/index" options={{ href: null }} />
      <Tabs.Screen name="students/[studentId]/mind-map" options={{ href: null }} />
      <Tabs.Screen name="students/[studentId]/unlocks" options={{ href: null }} />
      <Tabs.Screen name="students/[studentId]/analytics" options={{ href: null }} />
    </Tabs>
  );
}
