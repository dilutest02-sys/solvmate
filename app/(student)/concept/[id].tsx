import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';

export default function ConceptRemediationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Button
          title="Back to Study"
          variant="ghost"
          iconName="arrow-back"
          onPress={() => router.back()}
          style={styles.backBtn}
        />

        <View style={styles.header}>
          <ThemedText variant="screenTitle" style={styles.title}>
            Concept Remediation
          </ThemedText>
          <ThemedText variant="caption" color={Colors.light.textSubdued}>
            Concept ID: {id}
          </ThemedText>
        </View>

        <Card style={styles.card}>
          <ThemedText variant="sectionHeader">Focused Practice & Notes</ThemedText>
          <ThemedText variant="body" color={Colors.light.textSecondary}>
            This screen is triggered when clicking remediation buttons from the diagnostic flow to reinforce a weak concept.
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
  backBtn: {
    alignSelf: 'flex-start',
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
