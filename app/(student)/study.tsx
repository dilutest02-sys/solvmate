import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function StudentStudyScreen() {
  const { profile } = useAuth();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Study Dashboard
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Welcome back, {profile?.full_name || 'Student'}!
          </ThemedText>
        </View>

        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Assigned Practice & Decks</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Your teacher-assigned study decks and concept practice sessions will appear here.
          </ThemedText>
        </Card>

        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Daily Goal</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Current Streak: {profile?.streak_count ?? 0} days active.
          </ThemedText>
        </Card>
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
    gap: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  card: {
    gap: Spacing.sm,
  },
});
