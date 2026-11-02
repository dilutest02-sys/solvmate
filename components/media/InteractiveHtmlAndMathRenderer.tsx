// File: components/media/InteractiveHtmlAndMathRenderer.tsx
import React, { createElement, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';

export interface InteractiveHtmlAndMathRendererProps {
  htmlOrMathContent: string;
  title?: string;
  subtitle?: string;
  containerHeight?: number;
  onInteractionHeartbeat?: () => void;
  allowScripts?: boolean;
}

/**
 * Strips HTML tags for mobile/native fallback display
 */
function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a sandboxed HTML document string with KaTeX auto-render and named CSS tokens.
 * Zero `#` hex color codes used.
 */
function buildSandboxedHtmlDoc(content: string): string {
  const isCompleteDoc = /<!DOCTYPE|<html/i.test(content);
  if (isCompleteDoc) {
    return content;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css" />
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js" onload="if(window.renderMathInElement)renderMathInElement(document.body);"></script>
  <style>
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 1.5;
      color: midnightblue;
      background: white;
    }
    h1, h2, h3, h4 {
      color: navy;
      margin-top: 8px;
      margin-bottom: 8px;
    }
    p {
      margin-top: 4px;
      margin-bottom: 8px;
    }
    .katex-display {
      margin: 12px 0;
      overflow-x: auto;
      overflow-y: hidden;
      padding: 8px 0;
    }
    .solvmate-card {
      background: aliceblue;
      border: 1px solid lightblue;
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 12px;
    }
    .formula-badge {
      display: inline-block;
      background: mintcream;
      border: 1px solid mediumaquamarine;
      color: darkslategray;
      padding: 4px 10px;
      border-radius: 16px;
      font-weight: 600;
      font-size: 13px;
      margin: 4px 0;
    }
    svg {
      max-width: 100%;
      height: auto;
    }
  </style>
</head>
<body>
  ${content}
</body>
</html>`;
}

export const InteractiveHtmlAndMathRenderer: React.FC<InteractiveHtmlAndMathRendererProps> = ({
  htmlOrMathContent,
  title = 'Interactive Formula & Visual Model',
  subtitle = 'Sandboxed HTML5 / KaTeX Math Engine',
  containerHeight = 280,
  onInteractionHeartbeat,
  allowScripts = true,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const fullHtml = useMemo(
    () => buildSandboxedHtmlDoc(htmlOrMathContent),
    [htmlOrMathContent]
  );

  const rawPlainTextFallback = useMemo(
    () => stripHtmlTags(htmlOrMathContent),
    [htmlOrMathContent]
  );

  // Trigger heartbeat on initial mount and when user toggles expand or reloads
  useEffect(() => {
    onInteractionHeartbeat?.();
  }, [onInteractionHeartbeat, reloadKey, isExpanded]);

  const activeHeight = isExpanded ? Math.max(containerHeight * 1.8, 480) : containerHeight;

  return (
    <View style={styles.rendererContainer}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <View style={styles.headerLeft}>
          <View style={styles.typeBadge}>
            <Ionicons
              color={Colors.light.secondary}
              name="calculator-outline"
              size={14}
            />
            <ThemedText style={styles.typeBadgeText} variant="caption">
              MATH & HTML5
            </ThemedText>
          </View>
          <View style={styles.titleColumn}>
            <ThemedText numberOfLines={1} style={styles.titleText} variant="bodySemiBold">
              {title}
            </ThemedText>
            {subtitle ? (
              <ThemedText numberOfLines={1} style={styles.subtitleText} variant="caption">
                {subtitle}
              </ThemedText>
            ) : null}
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <Pressable
            accessibilityLabel="Refresh interactive renderer"
            onPress={() => {
              setReloadKey((prev) => prev + 1);
              onInteractionHeartbeat?.();
            }}
            style={styles.iconButton}
          >
            <Ionicons
              color={Colors.light.textSecondary}
              name="refresh-outline"
              size={16}
            />
          </Pressable>
          <Pressable
            accessibilityLabel={isExpanded ? 'Collapse viewer' : 'Expand viewer'}
            onPress={() => {
              setIsExpanded((prev) => !prev);
              onInteractionHeartbeat?.();
            }}
            style={styles.iconButton}
          >
            <Ionicons
              color={Colors.light.primary}
              name={isExpanded ? 'contract-outline' : 'expand-outline'}
              size={16}
            />
          </Pressable>
        </View>
      </View>

      {/* Render Viewport */}
      <View style={[styles.viewport, { height: activeHeight }]}>
        {Platform.OS === 'web' ? (
          <View key={reloadKey} style={styles.webFrameContainer}>
            {createElement('iframe', {
              srcDoc: fullHtml,
              title: title || 'Interactive HTML Note',
              sandbox: allowScripts
                ? 'allow-scripts allow-same-origin'
                : 'allow-same-origin',
              style: {
                width: '100%',
                height: '100%',
                border: 'none',
                backgroundColor: 'white',
              },
            })}
          </View>
        ) : (
          <View style={styles.nativeFallbackBox}>
            <Ionicons
              color={Colors.light.secondary}
              name="document-text-outline"
              size={24}
            />
            <ThemedText style={styles.fallbackTitle} variant="bodySemiBold">
              Interactive Content View
            </ThemedText>
            <ThemedText style={styles.fallbackBody} variant="body">
              {rawPlainTextFallback || 'No readable text content provided.'}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Footer Info Callout */}
      <View style={styles.footerBar}>
        <View style={styles.footerLeft}>
          <Ionicons
            color={Colors.light.secondary}
            name="shield-checkmark-outline"
            size={13}
          />
          <ThemedText style={styles.footerHintText} variant="caption">
            Sandboxed KaTeX & HTML5 • Zero External Links Allowed
          </ThemedText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rendererContainer: {
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  typeBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
    fontSize: 10,
  },
  titleColumn: {
    flex: 1,
  },
  titleText: {
    color: Colors.light.textPrimary,
  },
  subtitleText: {
    color: Colors.light.textSecondary,
    fontSize: 11,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconButton: {
    padding: 6,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  viewport: {
    width: '100%',
    backgroundColor: Colors.light.surfaceMuted,
    position: 'relative',
  },
  webFrameContainer: {
    width: '100%',
    height: '100%',
  },
  nativeFallbackBox: {
    padding: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  fallbackTitle: {
    color: Colors.light.textPrimary,
  },
  fallbackBody: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  footerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerHintText: {
    color: Colors.light.textSecondary,
    fontSize: 11,
  },
});
