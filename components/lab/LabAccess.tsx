import { useAuth as useClerkAuth } from '@clerk/expo';
import { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { Colors, Spacing } from '@/constants/theme';
import { expiryFor } from '@/lib/lab-studio/expiry';
import type { LabResourceKindName } from '@/lib/lab-studio/contracts';
import { IdentityApiError } from '@/lib/identity/errors';
import {
  fetchLabAccess,
  submitLabArchive,
  submitLabCloseSession,
  submitLabDecision,
  submitLabDelivery,
  submitLabOpenSession,
  submitLabRequest,
  submitLabResource,
  submitLabRevocation,
  type LabAccessResponse,
} from '@/lib/lab-studio/api-client';
import type {
  LabDeliveryInput,
  LabOpenSession,
  LabOwnerResourceSummary,
} from '@/lib/lab-studio/contracts';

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

  const run = async <T,>(action: (token: string) => Promise<T>, reload: () => void): Promise<T | undefined> => {
    setBusy(true);
    setError(undefined);
    try {
      const token = await getToken();
      if (!token) throw new Error('No session');
      const result = await action(token);
      reload();
      return result;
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

function DeliveryForm({
  resource,
  busy,
  onCancel,
  onSave,
}: {
  resource: LabOwnerResourceSummary;
  busy: boolean;
  onCancel: () => void;
  onSave: (delivery: LabDeliveryInput) => void;
}) {
  const [loginUrl, setLoginUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [launchUrl, setLaunchUrl] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [instructions, setInstructions] = useState('');
  const isEmail = resource.kind === 'email_resource';
  const ready = isEmail
    ? Boolean(loginUrl.trim() && email.trim() && password)
    : Boolean(launchUrl.trim());

  const save = () => {
    if (!ready) return;
    onSave(isEmail
      ? {
        kind: 'email_resource',
        loginUrl: loginUrl.trim(),
        email: email.trim(),
        password,
        instructions: instructions.trim() || null,
      }
      : {
        kind: 'lab_environment',
        launchUrl: launchUrl.trim(),
        accessCode: accessCode.trim() || null,
        instructions: instructions.trim() || null,
      });
  };

  return (
    <View style={styles.deliveryForm}>
      <ThemedText variant="caption" style={styles.subdued}>
        {resource.deliveryReady
          ? 'Replacing the delivery hides any open session and uses the new details next time.'
          : 'These details are encrypted and only released while a grant is open.'}
      </ThemedText>
      {isEmail ? (
        <>
          <TextInput
            style={styles.input}
            value={loginUrl}
            onChangeText={setLoginUrl}
            placeholder="Webmail URL (https://…)"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Webmail URL"
            maxLength={2048}
          />
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Mailbox address"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            accessibilityLabel="Mailbox address"
            maxLength={254}
          />
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Mailbox password"
            placeholderTextColor={Colors.light.textSubdued}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Mailbox password"
            maxLength={512}
          />
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            value={launchUrl}
            onChangeText={setLaunchUrl}
            placeholder="Launch URL (https://…)"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Launch URL"
            maxLength={2048}
          />
          <TextInput
            style={styles.input}
            value={accessCode}
            onChangeText={setAccessCode}
            placeholder="Access code (optional)"
            placeholderTextColor={Colors.light.textSubdued}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Access code"
            maxLength={256}
          />
        </>
      )}
      <TextInput
        style={[styles.input, styles.instructions]}
        value={instructions}
        onChangeText={setInstructions}
        placeholder="Instructions for the student (optional)"
        placeholderTextColor={Colors.light.textSubdued}
        multiline
        accessibilityLabel="Instructions"
        maxLength={1000}
      />
      <View style={styles.actions}>
        <Button title="Save delivery" onPress={save} disabled={!ready || busy} loading={busy} />
        <Button title="Cancel" variant="outline" onPress={onCancel} disabled={busy} />
      </View>
    </View>
  );
}

function OpenSessionCard({
  opened,
  busy,
  onClose,
}: {
  opened: LabOpenSession;
  busy: boolean;
  onClose: () => void;
}) {
  const { delivery } = opened;
  return (
    <Card style={styles.card}>
      <ThemedText variant="sectionHeader">{opened.session.resourceLabel}</ThemedText>
      <ThemedText variant="caption" style={styles.subdued}>
        Session open until {formatKolkata(opened.session.expiresAt)}. Closing hides these details and ends this session.
      </ThemedText>
      {delivery.kind === 'email_resource' ? (
        <>
          <Button
            title="Open webmail"
            onPress={() => { void Linking.openURL(delivery.loginUrl).catch(() => undefined); }}
          />
          <ThemedText variant="bodySemiBold" selectable>Mailbox: {delivery.email}</ThemedText>
          <ThemedText variant="bodySemiBold" selectable>Password: {delivery.password}</ThemedText>
        </>
      ) : (
        <>
          <Button
            title="Open browser lab"
            onPress={() => { void Linking.openURL(delivery.launchUrl).catch(() => undefined); }}
          />
          {delivery.accessCode ? (
            <ThemedText variant="bodySemiBold" selectable>Access code: {delivery.accessCode}</ThemedText>
          ) : null}
        </>
      )}
      {delivery.instructions ? (
        <ThemedText variant="body" style={styles.subdued}>{delivery.instructions}</ThemedText>
      ) : null}
      <Button title="Close and hide details" variant="outline" onPress={onClose} loading={busy} />
    </Card>
  );
}

export function OwnerLabAccess() {
  const { data, error, loading, reload } = useLabAccess();
  const action = useLabAction();
  const resourceAction = useLabAction();
  const deliveryAction = useLabAction();
  const [deliveryResourceId, setDeliveryResourceId] = useState<string | null>(null);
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
            {resource.archivedAt ? null : (
              <ThemedText variant="caption" style={styles.subdued}>
                {resource.deliveryReady
                  ? `Delivery ready${resource.deliveryUpdatedAt ? ` · updated ${formatKolkata(resource.deliveryUpdatedAt)}` : ''}`
                  : 'No delivery configured yet.'}
              </ThemedText>
            )}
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
              <View style={styles.actions}>
                <Button
                  title={resource.deliveryReady ? 'Replace delivery' : 'Set up delivery'}
                  variant="outline"
                  onPress={() => setDeliveryResourceId((current) => current === resource.id ? null : resource.id)}
                  disabled={resourceAction.busy || deliveryAction.busy}
                />
                <Button
                  title="Archive"
                  variant="outline"
                  onPress={() => setConfirmArchiveId(resource.id)}
                  disabled={resourceAction.busy || deliveryAction.busy}
                />
              </View>
            )}
            {deliveryResourceId === resource.id && !resource.archivedAt ? (
              <DeliveryForm
                key={resource.id}
                resource={resource}
                busy={deliveryAction.busy}
                onCancel={() => setDeliveryResourceId(null)}
                onSave={(delivery) => {
                  setDeliveryResourceId(null);
                  void deliveryAction.run(
                    (token) => submitLabDelivery(token, { resourceId: resource.id, delivery }),
                    reload
                  );
                }}
              />
            ) : null}
          </View>
        ))}
        {resourceAction.error ? (
          <ThemedText variant="caption" style={styles.error}>{resourceAction.error}</ThemedText>
        ) : null}
        {deliveryAction.error ? (
          <ThemedText variant="caption" style={styles.error}>{deliveryAction.error}</ThemedText>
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
  const [opened, setOpened] = useState<LabOpenSession | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Hide credentials at the grant deadline even if the Student leaves the
  // page open. The reload closes and audits the expired server session.
  useEffect(() => {
    if (opened && Date.parse(opened.session.expiresAt) <= now) {
      setOpened(null);
      reload();
    }
  }, [now, opened, reload]);

  if (loading) return <LoadStateView reload={reload} />;
  if (error || !data || data.kind !== 'student') return <LoadStateView error={error} reload={reload} />;

  const pendingResourceIds = new Set(
    data.requests.filter(request => request.status === 'pending').map(request => request.resourceId)
  );
  const latestByResource = new Map<string, (typeof data.requests)[number]>();
  for (const request of data.requests) {
    if (!latestByResource.has(request.resourceId)) latestByResource.set(request.resourceId, request);
  }

  const openResource = async (resourceId: string) => {
    const result = await action.run(async (token) => {
      if (opened) {
        await submitLabCloseSession(token, { sessionId: opened.session.id });
      }
      return submitLabOpenSession(token, resourceId);
    }, reload);
    if (result) setOpened(result);
  };

  const closeOpened = async () => {
    if (!opened) return;
    await action.run(
      (token) => submitLabCloseSession(token, { sessionId: opened.session.id }),
      reload
    );
    // Hide the credentials even if the close request failed. The server will
    // reject a later open if the grant is no longer live.
    setOpened(null);
  };

  return (
    <>
      {opened ? (
        <OpenSessionCard opened={opened} busy={action.busy} onClose={() => void closeOpened()} />
      ) : null}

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
                <>
                  <ThemedText variant="caption" style={styles.subdued}>
                    Access until {formatKolkata(resource.expiresAt)}
                  </ThemedText>
                  {resource.deliveryReady ? (
                    <Button
                      title="Open resource"
                      onPress={() => void openResource(resource.id)}
                      loading={action.busy}
                    />
                  ) : (
                    <ThemedText variant="caption" style={styles.subdued}>
                      The Owner is still setting up this resource.
                    </ThemedText>
                  )}
                </>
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
  deliveryForm: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    backgroundColor: Colors.light.surfaceMuted,
  },
  instructions: { minHeight: 72, textAlignVertical: 'top' },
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
