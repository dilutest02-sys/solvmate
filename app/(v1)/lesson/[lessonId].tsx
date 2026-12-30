// File: app/(v1)/lesson/[lessonId].tsx
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { LessonPlayerView } from '@/components/student-courses/LessonPlayerView';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function LessonPlayerScreen() {
  const { principal } = useAuth();
  const params = useLocalSearchParams<{ lessonId?: string | string[] }>();
  const rawLessonId = Array.isArray(params.lessonId) ? params.lessonId[0] : params.lessonId;
  const lessonId = rawLessonId?.trim() ?? '';
  const isActiveStudent = principal?.kind === 'student' && principal.student.status === 'active';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isActiveStudent && lessonId ? (
          <LessonPlayerView key={`${principal.userId}:${lessonId}`} lessonId={lessonId} />
        ) : (
          <Card style={styles.restrictedCard}>
            <Ionicons name="lock-closed-outline" size={28} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader">Lesson access required</ThemedText>
            <ThemedText variant="body" style={styles.subdued}>
              Only active students can open published lessons.
            </ThemedText>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.background },
  scrollContent: {
    padding: Spacing.lg,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  restrictedCard: {
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  subdued: { color: Colors.light.textSecondary, textAlign: 'center' },
});
