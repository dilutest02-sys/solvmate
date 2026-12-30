import React from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { parseVideoEmbed } from '@/lib/courses/media';

export interface VideoEmbedBlockProps {
  videoUrl: string;
}

export function VideoEmbedBlock({ videoUrl }: VideoEmbedBlockProps) {
  const parsed = parseVideoEmbed(videoUrl);
  if (parsed.kind === 'invalid') return null;

  const openExternal = (url: string) => {
    void Linking.openURL(url).catch(() => undefined);
  };

  if (parsed.kind === 'iframe' && Platform.OS === 'web') {
    return (
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <Ionicons name="play-circle-outline" size={18} color={Colors.light.primary} />
          <ThemedText variant="bodySemiBold">Lesson video</ThemedText>
        </View>
        <View style={styles.aspectBox}>
          {React.createElement('iframe', {
            src: parsed.embedUrl,
            title: 'Lesson video',
            allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
            allowFullScreen: true,
            referrerPolicy: 'strict-origin-when-cross-origin',
            style: {
              width: '100%',
              height: '100%',
              border: '0',
              borderRadius: Radii.sm,
              backgroundColor: Colors.light.textPrimary,
            },
          })}
        </View>
      </Card>
    );
  }

  if (parsed.kind === 'direct_video' && Platform.OS === 'web') {
    return (
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <Ionicons name="play-circle-outline" size={18} color={Colors.light.primary} />
          <ThemedText variant="bodySemiBold">Lesson video</ThemedText>
        </View>
        {React.createElement('video', {
          src: parsed.src,
          controls: true,
          playsInline: true,
          style: {
            width: '100%',
            maxHeight: 420,
            borderRadius: Radii.sm,
            backgroundColor: Colors.light.textPrimary,
          },
        })}
      </Card>
    );
  }

  const targetUrl =
    parsed.kind === 'iframe'
      ? videoUrl
      : parsed.kind === 'direct_video'
        ? parsed.src
        : parsed.url;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons name="play-circle-outline" size={18} color={Colors.light.primary} />
        <ThemedText variant="bodySemiBold">Lesson video</ThemedText>
      </View>
      <Button
        title="Open Lesson Video ↗"
        variant="outline"
        onPress={() => openExternal(targetUrl)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  aspectBox: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Radii.sm,
    overflow: 'hidden',
    backgroundColor: Colors.light.surfaceMuted,
  },
});
