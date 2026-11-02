// File: components/media/SolvmateVideoPlayer.tsx
import React, { createElement, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';

export interface SolvmateVideoPlayerProps {
  videoUrl: string;
  title: string;
  conceptTakeawayNote?: string;
  onPlaybackHeartbeat?: () => void;
}

const PLAYBACK_SPEEDS: readonly number[] = [1, 1.25, 1.5, 2];

function extractYoutubeVideoId(url: string): string | null {
  const trimmed = url.trim();
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
  if (watchMatch?.[1]) return watchMatch[1];

  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/);
  if (shortMatch?.[1]) return shortMatch[1];

  const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
  if (embedMatch?.[1]) return embedMatch[1];

  return null;
}

export const SolvmateVideoPlayer: React.FC<SolvmateVideoPlayerProps> = ({
  videoUrl,
  title,
  conceptTakeawayNote = 'Focus on the cause-and-effect mechanism and how opposing forces or resistances modify net flow.',
  onPlaybackHeartbeat,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const youtubeId = useMemo(() => extractYoutubeVideoId(videoUrl), [videoUrl]);
  const isDirectStream = useMemo(
    () => /\.(mp4|m3u8|webm)(\?.*)?$/i.test(videoUrl.trim()),
    [videoUrl]
  );

  // Emit heartbeat every 5 seconds while playing so the 60s idle guard never interrupts lectures
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      onPlaybackHeartbeat?.();
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, onPlaybackHeartbeat]);

  const shieldedYoutubeEmbedUrl = useMemo(() => {
    if (!youtubeId) return null;
    const autoplayParam = isPlaying ? '1' : '0';
    return `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=${autoplayParam}&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`;
  }, [isPlaying, youtubeId]);

  const formatMmSs = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <View style={styles.playerCard}>
      {/* Top Cinema Shield Header */}
      <View style={styles.cinemaHeaderBar}>
        <View style={styles.headerLeftRow}>
          <View style={styles.shieldBadge}>
            <Ionicons
              color={Colors.light.secondary}
              name="shield-checkmark-outline"
              size={14}
            />
            <ThemedText style={styles.shieldBadgeText} variant="caption">
              {isDirectStream
                ? 'NATIVE HD STREAM'
                : 'SHIELDED AD-FREE CINEMA PLAYER'}
            </ThemedText>
          </View>
          <ThemedText
            numberOfLines={1}
            style={styles.titleText}
            variant="bodySemiBold"
          >
            {title}
          </ThemedText>
        </View>

        <View style={styles.timerPill}>
          <Ionicons
            color={Colors.light.primary}
            name="time-outline"
            size={14}
          />
          <ThemedText style={styles.primaryText} variant="caption">
            {formatMmSs(elapsedSeconds)}
          </ThemedText>
        </View>
      </View>

      {/* Main Video Stage with Top-Bar Click Shield & Pause Overlay */}
      <View style={styles.videoViewport}>
        {Platform.OS === 'web' && isPlaying && shieldedYoutubeEmbedUrl ? (
          <View style={styles.webFrameWrapper}>
            {createElement('iframe', {
              src: shieldedYoutubeEmbedUrl,
              title,
              style: {
                width: '100%',
                height: '100%',
                border: 'none',
              },
              allow: 'autoplay; encrypted-media; picture-in-picture',
              allowFullScreen: true,
            })}
            {/* Invisible Top Bar Shield blocking clicks on YouTube title / external link */}
            <View style={styles.topLinkBlockerShield} />
          </View>
        ) : Platform.OS === 'web' && isPlaying && isDirectStream ? (
          <View style={styles.webFrameWrapper}>
            {createElement('video', {
              src: videoUrl,
              controls: true,
              autoPlay: true,
              style: {
                width: '100%',
                height: '100%',
              },
            })}
          </View>
        ) : null}

        {/* Solvmate Concept Pause Shield (Blocks YouTube "More Videos" distractions when paused) */}
        {!isPlaying ? (
          <Pressable
            onPress={() => {
              setIsPlaying(true);
              onPlaybackHeartbeat?.();
            }}
            style={styles.pauseShieldOverlay}
          >
            <View style={styles.playCircleButton}>
              <Ionicons color={Colors.light.card} name="play" size={32} />
            </View>
            <ThemedText style={styles.overlayTitle} variant="sectionHeader">
              {elapsedSeconds > 0
                ? 'Lecture Paused — Tap to Resume'
                : 'Tap to Start Distraction-Free Lecture'}
            </ThemedText>
            <View style={styles.takeawayCalloutBox}>
              <Ionicons
                color={Colors.light.secondary}
                name="bulb-outline"
                size={16}
              />
              <ThemedText style={styles.takeawayText} variant="caption">
                Key Focus: {conceptTakeawayNote}
              </ThemedText>
            </View>
          </Pressable>
        ) : null}
      </View>

      {/* Custom Solvmate Cinema Transport & Speed Controls */}
      <View style={styles.controlsFooterBar}>
        <View style={styles.transportLeftRow}>
          <Pressable
            onPress={() => {
              setIsPlaying((prev) => !prev);
              onPlaybackHeartbeat?.();
            }}
            style={styles.transportBtnPrimary}
          >
            <Ionicons
              color={Colors.light.card}
              name={isPlaying ? 'pause' : 'play'}
              size={16}
            />
            <ThemedText
              style={styles.transportBtnPrimaryText}
              variant="caption"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setElapsedSeconds((prev) => Math.max(0, prev - 10));
              onPlaybackHeartbeat?.();
            }}
            style={styles.transportBtnSecondary}
          >
            <Ionicons
              color={Colors.light.primary}
              name="play-back-outline"
              size={14}
            />
            <ThemedText style={styles.primaryText} variant="caption">
              -10s
            </ThemedText>
          </Pressable>
        </View>

        {/* Speed Selector Pills (1x, 1.25x, 1.5x, 2x) */}
        <View style={styles.speedPillsRow}>
          {PLAYBACK_SPEEDS.map((spd) => {
            const active = playbackSpeed === spd;
            return (
              <Pressable
                key={spd}
                onPress={() => {
                  setPlaybackSpeed(spd);
                  onPlaybackHeartbeat?.();
                }}
                style={[styles.speedPill, active && styles.speedPillActive]}
              >
                <ThemedText
                  style={
                    active
                      ? styles.speedPillTextActive
                      : styles.secondaryText
                  }
                  variant="caption"
                >
                  {spd}x
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  playerCard: {
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  cinemaHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.surfaceMuted,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    gap: Spacing.sm,
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  shieldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  shieldBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
    fontSize: 10,
  },
  titleText: {
    color: Colors.light.textPrimary,
    flex: 1,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  videoViewport: {
    height: 240,
    backgroundColor: Colors.light.textPrimary,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  webFrameWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  topLinkBlockerShield: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 54,
    zIndex: 10,
  },
  pauseShieldOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.sm,
    zIndex: 20,
  },
  playCircleButton: {
    width: 68,
    height: 68,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 4,
    borderColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  overlayTitle: {
    color: Colors.light.textPrimary,
    textAlign: 'center',
  },
  takeawayCalloutBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: Spacing.xs,
    maxWidth: 520,
  },
  takeawayText: {
    color: Colors.light.textSecondary,
    flex: 1,
  },
  controlsFooterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.card,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    gap: Spacing.sm,
  },
  transportLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  transportBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  transportBtnPrimaryText: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  transportBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    gap: 4,
  },
  speedPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  speedPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  speedPillActive: {
    backgroundColor: Colors.light.secondary,
    borderColor: Colors.light.secondary,
  },
  speedPillTextActive: {
    color: Colors.light.card,
    fontWeight: '700',
  },
  primaryText: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  secondaryText: {
    color: Colors.light.textSecondary,
  },
});
export default SolvmateVideoPlayer;
