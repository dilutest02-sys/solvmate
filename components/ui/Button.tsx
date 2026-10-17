import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconName,
  style,
  textStyle,
}: ButtonProps) {
  const isInteractive = !disabled && !loading;

  const getVariantStyles = (): { container: ViewStyle; textColor: string } => {
    switch (variant) {
      case 'secondary':
        return {
          container: {
            backgroundColor: Colors.light.secondary,
            borderColor: Colors.light.secondary,
          },
          textColor: Colors.light.textInverse,
        };
      case 'outline':
        return {
          container: {
            backgroundColor: Colors.light.card,
            borderColor: Colors.light.borderStrong,
          },
          textColor: Colors.light.primary,
        };
      case 'ghost':
        return {
          container: {
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          },
          textColor: Colors.light.textSecondary,
        };
      case 'destructive':
        return {
          container: {
            backgroundColor: Colors.light.error,
            borderColor: Colors.light.error,
          },
          textColor: Colors.light.textInverse,
        };
      case 'primary':
      default:
        return {
          container: {
            backgroundColor: Colors.light.primary,
            borderColor: Colors.light.primary,
          },
          textColor: Colors.light.textInverse,
        };
    }
  };

  const getSizeStyles = (): { container: ViewStyle; text: TextStyle; iconSize: number } => {
    switch (size) {
      case 'sm':
        return {
          container: {
            paddingVertical: Spacing.xs,
            paddingHorizontal: Spacing.md,
            minHeight: 36,
          },
          text: Typography.caption,
          iconSize: 16,
        };
      case 'lg':
        return {
          container: {
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xl,
            minHeight: 52,
          },
          text: Typography.bodySemiBold,
          iconSize: 22,
        };
      case 'md':
      default:
        return {
          container: {
            paddingVertical: Spacing.sm + 2,
            paddingHorizontal: Spacing.lg,
            minHeight: 44,
          },
          text: Typography.bodySemiBold,
          iconSize: 18,
        };
    }
  };

  const { container: variantContainerStyle, textColor } = getVariantStyles();
  const { container: sizeContainerStyle, text: sizeTextStyle, iconSize } = getSizeStyles();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!isInteractive}
      activeOpacity={0.75}
      style={[
        styles.base,
        variantContainerStyle,
        sizeContainerStyle,
        disabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: !isInteractive, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {iconName && (
            <Ionicons
              name={iconName}
              size={iconSize}
              color={textColor}
              style={styles.icon}
            />
          )}
          <Text style={[styles.text, sizeTextStyle, { color: textColor }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  text: {
    textAlign: 'center',
  },
  icon: {
    marginRight: Spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
});
