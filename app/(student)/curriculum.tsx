import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function StudentCurriculumScreen() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Curriculum Roadmap
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Shared learning path: Subjects → Chapters → Concept Lessons.
          </ThemedText>
        </View>

        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Shared Learning Path</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Concept lessons, study notes, videos, and cumulative integration quizzes unlocked by your teacher.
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
