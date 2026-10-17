import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { STARTER_V01_DECK } from '@/constants/starter-v01-deck';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

interface AssignedDeckItem {
  id: string;
  deck_id: string;
  assigned_at: string;
  decks: {
    id: string;
    title: string;
    description: string | null;
    deck_type: string;
  } | null;
}

export default function StudentStudyDashboard() {
  const router = useRouter();
  const { user, profile, isDemoMode } = useAuth();

  const [assignedDecks, setAssignedDecks] = useState<AssignedDeckItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAssignedDecks = async () => {
    if (isDemoMode || !user?.id) {
      setAssignedDecks([]);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('student_assigned_decks')
        .select('id, deck_id, assigned_at, decks (id, title, description, deck_type)')
        .eq('student_id', user.id);

      if (!error && data) {
        setAssignedDecks(data as unknown as AssignedDeckItem[]);
      }
    } catch (err) {
      console.warn('[StudyDashboard] Error loading assigned decks:', err);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchAssignedDecks().finally(() => setLoading(false));
  }, [user?.id, isDemoMode]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAssignedDecks();
    setRefreshing(false);
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.light.primary}
          />
        }
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Study Dashboard
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Welcome back, {profile?.full_name || 'Student'}! Ready for active recall?
          </ThemedText>
        </View>

        {/* Streak & Daily Status */}
        <Card style={styles.streakBanner}>
          <View style={styles.streakInfo}>
            <ThemedText variant="caption" color={Colors.light.primary} style={styles.streakLabel}>
              DAILY STREAK
            </ThemedText>
            <ThemedText variant="sectionHeader" color={Colors.light.textPrimary}>
              {profile?.streak_count ?? 0} Day Streak 🔥
            </ThemedText>
          </View>
          <View style={styles.streakBadge}>
            <ThemedText variant="caption" color={Colors.light.secondary}>
              v0.1 Playable Slice
            </ThemedText>
          </View>
        </Card>

        {/* Featured Starter Deck (Playable Vertical Slice) */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Featured Practice Deck</ThemedText>
          <View style={styles.readyPill}>
            <ThemedText variant="caption" color={Colors.light.success}>
              Ready to Play
            </ThemedText>
          </View>
        </View>

        <Card style={styles.starterDeckCard}>
          <View style={styles.deckMetaRow}>
            <View style={styles.subjectTag}>
              <ThemedText variant="caption" color={Colors.light.primary}>
                {STARTER_V01_DECK.subject}
              </ThemedText>
            </View>
            <ThemedText variant="caption" color={Colors.light.textSubdued}>
              {STARTER_V01_DECK.totalQuestions} Questions · Levels L1–L3
            </ThemedText>
          </View>

          <ThemedText variant="sectionHeader" style={styles.deckTitle}>
            {STARTER_V01_DECK.title}
          </ThemedText>

          <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.deckDesc}>
            {STARTER_V01_DECK.description}
          </ThemedText>

          <Button
            title="Start Study Session"
            variant="primary"
            iconName="play-circle-outline"
            onPress={() => router.push('/(student)/study/session')}
            style={styles.startBtn}
          />
        </Card>

        {/* Assigned Decks from Teacher / Database */}
        <View style={styles.sectionHeaderRow}>
          <ThemedText variant="sectionHeader">Teacher Assigned Decks</ThemedText>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color={Colors.light.primary} style={styles.loader} />
        ) : assignedDecks.length > 0 ? (
          assignedDecks.map((item) => (
            <Card key={item.id} style={styles.assignedCard}>
              <ThemedText variant="sectionHeader">
                {item.decks?.title || 'Assigned Deck'}
              </ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Type: {item.decks?.deck_type || 'Custom'} · Assigned{' '}
                {new Date(item.assigned_at).toLocaleDateString()}
              </ThemedText>
              {item.decks?.description && (
                <ThemedText variant="body" color={Colors.light.textSecondary}>
                  {item.decks.description}
                </ThemedText>
              )}
              <Button
                title="Open Assigned Deck"
                variant="outline"
                size="sm"
                onPress={() => router.push('/(student)/study/session')}
                style={styles.openBtn}
              />
            </Card>
          ))
        ) : (
          <Card style={styles.emptyCard}>
            <ThemedText variant="body" color={Colors.light.textSecondary} style={styles.emptyText}>
              No extra teacher-assigned decks yet. Complete the Featured Practice Deck above to verify your core knowledge!
            </ThemedText>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  container: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    marginBottom: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  streakBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.primaryLight,
    borderColor: `${Colors.light.primary}33`,
  },
  streakInfo: {
    gap: 2,
  },
  streakLabel: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  streakBadge: {
    backgroundColor: Colors.light.card,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  readyPill: {
    backgroundColor: Colors.light.successBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: `${Colors.light.success}33`,
  },
  starterDeckCard: {
    gap: Spacing.sm,
    borderColor: Colors.light.primary,
    borderWidth: 1.5,
  },
  deckMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subjectTag: {
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.sm,
  },
  deckTitle: {
    color: Colors.light.textPrimary,
  },
  deckDesc: {
    lineHeight: 22,
  },
  startBtn: {
    marginTop: Spacing.xs,
  },
  assignedCard: {
    gap: Spacing.xs,
  },
  openBtn: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  loader: {
    marginVertical: Spacing.md,
  },
  emptyCard: {
    backgroundColor: Colors.light.surfaceMuted,
    borderColor: Colors.light.border,
  },
  emptyText: {
    fontStyle: 'italic',
  },
});
