// File: app/(v1)/course/[courseId].tsx
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { CourseMiniAppView } from '@/components/student-courses/CourseMiniAppView';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export default function CourseMiniAppScreen() {
  const { principal } = useAuth();
  const params = useLocalSearchParams<{ courseId?: string | string[] }>();
  const rawCourseId = Array.isArray(params.courseId) ? params.courseId[0] : params.courseId;
  const courseId = rawCourseId?.trim() ?? '';
  const isActiveStudent = principal?.kind === 'student' && principal.student.status === 'active';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isActiveStudent && courseId ? (
          <CourseMiniAppView key={`${principal.userId}:${courseId}`} courseId={courseId} />
        ) : (
          <Card style={styles.restrictedCard}>
            <Ionicons name="lock-closed-outline" size={28} color={Colors.light.textSubdued} />
            <ThemedText variant="sectionHeader">Course access required</ThemedText>
            <ThemedText variant="body" style={styles.subdued}>
              Only active students can open assigned courses.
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
