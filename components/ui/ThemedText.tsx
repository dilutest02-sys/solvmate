import React from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';
import { Colors, Typography } from '@/constants/theme';

export type TypographyVariant =
  | 'screenTitle'
  | 'sectionHeader'
  | 'questionPrompt'
  | 'body'
  | 'bodySemiBold'
  | 'caption';

export interface ThemedTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  children?: React.ReactNode;
}

export function ThemedText({
  variant = 'body',
  color,
  style,
  children,
  ...rest
}: ThemedTextProps) {
  const typographyStyle = Typography[variant] ?? Typography.body;
  const textColor = color ?? Colors.light.textPrimary;

  return (
    <Text
      style={[
        styles.base,
        typographyStyle,
        { color: textColor },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    // Base defaults can be expanded if custom fonts are added later
  },
});
