import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { OwnerLabAccess } from '@/components/lab/LabAccess';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { AgentApiTab } from './AgentApiTab';
import { CourseEditorView } from './CourseEditorView';
import { CourseListView } from './CourseListView';
import { StudentsAccessTab } from './StudentsAccessTab';

type StudioTab = 'courses' | 'students' | 'agent';

export function OwnerStudioShell() {
  const { principal, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<StudioTab>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showLegacyVault, setShowLegacyVault] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const ownerEmail = principal?.kind === 'teacher' ? principal.email : '';

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setSignOutError(null);
    setIsSigningOut(true);
    try {
      await signOut();
    } catch {
      setSignOutError('Could not sign out right now. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleSwitchTab = (tab: StudioTab) => {
    setActiveTab(tab);
    if (tab !== 'courses') {
      setSelectedCourseId(null);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.headerCard}>
        <View style={styles.headerTopRow}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="school-outline" size={22} color={Colors.light.primary} />
            </View>
            <View style={styles.brandTextWrap}>
              <View style={styles.titleBadgeRow}>
                <ThemedText variant="screenTitle" style={styles.brandTitle}>
                  Solvmate Studio
                </ThemedText>
                <View style={styles.ownerBadge}>
                  <ThemedText variant="caption" style={styles.ownerBadgeText}>
                    OWNER
                  </ThemedText>
                </View>
              </View>
              {ownerEmail ? (
                <ThemedText variant="caption" style={styles.subdued} numberOfLines={1}>
                  {ownerEmail}
                </ThemedText>
              ) : null}
            </View>
          </View>

          <View style={styles.headerActions}>
            <Button
              title="Refresh"
              variant="outline"
              size="sm"
              iconName="refresh-outline"
              onPress={() => setRefreshKey((value) => value + 1)}
            />
            <Button
              title={isSigningOut ? 'Signing out…' : 'Sign out'}
              variant="ghost"
              size="sm"
              loading={isSigningOut}
              disabled={isSigningOut}
              onPress={() => void handleSignOut()}
            />
          </View>
        </View>

        {signOutError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={Colors.light.error} />
            <ThemedText variant="caption" style={styles.errorText}>
              {signOutError}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.tabBar} accessibilityRole="tablist">
          {([
            { id: 'courses', label: 'Courses', icon: 'library-outline' },
            { id: 'students', label: 'Students & Access', icon: 'people-outline' },
            { id: 'agent', label: 'AI Agent API', icon: 'key-outline' },
          ] as const).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => handleSwitchTab(tab.id)}
                style={[styles.tabButton, active && styles.tabButtonActive]}
              >
                <Ionicons
                  name={tab.icon}
                  size={16}
                  color={active ? Colors.light.primary : Colors.light.textSecondary}
                />
                <ThemedText
                  variant="bodySemiBold"
                  style={active ? styles.tabLabelActive : styles.tabLabel}
                >
                  {tab.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {activeTab === 'courses' ? (
        selectedCourseId ? (
          <CourseEditorView
            key={`${selectedCourseId}:${refreshKey}`}
            courseId={selectedCourseId}
            onBack={() => setSelectedCourseId(null)}
          />
        ) : (
          <CourseListView
            key={refreshKey}
            onSelectCourse={(courseId) => setSelectedCourseId(courseId)}
          />
        )
      ) : activeTab === 'students' ? (
        <StudentsAccessTab key={refreshKey} />
      ) : (
        <AgentApiTab key={refreshKey} />
      )}

      <View style={styles.vaultFooter}>
        <Button
          title={showLegacyVault ? 'Hide legacy resource vault' : 'Show legacy resource vault'}
          variant="ghost"
          size="sm"
          iconName={showLegacyVault ? 'chevron-up-outline' : 'chevron-down-outline'}
          onPress={() => setShowLegacyVault((value) => !value)}
        />
        {showLegacyVault ? (
          <View style={styles.vaultContent}>
            <OwnerLabAccess />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  headerCard: {
    gap: Spacing.md,
  },
  headerTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primaryLight,
  },
  brandTextWrap: {
    gap: 2,
    flexShrink: 1,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  brandTitle: {
    color: Colors.light.primary,
  },
  ownerBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondaryLight,
  },
  ownerBadgeText: {
    color: Colors.light.secondary,
    fontWeight: '700',
  },
  subdued: {
    color: Colors.light.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: {
    color: Colors.light.error,
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    gap: Spacing.xs,
    padding: Spacing.xs,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.sm,
  },
  tabButtonActive: {
    backgroundColor: Colors.light.card,
  },
  tabLabel: {
    color: Colors.light.textSecondary,
  },
  tabLabelActive: {
    color: Colors.light.primary,
  },
  vaultFooter: {
    marginTop: Spacing.sm,
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  vaultContent: {
    width: '100%',
    gap: Spacing.md,
  },
});
