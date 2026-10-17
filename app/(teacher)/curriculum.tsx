import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function TeacherCurriculumScreen() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Shared Curriculum Builder
          </ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Author Subjects, Chapters, Concept Lessons, and content blocks.
          </ThemedText>
        </View>

        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Curriculum Management</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            Build your 3-level curriculum and unlock chapters/concepts for individual students or classes.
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
