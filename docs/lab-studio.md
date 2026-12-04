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

## Verification

```sh
npm run test:db
```

The database suite covers Owner-only creation, duplicate-name rejection, archive blocking with a waiting request, catalogue removal, grant revocation, idempotent archive, and retained request/grant history.
