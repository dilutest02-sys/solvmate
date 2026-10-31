import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '@/constants/theme';
import { StudySessionProvider } from '@/contexts/StudySessionContext';

export default function StudentLayout() {
  return (
    <StudySessionProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.light.primary,
          tabBarInactiveTintColor: Colors.light.textSubdued,
          tabBarStyle: {
            backgroundColor: Colors.light.card,
            borderTopColor: Colors.light.border,
            borderTopWidth: 1,
          },
          tabBarLabelStyle: {
            ...Typography.caption,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="study"
          options={{
            title: 'Today (2h Flow)',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'flame' : 'flame-outline'}
                size={size}
                color={typeof color === 'string' ? color : undefined}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="brain-lab"
          options={{
            title: 'How to Learn',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'bulb' : 'bulb-outline'}
                size={size}
                color={typeof color === 'string' ? color : undefined}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="curriculum"
          options={{
            title: 'Subjects',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'book' : 'book-outline'}
                size={size}
                color={typeof color === 'string' ? color : undefined}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="topics"
          options={{
            title: '3D Brain Map',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'git-network' : 'git-network-outline'}
                size={size}
                color={typeof color === 'string' ? color : undefined}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile & Career',
            tabBarIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={size}
                color={typeof color === 'string' ? color : undefined}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="onboarding"
          options={{
            href: null, // Hidden from bottom tab bar
          }}
        />
        <Tabs.Screen
          name="concept/[id]"
          options={{
            href: null, // Hidden from bottom tab bar, accessed via deep link
          }}
        />
      </Tabs>
    </StudySessionProvider>
  );
}
