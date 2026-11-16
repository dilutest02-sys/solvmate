import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import type { DemoRole } from '@/lib/development/demo-entry';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';

const PERSONAS: readonly { role: DemoRole; label: string }[] = [
  { role: 'teacher', label: 'Owner' }, { role: 'student', label: 'Student' },
  { role: 'parent', label: 'Parent' },
];

export function DevelopmentTestingShell({ children }: { children: React.ReactNode }) {
  const { isDemoMode, canEnterDevelopmentPreview, profile, identityPhase,
    enableDemoRole, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const operation = useRef(0);
  const opener = useRef<React.ElementRef<typeof View>>(null);
  const closeButton = useRef<React.ElementRef<typeof View>>(null);
  const visible = typeof __DEV__ !== 'undefined' && __DEV__ && canEnterDevelopmentPreview;
  const persona = PERSONAS.find(item => item.role === profile?.role)?.label ??
    (profile?.role === 'admin' ? 'Owner' : 'Signed out');

  useEffect(() => {
    operation.current += 1;
    setOpen(false); setPending(null); setError(null);
    return () => { operation.current += 1; };
  }, [isDemoMode, profile?.id, identityPhase, canEnterDevelopmentPreview]);

  function close() {
    operation.current += 1;
    setOpen(false); setPending(null); setError(null);
    // RN web's Modal traps focus; restore to the opener after it unmounts.
    setTimeout(() => opener.current?.focus(), 0);
  }
  async function run(label: string, action: () => Promise<void>) {
    if (!visible || pending) return;
    const version = ++operation.current;
    setPending(label); setError(null);
    try {
      await action();
      if (version === operation.current) close();
    } catch {
      if (version === operation.current) {
        setError('Could not change preview. Check local storage and try again. Finish signing out of any real account first.');
      }
    } finally {
      if (version === operation.current) setPending(null);
    }
  }

  return (
    <View style={styles.shell}>
      {visible ? (
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.bar}>
          <View style={styles.barRow}>
            <View style={styles.barText}>
              <ThemedText variant="caption" color={Colors.light.warning}>
                {isDemoMode ? 'TEST DATA' : 'Development preview'}
              </ThemedText>
              <ThemedText variant="caption">{isDemoMode ? `${persona} preview` : 'Signed out'}</ThemedText>
            </View>
            <Pressable ref={opener} accessibilityRole="button" accessibilityLabel="Open development testing"
              onPress={() => { setError(null); setOpen(true); }} style={styles.control}>
              <ThemedText variant="bodySemiBold" color={Colors.light.primary}>Testing</ThemedText>
            </Pressable>
          </View>
        </SafeAreaView>
      ) : null}
      <View style={styles.content}>{children}</View>
      {visible ? (
        <Modal visible={open} transparent animationType="none" onRequestClose={close}
          onShow={() => closeButton.current?.focus()}>
          <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.overlay}>
            <View style={styles.panel} accessibilityViewIsModal>
              <ScrollView contentContainerStyle={styles.panelContent} keyboardShouldPersistTaps="handled">
                <ThemedText variant="sectionHeader" accessibilityRole="header">Development testing</ThemedText>
                <ThemedText variant="body">Development preview · {isDemoMode ? `${persona} preview` : 'Signed out'}</ThemedText>
                <ThemedText variant="caption" color={Colors.light.textSecondary}>
                  {isDemoMode ? 'TEST DATA — Existing legacy sample. ' : ''}
                  Preview screens are unfinished examples, not production results. Use disposable development services for legacy integrations.
                </ThemedText>
                {error ? <ThemedText variant="body" color={Colors.light.error} accessibilityRole="alert">{error}</ThemedText> : null}
                {PERSONAS.map(item => (
                  <Button key={item.role} title={`Preview ${item.label}`} variant="outline"
                    disabled={pending !== null} loading={pending === item.label}
                    onPress={() => void run(item.label, () => enableDemoRole(item.role))} />
                ))}
                {isDemoMode && persona === 'Owner' ? (
                  <>
                    <Button title="Open legacy demo reset settings" variant="outline" disabled={pending !== null}
                      onPress={() => { if (!visible || pending) return; close(); router.push('/(teacher)/settings'); }} />
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      The existing confirmation clears selected local progress only. It does not reset all samples or cloud data.
                    </ThemedText>
                  </>
                ) : null}
                {isDemoMode ? <Button title="Return to sign-in" variant="ghost" disabled={pending !== null}
                  loading={pending === 'sign-out'} onPress={() => void run('sign-out', signOut)} /> : null}
                <Pressable ref={closeButton} accessibilityRole="button" accessibilityLabel="Close development testing"
                  onPress={close} style={styles.control}>
                  <ThemedText variant="bodySemiBold" color={Colors.light.primary}>Close</ThemedText>
                </Pressable>
              </ScrollView>
            </View>
          </SafeAreaView>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 }, content: { flex: 1 },
  bar: { backgroundColor: Colors.light.warningBg, borderBottomWidth: 1, borderColor: Colors.light.border },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md },
  barText: { flex: 1, paddingVertical: Spacing.xs },
  control: { minHeight: 44, paddingHorizontal: Spacing.md, justifyContent: 'center', alignItems: 'center',
    borderRadius: Radii.sm, borderWidth: 1, borderColor: Colors.light.borderStrong },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.md,
    backgroundColor: `${Colors.light.textPrimary}66` },
  panel: { width: '100%', maxWidth: 480, maxHeight: '100%', backgroundColor: Colors.light.card,
    borderRadius: Radii.lg, borderWidth: 1, borderColor: Colors.light.border },
  panelContent: { padding: Spacing.lg, gap: Spacing.md },
});
