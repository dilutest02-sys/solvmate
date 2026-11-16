import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import '../load-env';

const markers = ['CLERK_SECRET_KEY', 'DATABASE_URL', 'DIRECT_URL', '@clerk/backend', '@prisma/client', 'expo-server/adapter'];
const secretNames = ['CLERK_SECRET_KEY', 'DATABASE_URL', 'DATABASE_URL_UNPOOLED', 'DIRECT_URL',
  'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ACCESS_TOKEN', 'VERCEL_TOKEN', 'VERCEL_OIDC_TOKEN'];
const secrets = secretNames.map(name => process.env[name]).filter((value): value is string => Boolean(value && value.length >= 12));

async function run(): Promise<void> {
  const root = path.resolve('dist/client');
  const pending = [root];
  const failures: string[] = [];
  let files = 0;
  while (pending.length) {
    const directory = pending.pop();
    assert.ok(directory);
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) { pending.push(file); continue; }
      if (!entry.isFile() || !/\.(?:js|mjs|json|html|map|css)$/.test(file)) continue;
      files += 1;
      const text = await readFile(file, 'utf8');
      if ([...markers, ...secrets].some(value => text.includes(value))) {
        failures.push(path.relative(root, file));
      }
    }
  }
  assert.ok(files > 0, 'No client artifacts found; run the Expo server export first.');
  assert.equal(failures.length, 0, `Server-only content detected in client files: ${failures.join(', ')}`);
  console.log(`Client artifact check passed (${files} text files; no secret values printed).`);
}

run().catch(() => {
  console.error('Client artifact isolation check failed. No secret content is printed.');
  process.exitCode = 1;
});
