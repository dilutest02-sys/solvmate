import { useAuth as useClerkAuth } from '@clerk/expo';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Spacing } from '@/constants/theme';
import { expiryFor } from '@/lib/lab-studio/expiry';
import type { LabResourceKindName } from '@/lib/lab-studio/contracts';
import {
  fetchLabAccess,
  IdentityApiError,
  submitLabArchive,
  submitLabDecision,
  submitLabRequest,
  submitLabResource,
  submitLabRevocation,
  type LabAccessResponse,
} from '@/lib/identity/api-client';

type LoadState = { data?: LabAccessResponse; error?: string; loading: boolean };

function useLabAccess() {
  const { getToken } = useClerkAuth();
  // getToken changes identity between renders; keeping it in a ref stops the
  // load effect from aborting its own request and looping forever.
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;
  const [state, setState] = useState<LoadState>({ loading: true });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    setState({ loading: true });
    void (async () => {
      try {
        const token = await getTokenRef.current();
        if (!token) throw new Error('No session');
        const data = await fetchLabAccess(token, controller.signal);
        if (current) setState({ loading: false, data });
      } catch {
        if (current) setState({ loading: false, error: 'Could not load lab access. Try again.' });
      }
    })();
    return () => { current = false; controller.abort(); };
  }, [revision]);

  return { ...state, reload: () => setRevision((value) => value + 1) };
}

