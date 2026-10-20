import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import {
  fetchTeacherStudents,
  TeacherStudentProfile,
} from '@/lib/api/teacher-students';

export default function TeacherStudentsScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [students, setStudents] = useState<TeacherStudentProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchTeacherStudents(profile?.id);
        if (isMounted) {
          setStudents(data);
        }
      } catch (err) {
        console.warn('Error loading teacher students:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [profile?.id]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View>
                <ThemedText variant="screenTitle" style={styles.title}>
                  Student Roster
                </ThemedText>
                <ThemedText variant="body" color={Colors.light.textSecondary}>
                  Welcome, {profile?.full_name || 'Teacher'}! Inspect demonstrated learning & export parent reports.
                </ThemedText>
              </View>
            </View>

            <View style={styles.statsBanner}>
              <View style={styles.statBox}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Assigned Students
                </ThemedText>
                <ThemedText variant="sectionHeader" color={Colors.light.primary}>
                  {students.length}
                </ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Target Focus
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.secondary}>
                  NEET / JEE 2026
                </ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  Verification
                </ThemedText>
                <ThemedText variant="bodySemiBold" color={Colors.light.success}>
                  Demonstrated ✓
                </ThemedText>
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.studentCard}>
            <View style={styles.studentHeader}>
              <View style={styles.avatarCircle}>
                <ThemedText variant="sectionHeader" color={Colors.light.primary}>
                  {item.full_name.charAt(0)}
                </ThemedText>
              </View>
              <View style={styles.studentInfo}>
                <View style={styles.nameRow}>
                  <ThemedText variant="bodySemiBold">{item.full_name}</ThemedText>
                  <View style={styles.streakBadge}>
                    <Ionicons name="flame" size={14} color={Colors.light.warning} />
                    <ThemedText variant="caption" color={Colors.light.warning}>
                      {item.streak_count}d streak
                    </ThemedText>
                  </View>
                </View>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {item.email} • {item.target_exam}
                </ThemedText>
              </View>
            </View>

            <View style={styles.cardActions}>
              <Button
                title="📊 View Mastery Analytics & Report"
                variant="primary"
                size="md"
                onPress={() =>
                  router.push(`/(teacher)/students/${item.id}/analytics` as any)
                }
              />
            </View>
          </Card>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={Colors.light.primary} />
              <ThemedText variant="body" color={Colors.light.textSecondary}>
                Loading students...
              </ThemedText>
            </View>
          ) : (
            <Card style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={40} color={Colors.light.textSubdued} />
              <ThemedText variant="bodySemiBold">No linked students found</ThemedText>
              <ThemedText variant="caption" color={Colors.light.textSecondary}>
                Students linked to your teacher account will appear here.
              </ThemedText>
            </Card>
          )
        }
      />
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
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: Colors.light.primary,
  },
  statsBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.light.card,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.light.border,
  },
  studentCard: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studentInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.warningBg,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  cardActions: {
    marginTop: Spacing.xs,
  },
  emptyContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
});
