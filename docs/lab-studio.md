# Lab Studio operations

The Owner manages lab resources from **Lab Studio**. No SQL insert is required.

## Add or archive a resource

1. Sign in as the Owner and open Lab Studio.
2. In **Lab resources**, choose **Email resource** or **Browser lab**, enter a name, and select **Add resource**.
3. To remove a resource, select **Archive** and confirm. Archiving removes it from the student catalogue, blocks new requests and grants, revokes live grants, and keeps all request and audit history.
4. Resolve any waiting request before archiving. The queue must be empty for that resource.

The API enforces the same rules: only the current Owner may create or archive, active names are unique, and every create/archive writes an audit event.

## Seed staging

The repeatable seed adds the baseline **Shared inbox** and **Browser lab** resources. It never duplicates an existing name and never unarchives a resource.

```sh
npm run seed:lab
```

Set `SOLVMATE_TENANT_ID` when seeding a tenant other than the default `solvmate_main`. The command uses `DATABASE_URL`, requires a live Owner membership, and is safe to run more than once.


## Configure delivery

A resource is requestable before it has delivery details, but a Student cannot open it until the Owner stores a bundle. Use **Set up delivery** or **Replace delivery** on the resource row.

- **Email resource**: webmail login URL (HTTPS), mailbox address, mailbox password, optional instructions.
- **Browser lab**: launch URL (HTTPS), optional access code, optional instructions.

The server validates the bundle, encrypts it with AES-256-GCM under the server-only `LAB_DELIVERY_KEY`, and stores only ciphertext. The key must be a base64-encoded 32-byte value (a `base64:` prefix is also accepted). Catalogue and list responses expose only `deliveryReady` and, for the Owner, `deliveryUpdatedAt`; they never contain credentials.

Set the key in the local server environment and in each Vercel environment that serves the API:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Replacing the delivery closes every open session for that resource with the reason `delivery_updated`, so the old bundle is no longer in memory for a new open.

## Open and close a session

1. The Student requests access from the catalogue.
2. The Owner approves it in **Access requests**.
3. The Student selects **Open resource**. The response contains the decrypted bundle only for that request; the session is bounded by the grant's `expiresAt`.
4. The Student selects **Close and hide details**, or the page hides the bundle at the deadline and refreshes.

The server also closes open sessions when the grant is revoked, the resource is archived, delivery is replaced, or a catalogue refresh observes an expired session. Each transition writes an audit event:

- `lab.session.opened`
- `lab.session.closed` with `reason` (`student`, `expired`, `grant_revoked`, `resource_archived`, or `delivery_updated`)
- `lab.session.denied` with a safe denial reason

Denied, pending, suspended, archived, cross-tenant and ungranted Students receive no delivery payload. A Student with a live grant for one resource cannot open another resource with the same session.

## Scope note

V1 delivers Owner-supplied real webmail and browser-lab URLs. Solvmate controls its own session and credential release, but it cannot force-logout an external mailbox or terminate a third-party browser that is already open. After a session closes, rotate the external password or launch URL if immediate revocation is required.

## Verification

```sh
npm run test:db
```

The database suite covers Owner-only creation, duplicate-name rejection, archive blocking with a waiting request, catalogue removal, grant revocation, idempotent archive, and retained request/grant history. It also covers encrypted delivery, Owner-only configuration, open/close/deny audits, cross-student denial, session closure on revoke/archive/expiry/delivery rotation, and the AES-GCM round-trip and tamper failures.