function useLabAction() {
  const { getToken } = useClerkAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: (token: string) => Promise<unknown>, reload: () => void) => {
    setBusy(true);
    setError(undefined);
    try {
      const token = await getToken();
      if (!token) throw new Error('No session');
      await action(token);
      reload();
    } catch (caught) {
      setError(
        caught instanceof IdentityApiError && caught.status === 409
          ? caught.message
          : 'That did not work. Refresh and try again.'
      );
      // A conflicted button is a stale row: reload so the screen shows the
      // decision that actually landed, never an action that looks successful.
      reload();
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}

function formatKolkata(iso: string): string {
  return `${new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
  })} IST`;
}

function isFuture(iso: string): boolean {
  return new Date(iso).getTime() > Date.now();
}

const RESOURCE_KIND_LABELS: Record<LabResourceKindName, string> = {
  email_resource: 'Email resource',
  lab_environment: 'Browser lab',
};

function LoadStateView({ error, reload }: { error?: string; reload: () => void }) {
  return (
    <Card style={styles.card}>
      <ThemedText accessibilityLiveRegion="polite">{error ?? 'Loading access…'}</ThemedText>
      {error ? <Button title="Try again" variant="outline" onPress={reload} /> : null}
    </Card>
  );
}

export function OwnerLabAccess() {
  const { data, error, loading, reload } = useLabAccess();
  const action = useLabAction();
  const resourceAction = useLabAction();
  const [note, setNote] = useState('');
  const [days, setDays] = useState<1 | 7 | 31>(1);
  const [now, setNow] = useState<Date | null>(null);
  const [resourceLabel, setResourceLabel] = useState('');
  const [resourceKind, setResourceKind] = useState<LabResourceKindName>('email_resource');
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);

  // The page can stay open across midnight, so refresh the preview every minute
  // instead of freezing the expiry shown before an approval.
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, []);

  if (loading) return <LoadStateView reload={reload} />;
  if (error || !data || data.kind !== 'teacher') return <LoadStateView error={error} reload={reload} />;

  const expiryPreview = now ? formatKolkata(expiryFor(now, days).toISOString()) : null;

  return (
    <>
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Lab resources</ThemedText>
        <ThemedText variant="caption" style={styles.subdued}>
          Add the email resources and browser labs students may request. Archiving keeps history and stops access.
        </ThemedText>
        <TextInput
          style={styles.input}
          value={resourceLabel}
          onChangeText={setResourceLabel}
          placeholder="Resource name"
          placeholderTextColor={Colors.light.textSubdued}
          maxLength={120}
        />
        <View style={styles.actions}>
          {(Object.keys(RESOURCE_KIND_LABELS) as LabResourceKindName[]).map((option) => (
            <Button
              key={option}
              title={RESOURCE_KIND_LABELS[option]}
              variant={resourceKind === option ? 'primary' : 'outline'}
              onPress={() => setResourceKind(option)}
            />
          ))}
        </View>
        <Button
          title="Add resource"
          onPress={() => void resourceAction.run(async (token) => {
            await submitLabResource(token, { kind: resourceKind, label: resourceLabel });
            setResourceLabel('');
          }, reload)}
          disabled={!resourceLabel.trim() || resourceAction.busy}
          loading={resourceAction.busy}
        />
        {data.resources.length === 0 ? (
          <ThemedText variant="body">No resources have been added yet.</ThemedText>
        ) : data.resources.map((resource) => (
          <View key={resource.id} style={styles.row}>
            <ThemedText variant="bodySemiBold">{resource.label}</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              {RESOURCE_KIND_LABELS[resource.kind]} · {resource.archivedAt
                ? `Archived ${formatKolkata(resource.archivedAt)}`
                : `Added ${formatKolkata(resource.createdAt)}`}
            </ThemedText>
            {resource.archivedAt ? null : confirmArchiveId === resource.id ? (
              <View style={styles.actions}>
                <Button
                  title="Confirm archive"
                  variant="outline"
                  onPress={() => void resourceAction.run(async (token) => {
                    await submitLabArchive(token, resource.id);
                    setConfirmArchiveId(null);
                  }, reload)}
                  loading={resourceAction.busy}
                />
                <Button title="Cancel" variant="outline" onPress={() => setConfirmArchiveId(null)} />
              </View>
            ) : (
              <Button
                title="Archive"
                variant="outline"
                onPress={() => setConfirmArchiveId(resource.id)}
                disabled={resourceAction.busy}
              />
            )}
          </View>
        ))}
        {resourceAction.error ? (
          <ThemedText variant="caption" style={styles.error}>{resourceAction.error}</ThemedText>
        ) : null}
      </Card>

      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Access requests</ThemedText>
        <Button title="Refresh lab access" variant="outline" onPress={reload} disabled={action.busy} />
        <ThemedText variant="caption" style={styles.subdued}>
          Choose a duration before approving. Every grant ends at 11:59 PM IST on its last day.
        </ThemedText>
        <View style={styles.actions}>
          {([1, 7, 31] as const).map((option) => (
            <Button
              key={option}
              title={`${option}d`}
              variant={days === option ? 'primary' : 'outline'}
              onPress={() => setDays(option)}
            />
          ))}
        </View>
        <ThemedText variant="caption" style={styles.subdued} accessibilityLiveRegion="polite">
          {expiryPreview ? `Selected approvals end ${expiryPreview}.` : 'Expiry is calculated in Asia/Kolkata.'}
        </ThemedText>
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="Reason shown to the student (optional)"
          placeholderTextColor={Colors.light.textSubdued}
          maxLength={500}
          multiline
        />
        <ThemedText variant="caption" style={styles.subdued}>
          Approve uses the duration above; Deny keeps the reason for the student.
        </ThemedText>
        {data.pending.length === 0 ? (
          <ThemedText variant="body">No student is waiting for a decision.</ThemedText>
        ) : data.pending.map((request) => (
          <View key={request.id} style={styles.row}>
            <ThemedText variant="bodySemiBold">{request.studentName}</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              {request.resourceLabel} · asked {formatKolkata(request.requestedAt)}
            </ThemedText>
            {request.priorDenial ? (
              <ThemedText variant="caption" style={styles.subdued}>
                Earlier denial {formatKolkata(request.priorDenial.decidedAt)}: {request.priorDenial.note ?? 'No reason recorded.'}
              </ThemedText>
            ) : null}
            <View style={styles.actions}>
              <Button
                title={`Approve for ${days} ${days === 1 ? 'day' : 'days'}`}
                onPress={() => void action.run(
                  (token) => submitLabDecision(token, { requestId: request.id, decision: 'approve', expiresInDays: days }),
                  reload
                )}
                loading={action.busy}
              />
              <Button
                title="Deny"
                variant="outline"
                onPress={() => void action.run(
                  (token) => submitLabDecision(token, {
                    requestId: request.id,
                    decision: 'deny',
                    ...(note.trim() ? { note: note.trim() } : {}),
                  }),
                  reload
                )}
                loading={action.busy}
              />
            </View>
          </View>
        ))}
        {action.error ? <ThemedText variant="caption" style={styles.error}>{action.error}</ThemedText> : null}
      </Card>

      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Grants</ThemedText>
        {data.grants.length === 0 ? (
          <ThemedText variant="body">Grants appear here after you approve a request above.</ThemedText>
        ) : data.grants.map((grant) => (
          <View key={`${grant.studentId}-${grant.resourceId}`} style={styles.row}>
            <ThemedText variant="bodySemiBold">{grant.studentName}</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              {grant.resourceLabel} · {grant.status} until {formatKolkata(grant.expiresAt)}
            </ThemedText>
            {grant.status === 'active' ? (
              <Button
                title="Revoke"
                variant="outline"
                onPress={() => void action.run(
                  (token) => submitLabRevocation(token, {
                    studentId: grant.studentId,
                    resourceId: grant.resourceId,
                  }),
                  reload
                )}
                loading={action.busy}
              />
            ) : null}
          </View>
        ))}
      </Card>
    </>
  );
}

