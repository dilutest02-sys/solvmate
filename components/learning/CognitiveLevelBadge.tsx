import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

export type CognitiveLevel = 1 | 2 | 3 | 4 | 5;

export interface CognitiveLevelBadgeProps {
  level: CognitiveLevel;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

const LEVEL_LABELS: Record<CognitiveLevel, string> = {
  1: 'L1 · Recall',
  2: 'L2 · Understanding',
  3: 'L3 · Application',
  4: 'L4 · Higher-Order Thinking',
  5: 'L5 · Independent Transfer',
};

const COMPACT_LABELS: Record<CognitiveLevel, string> = {
  1: 'L1',
  2: 'L2',
  3: 'L3',
  4: 'L4',
  5: 'L5',
};

export function CognitiveLevelBadge({
  level,
  style,
  compact = false,
}: CognitiveLevelBadgeProps) {
  const label = compact ? COMPACT_LABELS[level] : LEVEL_LABELS[level];

  return (
    <View
      style={[styles.badge, style]}
      accessibilityRole="text"
      accessibilityLabel={`Cognitive Thinking Level: ${LEVEL_LABELS[level]}`}
    >
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  text: {
    ...Typography.caption,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
});
