// File: components/media/InteractiveHtmlAndMathRenderer.tsx
import React, { createElement, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';

export interface InteractiveHtmlAndMathRendererProps {
  title?: string;
  htmlPayload?: string;
  htmlOrMathContent?: string;
  formulaEquation?: string;
}

export const InteractiveHtmlAndMathRenderer: React.FC<
  InteractiveHtmlAndMathRendererProps
> = ({
  title = 'Interactive Concept Slide',
  htmlPayload,
  htmlOrMathContent,
  formulaEquation = 'a = (F_pull - f_k) / m',
}) => {
  const content = htmlPayload ?? htmlOrMathContent ?? '';

  // Interactive Physics/Math Parameter Lab State
  const [pullForceN, setPullForceN] = useState<number>(30);
  const [frictionForceN, setFrictionForceN] = useState<number>(6);
  const [massKg, setMassKg] = useState<number>(4);

  const netForceN = Math.max(0, pullForceN - frictionForceN);
  const accelerationMs2 = Number((netForceN / Math.max(1, massKg)).toFixed(2));

  const sandboxedHtmlDoc = useMemo(() => {
    const cleanPayload =
      content.trim() ||
      '<div><h4>Interactive Concept Slide</h4><p>Explore how driving force and opposing friction determine net acceleration.</p></div>';
    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        margin: 0;
        padding: 12px;
        background-color: aliceblue;
        color: midnightblue;
        line-height: 1.5;
      }
      h3, h4 {
        margin-top: 0;
        color: navy;
      }
    </style>
  </head>
  <body>${cleanPayload}</body>
</html>`;
  }, [content]);

  const plainTextSummary = useMemo(
    () => content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    [content]
  );

  return (
    <View style={styles.containerCard}>
      <View style={styles.headerRow}>
        <View style={styles.badgePill}>
          <Ionicons
            color={Colors.light.primary}
            name="code-working-outline"
            size={14}
          />
          <ThemedText style={styles.primaryText} variant="caption">
            INTERACTIVE OPUS HTML5 & FORMULA SIMULATOR
          </ThemedText>
        </View>
        <ThemedText style={styles.secondaryAccent} variant="bodySemiBold">
          {formulaEquation}
        </ThemedText>
      </View>

      <ThemedText variant="sectionHeader">{title}</ThemedText>

      {/* Sandboxed HTML5 Slide View */}
      {Platform.OS === 'web' ? (
        <View style={styles.webIframeBox}>
          {createElement('iframe', {
            srcDoc: sandboxedHtmlDoc,
            title,
            sandbox: 'allow-scripts',
            style: {
              width: '100%',
              height: '100%',
              border: 'none',
            },
          })}
        </View>
      ) : (
        <View style={styles.nativeHtmlFallbackBox}>
          <ThemedText variant="body">{plainTextSummary}</ThemedText>
        </View>
      )}

      {/* Interactive Cause-and-Effect Parameter Sandbox (Brilliant.org Style) */}
      <View style={styles.simulatorBox}>
        <View style={styles.rowBetween}>
          <ThemedText style={styles.primaryText} variant="caption">
            LIVE CAUSE-AND-EFFECT VARIABLE SANDBOX
          </ThemedText>
          <View style={styles.resultBadge}>
            <ThemedText style={styles.resultBadgeText} variant="bodySemiBold">
              Result: a = ({pullForceN}N - {frictionForceN}N) / {massKg}kg ={' '}
              {accelerationMs2} m/s²
            </ThemedText>
          </View>
        </View>

        {/* Variable Controls */}
        <View style={styles.controlsGrid}>
          <View style={styles.controlColumn}>
            <ThemedText style={styles.secondaryText} variant="caption">
              Applied Pull (F_pull): {pullForceN} N
            </ThemedText>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setPullForceN((p) => Math.max(5, p - 5))}
                style={styles.stepBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="remove"
                  size={16}
                />
              </Pressable>
              <Pressable
                onPress={() => setPullForceN((p) => Math.min(100, p + 5))}
                style={styles.stepBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="add"
                  size={16}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.controlColumn}>
            <ThemedText style={styles.secondaryText} variant="caption">
              Opposing Friction (f_k): {frictionForceN} N
            </ThemedText>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setFrictionForceN((p) => Math.max(0, p - 2))}
                style={styles.stepBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="remove"
                  size={16}
                />
              </Pressable>
              <Pressable
                onPress={() => setFrictionForceN((p) => Math.min(40, p + 2))}
                style={styles.stepBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="add"
                  size={16}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.controlColumn}>
            <ThemedText style={styles.secondaryText} variant="caption">
              System Mass (m): {massKg} kg
            </ThemedText>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => setMassKg((p) => Math.max(1, p - 1))}
                style={styles.stepBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="remove"
                  size={16}
                />
              </Pressable>
              <Pressable
                onPress={() => setMassKg((p) => Math.min(20, p + 1))}
                style={styles.stepBtn}
              >
                <Ionicons
                  color={Colors.light.primary}
                  name="add"
                  size={16}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  containerCard: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  webIframeBox: {
    height: 125,
    borderRadius: Radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  nativeHtmlFallbackBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primaryLight,
  },
  simulatorBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    gap: Spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  resultBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  resultBadgeText: {
    color: Colors.light.secondary,
    fontSize: 12,
  },
  controlsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  controlColumn: {
    flex: 1,
    minWidth: 140,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 6,
  },
  stepperRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  stepBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryLight,
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryAccent: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
});
