import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

export type ConceptMasteryStatus =
  | 'not_assessed'
  | 'learning_in_progress'
  | 'needs_reinforcement'
  | 'provisional_mastery'
  | 'retained_mastery';

export interface ConceptMasteryPillProps {
  status: ConceptMasteryStatus;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
}

interface MasteryConfig {
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  textColor: string;
  backgroundColor: string;
  borderColor: string;
}

export function ConceptMasteryPill({
  status,
  style,
  iconSize = 14,
}: ConceptMasteryPillProps) {
  const getConfig = (): MasteryConfig => {
    switch (status) {
      case 'learning_in_progress':
        return {
          label: 'In Progress',
          iconName: 'time-outline',
          textColor: Colors.light.masteryInProgress,
          backgroundColor: Colors.light.masteryInProgressBg,
          borderColor: Colors.light.masteryInProgress,
        };
      case 'needs_reinforcement':
        return {
          label: 'Needs Reinforcement',
          iconName: 'alert-circle',
          textColor: Colors.light.masteryReinforce,
          backgroundColor: Colors.light.masteryReinforceBg,
          borderColor: Colors.light.masteryReinforce,
        };
      case 'provisional_mastery':
        return {
          label: 'Provisional Mastery',
          iconName: 'checkmark-circle-outline',
          textColor: Colors.light.masteryProvisional,
          backgroundColor: Colors.light.masteryProvisionalBg,
          borderColor: Colors.light.masteryProvisional,
        };
      case 'retained_mastery':
        return {
          label: 'Retained Mastery',
          iconName: 'shield-checkmark',
          textColor: Colors.light.masteryRetained,
          backgroundColor: Colors.light.masteryRetainedBg,
          borderColor: Colors.light.masteryRetained,
        };
      case 'not_assessed':
      default:
        return {
          label: 'Not Assessed',
          iconName: 'ellipse-outline',
          textColor: Colors.light.masteryNotAssessed,
          backgroundColor: Colors.light.masteryNotAssessedBg,
          borderColor: Colors.light.masteryNotAssessed,
        };
    }
  };

  const config = getConfig();

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: config.backgroundColor,
          borderColor: `${config.borderColor}33`, // 20% opacity border for clean contrast
        },
        style,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Mastery Status: ${config.label}`}
    >
      <Ionicons
        name={config.iconName}
        size={iconSize}
        color={config.textColor}
        style={styles.icon}
      />
      <Text style={[styles.label, { color: config.textColor }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm + 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  icon: {
    marginRight: Spacing.xs + 1,
  },
  label: {
    ...Typography.caption,
    fontWeight: '600',
  },
});
