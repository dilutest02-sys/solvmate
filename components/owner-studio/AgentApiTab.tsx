import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useAuth as useClerkAuth } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Radii, Spacing, Typography } from '@/constants/theme';
import {
  createOwnerApiKey,
  listOwnerApiKeys,
  revokeOwnerApiKey,
} from '@/lib/agent-api/api-client';
import type { OwnerApiKeySummary } from '@/lib/agent-api/contracts';
import { IdentityApiError } from '@/lib/identity/errors';

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'Never used';
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' IST';
}

const ENDPOINT_GUIDE = [
  'Authorization: Bearer sk_solv_<your-key>',
  'GET    /api/agent/courses',
  'POST   /api/agent/courses',
  'GET    /api/agent/courses/:courseId',
  'PATCH  /api/agent/courses/:courseId',
  'POST   /api/agent/courses/:courseId/modules',
  'DELETE /api/agent/courses/:courseId/modules',
  'POST   /api/agent/courses/:courseId/lessons',
  'DELETE /api/agent/courses/:courseId/lessons',
].join('\n');

export function AgentApiTab() {
  const { getToken } = useClerkAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [keys, setKeys] = useState<OwnerApiKeySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [creating, setCreating] = useState(false);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [revokeTarget, setRevokeTarget] = useState<OwnerApiKeySummary | null>(null);
  const [revoking, setRevoking] = useState(false);

  const loadKeys = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const { keys: rows } = await listOwnerApiKeys(token);
      setKeys(rows);
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not load API keys.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadKeys();
  }, [loadKeys]);

  const handleCreate = async () => {
    const trimmed = label.trim();
    if (!trimmed) {
      setErrorMessage('Enter a short label for this API key.');
      return;
    }
    setCreating(true);
    setErrorMessage(null);
    setNotice(null);
    setCopied(false);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      const result = await createOwnerApiKey(token, { label: trimmed });
      setRevealedSecret(result.secretKey);
      setKeys((prev) => [result.key, ...prev]);
      setLabel('');
      setNotice(`Generated API key "${result.key.label}".`);
    } catch (caught) {
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not generate API key.'
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCopySecret = async () => {
    if (!revealedSecret || Platform.OS !== 'web') return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(revealedSecret);
        setCopied(true);
      } else {
        setErrorMessage('Clipboard is unavailable in this browser. Copy the key manually.');
      }
    } catch {
      setErrorMessage('Could not copy automatically. Copy the key manually.');
    }
  };

  const handleConfirmRevoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    setErrorMessage(null);
    setNotice(null);
    try {
      const token = await getTokenRef.current();
      if (!token) throw new Error('No session');
      await revokeOwnerApiKey(token, revokeTarget.id);
      setNotice(`Revoked "${revokeTarget.label}".`);
      setRevokeTarget(null);
      await loadKeys();
    } catch (caught) {
      setRevokeTarget(null);
      setErrorMessage(
        caught instanceof IdentityApiError ? caught.message : 'Could not revoke API key.'
      );
    } finally {
      setRevoking(false);
    }
  };

  return (
    <View style={styles.container}>
      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={Colors.light.error} />
          <ThemedText variant="caption" style={styles.errorText}>
            {errorMessage}
          </ThemedText>
        </View>
      ) : null}

      {notice ? (
        <View style={styles.successBanner}>
          <Ionicons name="checkmark-circle" size={18} color={Colors.light.success} />
          <ThemedText variant="caption" style={styles.successText}>
            {notice}
          </ThemedText>
        </View>
      ) : null}

      {revealedSecret ? (
        <Card style={styles.secretCard}>
          <View style={styles.secretHeader}>
            <Ionicons name="key" size={20} color={Colors.light.warning} />
            <ThemedText variant="bodySemiBold" style={styles.secretTitle}>
              Shown once — store it safely in your local environment
            </ThemedText>
          </View>
          <View style={styles.secretBox}>
            <ThemedText variant="caption" selectable style={styles.monoText}>
              {revealedSecret}
            </ThemedText>
          </View>
          <View style={styles.rowWrap}>
            {Platform.OS === 'web' ? (
              <Button
                title={copied ? 'Copied' : 'Copy Key'}
                variant="primary"
                size="sm"
                iconName={copied ? 'checkmark-outline' : 'copy-outline'}
                onPress={() => void handleCopySecret()}
              />
            ) : null}
            <Button
              title="Done / Hide"
              variant="outline"
              size="sm"
              onPress={() => {
                setRevealedSecret(null);
                setCopied(false);
              }}
            />
          </View>
        </Card>
      ) : null}

      {/* Create Key Card */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Create agent API key</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Scoped exclusively to course, module, and lesson publishing. Cannot read student PII,
          activate accounts, or access the legacy resource vault.
        </ThemedText>
        <View style={styles.createRow}>
          <TextInput
            style={[styles.input, styles.createInput]}
            value={label}
            onChangeText={setLabel}
            placeholder="e.g., AntiGravity Local Agent"
            placeholderTextColor={Colors.light.textSubdued}
            maxLength={80}
          />
          <Button
            title={creating ? 'Generating…' : 'Generate API Key'}
            variant="primary"
            loading={creating}
            disabled={!label.trim() || creating}
            onPress={() => void handleCreate()}
          />
        </View>
      </Card>

      {/* Active & Revoked Keys List */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">API keys</ThemedText>
        {loading ? (
          <View style={styles.centerRow}>
            <ActivityIndicator color={Colors.light.primary} />
            <ThemedText variant="caption" style={styles.subdued}>
              Loading keys…
            </ThemedText>
          </View>
        ) : keys.length === 0 ? (
          <ThemedText variant="caption" style={styles.subdued}>
            No agent API keys generated yet.
          </ThemedText>
        ) : (
          keys.map((key) => {
            const revoked = Boolean(key.revokedAt);
            return (
              <View key={key.id} style={styles.keyRow}>
                <View style={styles.keyMeta}>
                  <View style={styles.keyTitleRow}>
                    <ThemedText variant="bodySemiBold">{key.label}</ThemedText>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor: revoked
                            ? Colors.light.surfaceMuted
                            : Colors.light.successBg,
                        },
                      ]}
                    >
                      <ThemedText
                        variant="caption"
                        style={{
                          color: revoked ? Colors.light.textSubdued : Colors.light.success,
                          fontWeight: '700',
                        }}
                      >
                        {revoked ? 'Revoked' : 'Active'}
                      </ThemedText>
                    </View>
                  </View>
                  <ThemedText variant="caption" style={styles.monoSubdued}>
                    {key.keyPrefix}…
                  </ThemedText>
                  <ThemedText variant="caption" style={styles.subdued}>
                    Created {formatTimestamp(key.createdAt)} · Last used:{' '}
                    {formatTimestamp(key.lastUsedAt)}
                  </ThemedText>
                </View>
                {!revoked ? (
                  <Button
                    title="Revoke"
                    variant="outline"
                    size="sm"
                    onPress={() => setRevokeTarget(key)}
                  />
                ) : null}
              </View>
            );
          })
        )}
      </Card>

      {/* Quick Agent Connection Guide */}
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Quick agent connection guide</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Send your key in the Authorization header to publish courses, modules, and HTML5 lessons:
        </ThemedText>
        <View style={styles.codeBlock}>
          <ThemedText variant="caption" selectable style={styles.monoText}>
            {ENDPOINT_GUIDE}
          </ThemedText>
        </View>
      </Card>

      <ConfirmDialog
        visible={revokeTarget !== null}
        title={revokeTarget ? `Revoke "${revokeTarget.label}"?` : 'Revoke API key?'}
        description="Any local agent using this key will immediately receive 401 Unauthorized. This cannot be undone."
        confirmLabel="Revoke Key"
        destructive
        loading={revoking}
        onCancel={() => setRevokeTarget(null)}
        onConfirm={() => void handleConfirmRevoke()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  card: { gap: Spacing.md },
  subdued: { color: Colors.light.textSecondary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.errorBg,
  },
  errorText: { color: Colors.light.error, flex: 1 },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.successBg,
  },
  successText: { color: Colors.light.success, flex: 1 },
  secretCard: {
    gap: Spacing.sm,
    borderColor: Colors.light.warning,
    backgroundColor: Colors.light.warningBg,
  },
  secretHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  secretTitle: { color: Colors.light.warning, flex: 1 },
  secretBox: {
    padding: Spacing.md,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    backgroundColor: Colors.light.card,
  },
  monoText: { fontFamily: 'monospace', color: Colors.light.textPrimary, lineHeight: 20 },
  monoSubdued: { fontFamily: 'monospace', color: Colors.light.textSubdued },
  createRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.sm },
  createInput: { flex: 1, minWidth: 200 },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 44,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.card,
    ...Typography.body,
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  centerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.md },
  keyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    paddingTop: Spacing.sm,
  },
  keyMeta: { flex: 1, minWidth: 200, gap: 2 },
  keyTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.sm },
  statusPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  codeBlock: {
    padding: Spacing.md,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.surfaceMuted,
  },
});