const REQUEST_LABELS: Record<string, string> = {
  pending: 'Waiting for the Owner',
  approved: 'Approved',
  denied: 'Denied',
  withdrawn: 'Withdrawn',
};

export function StudentLabAccess() {
  const { data, error, loading, reload } = useLabAccess();
  const action = useLabAction();

  if (loading) return <LoadStateView reload={reload} />;
  if (error || !data || data.kind !== 'student') return <LoadStateView error={error} reload={reload} />;

  const pendingResourceIds = new Set(
    data.requests.filter(request => request.status === 'pending').map(request => request.resourceId)
  );
  const latestByResource = new Map<string, (typeof data.requests)[number]>();
  for (const request of data.requests) {
    if (!latestByResource.has(request.resourceId)) latestByResource.set(request.resourceId, request);
  }

  return (
    <>
      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">Resources</ThemedText>
        {data.resources.length === 0 ? (
          <ThemedText variant="body">No lab resources have been set up yet.</ThemedText>
        ) : data.resources.map((resource) => {
          const retryAt = latestByResource.get(resource.id)?.retryAt;
          const coolingDown = retryAt ? isFuture(retryAt) : false;
          return (
            <View key={resource.id} style={styles.row}>
              <ThemedText variant="bodySemiBold">{resource.label}</ThemedText>
              {resource.expiresAt ? (
                <ThemedText variant="caption" style={styles.subdued}>
                  Access until {formatKolkata(resource.expiresAt)}
                </ThemedText>
              ) : pendingResourceIds.has(resource.id) ? (
                <ThemedText variant="caption" style={styles.subdued}>Waiting for the Owner</ThemedText>
              ) : coolingDown && retryAt ? (
                <ThemedText variant="caption" style={styles.subdued}>
                  You can ask again from {formatKolkata(retryAt)}.
                </ThemedText>
              ) : (
                <Button
                  title="Request access"
                  onPress={() => void action.run(
                    (token) => submitLabRequest(token, resource.id),
                    reload
                  )}
                  loading={action.busy}
                />
              )}
            </View>
          );
        })}
        {action.error ? <ThemedText variant="caption" style={styles.error}>{action.error}</ThemedText> : null}
      </Card>

      <Card style={styles.card}>
        <ThemedText variant="sectionHeader">My requests</ThemedText>
        <Button title="Refresh lab access" variant="outline" onPress={reload} disabled={action.busy} />
        {data.requests.length === 0 ? (
          <ThemedText variant="body">You have not asked for anything yet.</ThemedText>
        ) : data.requests.map((request) => (
          <View key={request.id} style={styles.row}>
            <ThemedText variant="bodySemiBold">{request.resourceLabel}</ThemedText>
            <ThemedText variant="caption" style={styles.subdued}>
              {REQUEST_LABELS[request.status] ?? request.status} · asked {formatKolkata(request.requestedAt)}
            </ThemedText>
            {request.decidedAt ? (
              <ThemedText variant="caption" style={styles.subdued}>
                Decision {formatKolkata(request.decidedAt)}
              </ThemedText>
            ) : null}
            {request.note ? (
              <ThemedText variant="caption" style={styles.subdued}>
                {request.status === 'denied' ? 'Reason' : 'Owner note'}: {request.note}
              </ThemedText>
            ) : null}
            {request.retryAt && isFuture(request.retryAt) ? (
              <ThemedText variant="caption" style={styles.subdued}>
                You can ask again from {formatKolkata(request.retryAt)}.
              </ThemedText>
            ) : null}
          </View>
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.sm },
  row: { gap: Spacing.xs, paddingVertical: Spacing.xs },
  subdued: { color: Colors.light.textSecondary },
  error: { color: Colors.light.error },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    padding: Spacing.sm,
    minHeight: 44,
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.card,
  },
});
