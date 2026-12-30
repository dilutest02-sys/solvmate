import React, { useEffect, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { parseHtmlBridgeMessage } from '@/lib/courses/html-bridge';

const DEFAULT_STAGE_HEIGHT = 420;
const EXPANDED_STAGE_HEIGHT = 680;

export interface Html5GameStageProps {
  lessonId: string;
  htmlContent: string | null;
  htmlAssetUrl: string | null;
  onBridgeComplete: (scorePct?: number) => void;
}

export function Html5GameStage({
  lessonId,
  htmlContent,
  htmlAssetUrl,
  onBridgeComplete,
}: Html5GameStageProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onBridgeComplete);
  onCompleteRef.current = onBridgeComplete;

  const [height, setHeight] = useState(DEFAULT_STAGE_HEIGHT);
  const [expanded, setExpanded] = useState(false);
  const [ready, setReady] = useState(false);
  const [bridgeDone, setBridgeDone] = useState(false);

  useEffect(() => {
    completedRef.current = false;
    setReady(false);
    setBridgeDone(false);
    setExpanded(false);
    setHeight(DEFAULT_STAGE_HEIGHT);
  }, [lessonId]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleMessage = (event: MessageEvent) => {
      const iframeWindow = iframeRef.current?.contentWindow;
      if (!iframeWindow || event.source !== iframeWindow) return;
      const message = parseHtmlBridgeMessage(event.data);
      if (!message) return;

      if (message.type === 'solvmate:ready') {
        setReady(true);
      } else if (message.type === 'solvmate:resize') {
        setHeight(message.height);
      } else if (message.type === 'solvmate:complete') {
        if (!completedRef.current) {
          completedRef.current = true;
          setBridgeDone(true);
          onCompleteRef.current(message.scorePct);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [lessonId]);

  const effectiveHeight = expanded ? Math.max(height, EXPANDED_STAGE_HEIGHT) : height;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.badge}>
            <Ionicons name="game-controller-outline" size={14} color={Colors.light.secondary} />
            <ThemedText variant="caption" style={styles.badgeText}>
              Interactive Activity
            </ThemedText>
          </View>
          {bridgeDone ? (
            <View style={styles.statusPillDone}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.light.success} />
              <ThemedText variant="caption" style={styles.statusTextDone}>
                Completed
              </ThemedText>
            </View>
          ) : ready ? (
            <ThemedText variant="caption" style={styles.subdued}>
              Ready
            </ThemedText>
          ) : null}
        </View>

        {Platform.OS === 'web' && (htmlContent || htmlAssetUrl) ? (
          <Button
            title={expanded ? 'Collapse' : 'Expand'}
            variant="ghost"
            size="sm"
            iconName={expanded ? 'contract-outline' : 'expand-outline'}
            onPress={() => setExpanded((value) => !value)}
          />
        ) : null}
      </View>

      {Platform.OS === 'web' && htmlContent ? (
        // STRICT sandbox: allow-scripts ONLY (never allow-same-origin or allow-top-navigation).
        React.createElement('iframe', {
          ref: iframeRef,
          sandbox: 'allow-scripts',
          srcDoc: htmlContent,
          title: 'Interactive lesson activity',
          style: {
            width: '100%',
            height: effectiveHeight,
            border: `1px solid ${Colors.light.border}`,
            borderRadius: Radii.sm,
            backgroundColor: Colors.light.card,
          },
        })
      ) : Platform.OS === 'web' && htmlAssetUrl ? (
        React.createElement('iframe', {
          ref: iframeRef,
          sandbox: 'allow-scripts',
          src: htmlAssetUrl,
          title: 'Interactive lesson activity',
          style: {
            width: '100%',
            height: effectiveHeight,
            border: `1px solid ${Colors.light.border}`,
            borderRadius: Radii.sm,
            backgroundColor: Colors.light.card,
          },
        })
      ) : htmlAssetUrl ? (
        <Button
          title="Open Interactive Activity ↗"
          variant="outline"
          onPress={() => {
            void Linking.openURL(htmlAssetUrl).catch(() => undefined);
          }}
        />
      ) : (
        <View style={styles.nativeFallback}>
          <Ionicons name="globe-outline" size={24} color={Colors.light.textSubdued} />
          <ThemedText variant="caption" style={styles.fallbackText}>
            Open this lesson in Mobile Web to play the interactive HTML5 activity.
          </ThemedText>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.sm },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  badgeText: { color: Colors.light.secondary, fontWeight: '700' },
  statusPillDone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.successBg,
  },
  statusTextDone: { color: Colors.light.success, fontWeight: '700' },
  subdued: { color: Colors.light.textSubdued },
  nativeFallback: {
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.surfaceMuted,
  },
  fallbackText: { color: Colors.light.textSecondary, textAlign: 'center' },
});
