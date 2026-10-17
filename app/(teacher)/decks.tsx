import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function TeacherDecksScreen() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Decks & Importer
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Create assessment decks and bulk-import questions via the V1/V2 pipe parser.
          </ThemedText>
        </View>

        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Question Decks</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Manage assigned decks, single-concept lesson practice, cumulative quizzes, and chapter exams.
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
