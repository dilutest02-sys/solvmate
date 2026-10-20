import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  ChapterFullStages,
  CurriculumAnalogyUnit,
  fetchChapterFullStages,
  markUnitCompleted,
} from '@/lib/api/curriculum';

const DEFAULT_CHAPTER_ID = 'chap-laws-of-motion';
const DEMO_STUDENT_ID = 'student-demo-1';

export default function AnalogiesViewerRunner() {
  const router = useRouter();
  const params = useLocalSearchParams<{ chapterId?: string }>();
  const chapterId = params.chapterId || DEFAULT_CHAPTER_ID;

  const [stagesData, setStagesData] = useState<ChapterFullStages | null>(null);
  const [analogies, setAnalogies] = useState<CurriculumAnalogyUnit[]>([]);
  const [hasAcknowledged, setHasAcknowledged] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function load() {
      try {
        const full = await fetchChapterFullStages(chapterId);
        setStagesData(full);
        if (full) {
          setAnalogies(full.stage4.analogies);
        }
      } catch (err) {
        console.warn('[AnalogiesViewer] Load error:', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [chapterId]);

  const handleCompleteAnalogies = async () => {
    setHasAcknowledged(true);
    await markUnitCompleted(
      DEMO_STUDENT_ID,
      chapterId,
      'analogy-laws-1',
      'stage_4_analogies_completed'
    );

    Alert.alert(
      'Stage 4 Complete! 🧠',
      'You have explored the cross-chapter pathway connections. Stage 5 Evidence & Reference Drill is now unlocked!',
      [
        {
          text: 'Proceed to Stage 5 Drill',
          onPress: () => router.replace('/(student)/curriculum' as any),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.secondary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {/* Header */}
      <View style={styles.topHeader}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={Colors.light.textPrimary} />
        </Pressable>

        <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
          <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
            STAGE 4 • VISUAL SYNTHESIS
          </ThemedText>
          <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary}>
            Cross-Chapter & Pathway Connections
          </ThemedText>
        </View>

        <View style={styles.noQuizBadge}>
          <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
            No Quiz · Pure Synthesis
          </ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Intro Banner */}
        <Card style={styles.bannerCard}>
          <View style={styles.bannerHeaderRow}>
            <Ionicons name="git-compare" size={24} color={Colors.light.secondary} style={{ marginRight: 8 }} />
            <ThemedText variant="sectionHeader" style={{ flex: 1 }}>
              Connecting What You Already Know
            </ThemedText>
          </View>
          <ThemedText variant="body" color={Colors.light.textSecondary} style={{ marginTop: 4, lineHeight: 22 }}>
            Physics concepts are not isolated silos. Below are direct physical parallels linking Laws of Motion to fluid flow, electrical circuits, and rotational mechanics.
          </ThemedText>
        </Card>

        {/* Analogy Cards */}
        <View style={styles.analogyList}>
          {analogies.map((item, idx) => (
            <Card key={item.id} style={styles.analogyCard}>
              <View style={styles.connectedChapterTag}>
                <Ionicons name="link-outline" size={14} color={Colors.light.secondary} style={{ marginRight: 4 }} />
                <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                  Connected Topic: {item.connected_chapter_title}
                </ThemedText>
              </View>

              <ThemedText variant="sectionHeader" style={{ marginTop: Spacing.xs }}>
                {idx + 1}. {item.title}
              </ThemedText>

              {/* Side-by-Side Synthesis Box */}
              <View style={styles.sideBySideContainer}>
                <View style={styles.columnBox}>
                  <ThemedText variant="caption" color={Colors.light.primary} style={{ fontWeight: '700' }}>
                    MECHANICS (LAWS OF MOTION)
                  </ThemedText>
                  <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4 }}>
                    • Mass (m) resists changes in velocity (Inertia){'\n'}
                    • Force (F = ma) drives acceleration{'\n'}
                    • Friction dissipates mechanical energy
                  </ThemedText>
                </View>

                <View style={styles.columnDivider} />

                <View style={styles.columnBox}>
                  <ThemedText variant="caption" color={Colors.light.secondary} style={{ fontWeight: '700' }}>
                    {item.connected_chapter_title.toUpperCase()}
                  </ThemedText>
                  <ThemedText variant="body" color={Colors.light.textPrimary} style={{ marginTop: 4 }}>
                    • Inductance (L) resists changes in current{'\n'}
                    • Voltage (V) drives charge acceleration{'\n'}
                    • Resistance (R) dissipates electrical energy
                  </ThemedText>
                </View>
              </View>

              <View style={styles.markdownContentBox}>
                <ThemedText variant="body" color={Colors.light.textPrimary} style={{ lineHeight: 24 }}>
                  {item.content_markdown}
                </ThemedText>
              </View>
            </Card>
          ))}
        </View>

        {/* Completion Action */}
        <Button
          title={hasAcknowledged ? 'Ideas Connected ✓' : 'I Connected These Ideas ✓'}
          variant="primary"
          size="lg"
          onPress={handleCompleteAnalogies}
          style={{ marginTop: Spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.card,
  },
  backButton: {
    padding: Spacing.xs,
  },
  noQuizBadge: {
    backgroundColor: Colors.light.secondaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  bannerCard: {
    padding: Spacing.md,
    backgroundColor: Colors.light.secondaryLight,
    borderColor: Colors.light.border,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  bannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analogyList: {
    gap: Spacing.lg,
  },
  analogyCard: {
    padding: Spacing.md,
  },
  connectedChapterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.secondaryLight,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  sideBySideContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  columnBox: {
    flex: 1,
  },
  columnDivider: {
    width: 1,
    backgroundColor: Colors.light.border,
    marginHorizontal: Spacing.sm,
  },
  markdownContentBox: {
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
});
