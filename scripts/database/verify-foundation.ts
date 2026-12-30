import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { Client, type DatabaseError } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../lib/server/generated/prisma/client';
import { getPrismaClient } from '../../lib/server/db/client';
import { verifyAgentApi } from './verify-agent-api';
import { verifyCourses } from './verify-courses';
import { verifyHabitsCheckpoints } from './verify-habits-checkpoints';
import { verifyLabAccess } from './verify-lab-access';
import { verifyPilotCourseAccess } from './verify-pilot-course-access';
import { verifyReview } from './verify-review';

const exec = promisify(execFile);
const run = (file: string, args: string[], env = process.env) =>
  exec(file, args, { env, windowsHide: true, timeout: 60_000, maxBuffer: 4 * 1024 * 1024 });

// Windows postgres children can retain pg_ctl's pipe handles after pg_ctl exits.
// No output pipes on start; PostgreSQL writes its diagnostics to the explicit log.
function startCluster(file: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, { windowsHide: true, stdio: 'ignore' });
    const timer = setTimeout(() => { child.kill(); reject(new Error('PostgreSQL startup timed out')); }, 60_000);
    child.once('error', error => { clearTimeout(timer); reject(error); });
    child.once('exit', code => {
      clearTimeout(timer);
      if (code === 0) resolve(); else reject(new Error(`PostgreSQL startup exited ${code}`));
    });
  });
}

async function freePort(): Promise<number> {
  const server = net.createServer();
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  assert(address && typeof address !== 'string');
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return address.port;
}

async function main(): Promise<void> {
  // Never load .env or accept DATABASE_URL here. Even inherited values are
  // explicitly replaced for the migration subprocess with this fresh cluster.
  const root = process.cwd();
  const temporary = await mkdtemp(path.join(os.tmpdir(), 'solvmate-db-'));
  const databaseDir = path.join(temporary, 'cluster');
  const passwordFile = path.join(temporary, 'password');
  const password = randomBytes(24).toString('hex');
  await writeFile(passwordFile, password, { mode: 0o600 });
  const platform = process.platform === 'win32' ? 'windows' : process.platform;
  const binaries: { initdb: string; pg_ctl: string } = await import(`@embedded-postgres/${platform}-${process.arch}`);
  const port = await freePort();
  const url = `postgresql://postgres:${password}@127.0.0.1:${port}/postgres`;
  const env = { ...process.env, DATABASE_URL: url, DIRECT_URL: url };
  const cli = path.join(root, 'node_modules/prisma/build/index.js');
  let startupAttempted = false;
  let success = false;
  const client = new Client({ connectionString: url });
  let connected = false;
  let checks = 0;
  const q = (sql: string, params?: unknown[]) => client.query(sql, params);

  async function insert(table: string, values: Record<string, unknown>, db = client): Promise<void> {
    const columns = Object.keys(values);
    assert(/^[A-Za-z][A-Za-z0-9]*$/.test(table) && columns.every(key => /^[A-Za-z][A-Za-z0-9]*$/.test(key)));
    await db.query(`INSERT INTO "${table}" (${columns.map(key => `"${key}"`).join(',')}) VALUES (${columns.map((_, i) => `$${i + 1}`).join(',')})`, Object.values(values));
  }

  async function rejects(label: string, operation: () => Promise<unknown>, code = '23514'): Promise<void> {
    await q('BEGIN');
    let failure: unknown;
    try { await operation(); await q('COMMIT'); } catch (error) { failure = error; }
    await q('ROLLBACK');
    assert(failure, `${label}: invalid write unexpectedly committed`);
    assert.equal((failure as DatabaseError).code, code, `${label}: ${String(failure)}`);
    checks += 1;
    console.log(`PASS ${label}`);
  }

  try {
    await run(binaries.initdb, ['-D', databaseDir, '-U', 'postgres', '--auth=scram-sha-256', `--pwfile=${passwordFile}`, '--encoding=UTF8', '--locale=C']);
    console.log('Starting disposable PostgreSQL...');
    startupAttempted = true;
    await startCluster(binaries.pg_ctl, ['-D', databaseDir, '-l', path.join(temporary, 'postgres.log'), '-o', `-h 127.0.0.1 -p ${port}`, '-w', 'start']);
    await rm(passwordFile);
    await client.connect();
    connected = true;
    console.log(`Disposable PostgreSQL ${(await q('SHOW server_version')).rows[0].server_version}`);
    // Verify wrong-target protection in a second database owned by this test.
    await q('CREATE DATABASE preserve_fixture');
    const existingUrl = url.replace(/\/postgres$/, '/preserve_fixture');
    const existing = new Client({ connectionString: existingUrl });
    await existing.connect();
    try {
      await existing.query('CREATE TABLE sentinel (value text NOT NULL)');
      await existing.query("INSERT INTO sentinel VALUES ('preserve me')");
      await assert.rejects(run(process.execPath, [cli, 'migrate', 'deploy'], { ...env, DATABASE_URL: existingUrl, DIRECT_URL: existingUrl }),
        (error: unknown) => /P3005|requires an empty dedicated database/.test(String(error)));
      // Prisma also rejects a nonempty unbaselined database before running SQL.
      // Exercise our guard directly so later operator baselining cannot bypass it.
      await assert.rejects(existing.query(await readFile(path.join(root, 'prisma/migrations/202611090001_baseline/migration.sql'), 'utf8')),
        (error: unknown) => /requires an empty dedicated database/.test(String(error)));
      await existing.query('ROLLBACK');
      assert.equal((await existing.query('SELECT value FROM sentinel')).rows[0].value, 'preserve me');
      assert.equal((await existing.query("SELECT count(*)::int n FROM pg_tables WHERE schemaname='public' AND tablename='Tenant'")).rows[0].n, 0);
      console.log('PASS nonempty target rejected with existing data preserved'); checks += 1;
    } finally { await existing.end(); }
    await run(process.execPath, [cli, 'migrate', 'deploy'], env);
    const second = await run(process.execPath, [cli, 'migrate', 'deploy'], env);
    assert.match(second.stdout, /No pending migrations/);
    console.log('PASS clean migration and idempotent second deployment');
    checks += 1;
    // Hand-written SQL must match the schema exactly, or the next `migrate dev`
    // would silently generate a repair migration.
    const driftPath = path.join(temporary, 'drift.sql');
    await run(process.execPath, [cli, 'migrate', 'diff', '--from-url', url, '--to-schema', path.join(root, 'prisma/schema.prisma'), '--script', '--output', driftPath], { ...env, DATABASE_URL: url, DIRECT_URL: url }).catch(() => undefined);
    const drift = (await readFile(driftPath, 'utf8').catch(() => '')).replace(/--.*$/gm, '').trim();
    assert.doesNotMatch(drift, /\bLab(Resource|AccessRequest|AccessGrant)\b/, `lab migration drifted from the schema:\n${drift}`);
    assert.doesNotMatch(
      drift,
      /\b(ConceptTag|StudentReviewCard|StudentReviewAttempt|StudentConceptMastery)\b/,
      `review migration drifted from the schema:\n${drift}`
    );
    assert.doesNotMatch(
      drift,
      /\b(StudentDailyActivity|StudentLessonCheckpoint)\b/,
      `habits/checkpoints migration drifted from the schema:\n${drift}`
    );
    console.log('PASS lab migration matches prisma/schema.prisma');
    checks += 1;

    const tenant = 'fixture-tenant-a';
    const otherTenant = 'fixture-tenant-b';
    const trackId = 'how_to_learn_v1';
    const scope = { tenantId: tenant, trackId };
    for (const tenantId of [tenant, otherTenant]) {
      await q('BEGIN');
      await insert('User', { id: `${tenantId}-owner`, clerkUserId: `fixture_${tenantId}_owner`, verifiedEmail: `${tenantId}@example.invalid`, displayName: 'TEST ONLY owner' });
      await insert('Tenant', { id: tenantId, name: 'TEST ONLY tenant', ownerUserId: `${tenantId}-owner` });
      await insert('Membership', { tenantId, userId: `${tenantId}-owner`, role: 'admin_teacher' });
      await insert('Track', { tenantId, id: trackId });
      for (const suffix of ['a', 'b']) {
        const id = `${tenantId}-${suffix}`;
        await insert('User', { id, clerkUserId: `fixture_${id}`, verifiedEmail: `${id}@example.invalid`, displayName: 'TEST ONLY student' });
        await insert('Membership', { tenantId, userId: id, role: 'student' });
        await insert('Student', { tenantId, id, userId: id });
        await insert('Enrollment', { tenantId, id: `enroll-${id}`, studentId: id });
      }
      await q('COMMIT');
    }
    const studentId = `${tenant}-a`;
    const enrollmentId = `enroll-${studentId}`;
    const otherStudent = `${tenant}-b`;
    await rejects('owner cannot be demoted', () => q('UPDATE "Membership" SET role=\'student\' WHERE "tenantId"=$1 AND "userId"=$2', [tenant, `${tenant}-owner`]));
    await rejects('owner cannot be revoked', () => q('UPDATE "Membership" SET "revokedAt"=now() WHERE "tenantId"=$1 AND "userId"=$2', [tenant, `${tenant}-owner`]));
    await rejects('student cannot use teacher membership', () => q('UPDATE "Membership" SET role=\'admin_teacher\' WHERE "tenantId"=$1 AND "userId"=$2', [tenant, studentId]));
    await rejects('foreign-tenant student rejected', () => insert('Enrollment', { tenantId: tenant, id: 'bad-enroll', studentId: `${otherTenant}-a` }), '23503');
    await rejects('negative debt rejected', () => q('UPDATE "Enrollment" SET "accumulatedDebtSeconds"=-1 WHERE id=$1', [enrollmentId]));
    await rejects('debt above ceiling rejected', () => q('UPDATE "Enrollment" SET "accumulatedDebtSeconds"=21601 WHERE id=$1', [enrollmentId]));
    await rejects('invalid daily target rejected', () => q('UPDATE "Enrollment" SET "dailyTargetMinutes"=75 WHERE id=$1', [enrollmentId]));
    await rejects('incomplete onboarding rejected', () => q('UPDATE "Student" SET "onboardingAt"=now() WHERE id=$1', [studentId]));

    await insert('Chapter', { ...scope, id: 'chapter', title: 'TEST ONLY chapter', position: 0 });
    await insert('LessonNode', { ...scope, id: 'node', chapterId: 'chapter', position: 0, archetype: 'irt_quiz_arena', title: 'TEST ONLY node' });
    await rejects('side quest requires anchor', () => insert('LessonNode', { ...scope, id: 'bad-side', chapterId: 'chapter', position: 1, archetype: 'career_brain_game', title: 'bad', isSideQuest: true }));
    await insert('LessonNode', { ...scope, id: 'side', chapterId: 'chapter', position: 1, archetype: 'career_brain_game', title: 'TEST ONLY side quest', isSideQuest: true, anchorNodeId: 'node' });
    await rejects('side quests cannot anchor each other', () => insert('LessonNode', { ...scope, id: 'side2', chapterId: 'chapter', position: 2, archetype: 'career_brain_game', title: 'bad', isSideQuest: true, anchorNodeId: 'side' }));
    await insert('BlobAsset', { tenantId: tenant, id: 'html', pathname: 'fixture/lesson.html', visibility: 'public_lesson', contentType: 'text/html', sha256: 'a'.repeat(64), byteLength: 1 });
    await insert('BlobAsset', { tenantId: tenant, id: 'pdf', ownerStudentId: studentId, pathname: 'fixture/private.pdf', visibility: 'private_student', contentType: 'application/pdf', sha256: 'b'.repeat(64), byteLength: 1 });
    const version = { ...scope, nodeId: 'node', version: 1, assetId: 'html', authoredByUserId: `${tenant}-owner`, source: 'prebuilt', compilerVersion: 'fixture', manifest: {}, contentHash: 'a'.repeat(64), blockCount: 2, deterministicHints: {}, completionRules: {} };
    await rejects('private student PDF cannot become lesson content', () => insert('LessonVersion', { ...version, assetId: 'pdf' }));
    await insert('LessonVersion', version);
    await q('UPDATE "LessonNode" SET status=\'published\', "publishedVersion"=1 WHERE id=\'node\'');
    await rejects('lesson versions are immutable', () => q('UPDATE "LessonVersion" SET "baseXp"=1000 WHERE "nodeId"=\'node\''));
    await rejects('referenced asset cannot change privacy', () => q('UPDATE "BlobAsset" SET visibility=\'private_authoring\' WHERE id=\'html\''));
    const session = (id: string) => ({ ...scope, id, enrollmentId, nodeId: 'node', lessonVersion: 1, channelHash: 'c'.repeat(64), expiresAt: new Date(Date.now() + 3_600_000) });
    await rejects('block index must fit pinned version', () => insert('LessonSession', { ...session('bad-session'), currentBlockIndex: 2 }));
    for (const id of ['s1', 's2', 's3']) await insert('LessonSession', session(id));
    await insert('NodeCompletion', { ...scope, enrollmentId, nodeId: 'node' });
    const receipt = (id: string, sessionId: string, isReplay = false, xpAwarded = 25) => ({ ...scope, id, enrollmentId, nodeId: 'node', sessionId, requestKey: id, isReplay, xpAwarded, outcome: { xpAwarded, isReplay } });
    const competing = new Client({ connectionString: url });
    await competing.connect();
    try {
      const results = await Promise.allSettled([insert('CompletionReceipt', receipt('first-a', 's1')), insert('CompletionReceipt', receipt('first-b', 's2'), competing)]);
      assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
      const failed = results.find(result => result.status === 'rejected');
      assert(failed?.status === 'rejected');
      assert.equal((failed.reason as DatabaseError).code, '23505');
      checks += 1;
      console.log('PASS concurrent sessions award first completion only once');
    } finally { await competing.end(); }
    await rejects('replay cannot earn XP', () => insert('CompletionReceipt', receipt('replay-bad', 's3', true, 25)));
    await insert('CompletionReceipt', receipt('replay', 's3', true, 0));
    await rejects('receipts are immutable', () => q('UPDATE "CompletionReceipt" SET "xpAwarded"=0'));
    await rejects('completion retry cannot create another receipt', () => insert('CompletionReceipt', receipt('retry', 's3', true, 0)), '23505');

    await insert('SubjectQuestion', { ...scope, id: 'question', kind: 'mcq', cognitiveLevel: 1, prompt: {}, answerKey: {}, explanation: {}, deterministicHints: {} });
    const attempt = { ...scope, id: 'attempt', questionId: 'question', eventKey: 'attempt', answer: {}, correct: true, latencyMs: 1000, evaluatorVersion: 'fixture' };
    await rejects('question attempt must identify one session', () => insert('QuestionAttempt', attempt));
    await insert('RepairSession', { ...scope, id: 'repair', enrollmentId, queueSnapshot: {} });
    await rejects('question attempt cannot mix sources', () => insert('QuestionAttempt', { ...attempt, lessonSessionId: 's1', repairSessionId: 'repair' }));
    await insert('QuestionAttempt', { ...attempt, lessonSessionId: 's1' });

    await insert('StudyDay', { ...scope, id: 'day-a', studentId, enrollmentId, localDate: '2026-11-09', targetSeconds: 3600, openingDebtSeconds: 600, catchUpSeconds: 600, policyVersion: 'fixture' });
    await insert('StudyDay', { ...scope, id: 'day-b', studentId: otherStudent, enrollmentId: `enroll-${otherStudent}`, localDate: '2026-11-09', targetSeconds: 3600, openingDebtSeconds: 0, catchUpSeconds: 0, policyVersion: 'fixture' });
    await rejects('effective time cannot exceed in-app time', () => q('UPDATE "StudyDay" SET "effectiveSeconds"=1 WHERE id=\'day-a\''));
    await insert('ParentReportGrant', { tenantId: tenant, id: 'parent', studentId, tokenHash: 'd'.repeat(64), expiresAt: new Date(Date.now() + 86400_000) });
    await rejects('parent tag cannot target a different child', () => insert('ParentContextTag', { tenantId: tenant, id: 'bad-tag', grantId: 'parent', studentId, studyDayId: 'day-b', tag: 'fixture' }), '23503');
    await insert('ParentContextTag', { tenantId: tenant, id: 'tag', grantId: 'parent', studentId, studyDayId: 'day-a', tag: 'fixture' });

    const policy = { tenantId: tenant, version: 1, effectiveAt: new Date(), effortRule: {} };
    await insert('RewardPolicy', policy);
    const effort = { tenantId: tenant, id: 'effort', enrollmentId, policyVersion: 1, windowStart: '2026-11-02', windowEnd: '2026-11-08', effectiveFocusPct: 50, streakConsistencyPct: 50, unassistedMasteryPct: 50, effortScore: 50, tier: 'silver', evidenceCounts: {} };
    await rejects('incomplete odds cannot be used', () => insert('WeeklyEffortSnapshot', effort));
    const odds: Record<string, number[]> = { bronze: [7400, 2000, 500, 100], silver: [5700, 3000, 1000, 300], gold: [3800, 3500, 2000, 700], diamond: [2300, 3500, 3000, 1200] };
    const rarities = ['common', 'rare', 'epic', 'legendary'];
    for (const [tier, weights] of Object.entries(odds)) for (const [index, rarity] of rarities.entries())
      await insert('ChestOdds', { tenantId: tenant, policyVersion: 1, tier, rarity, probabilityBps: weights[index] });
    const cardValues = [[10, 10, 0, 0], [30, 25, 2, 0], [75, 60, 0, 1], [200, 150, 2, 1]];
    for (const [index, rarity] of rarities.entries()) {
      const [cardPoints, studySparks, xpSurgeUses, streakShields] = cardValues[index];
      await insert('RewardCardDefinition', { tenantId: tenant, policyVersion: 1, rarity, title: `TEST ONLY ${rarity}`, cardPoints, studySparks, xpSurgeUses, streakShields });
    }
    await rejects('Legendary odds are capped', () => q('UPDATE "ChestOdds" SET "probabilityBps"=1201 WHERE tier=\'diamond\' AND rarity=\'legendary\''));
    await insert('WeeklyEffortSnapshot', effort);
    await rejects('used odds cannot be edited', () => q('UPDATE "ChestOdds" SET "probabilityBps"=7000 WHERE tier=\'bronze\' AND rarity=\'common\''));
    await rejects('used reward policy cannot be edited', () => q('UPDATE "RewardPolicy" SET "effortRule"=\'{"changed":true}\''));
    await rejects('replay cannot grant chest', () => insert('ChestEntitlement', { tenantId: tenant, id: 'bad-chest', enrollmentId, receiptId: 'replay', effortSnapshotId: 'effort', policyVersion: 1 }));
    await insert('CurrencyEntry', { tenantId: tenant, id: 'currency', enrollmentId, currency: 'xp', delta: 25, operationKey: 'test-first', reason: 'TEST ONLY' });
    await rejects('ledger cannot be rewritten', () => q('DELETE FROM "CurrencyEntry"'));
    await rejects('ledger operation deduplicates', () => insert('CurrencyEntry', { tenantId: tenant, id: 'currency2', enrollmentId, currency: 'xp', delta: 25, operationKey: 'test-first', reason: 'TEST ONLY' }), '23505');

    await insert('CareerEvidence', { tenantId: tenant, studentId, id: 'evidence', epoch: 1, kind: 'node_career_answer', sourceEventKey: 'career', payload: {} });
    await insert('CareerSynthesis', { tenantId: tenant, studentId, id: 'synthesis', epoch: 1, periodKey: 'fixture', modelId: 'fixture', promptVersion: 'fixture', fiveYearPath: {}, fitScores: {}, evidenceCount: 1, confidence: 0.1 });
    const dossier = { tenantId: tenant, studentId, id: 'dossier', synthesisId: 'synthesis', version: 1, pdfAssetId: 'pdf', mentorEditedSummary: {} };
    await rejects('public lesson asset cannot be a career PDF', () => insert('CareerDossier', { ...dossier, pdfAssetId: 'html' }));
    await insert('CareerDossier', dossier);
    await rejects('career PDF cannot be made public later', () => q('UPDATE "BlobAsset" SET visibility=\'public_lesson\', "ownerStudentId"=NULL WHERE id=\'pdf\''));

    await q('BEGIN');
    await insert('Prize', { tenantId: tenant, id: 'rollback-prize', title: 'TEST ONLY', sparksCost: 1, stockAvailable: 1 });
    await q('ROLLBACK');
    assert.equal((await q('SELECT count(*)::int n FROM "Prize" WHERE id=\'rollback-prize\'')).rows[0].n, 0);
    console.log('PASS rolled-back transaction leaves no partial writes'); checks += 1;
    await q('UPDATE "Tenant" SET "activeEpoch"=2 WHERE id=$1', [tenant]);
    await rejects('stale completion session rejected after reset', () => insert('LessonSession', session('stale')));
    await rejects('stale ledger entry rejected after reset', () => insert('CurrencyEntry', { tenantId: tenant, id: 'stale-currency', enrollmentId, currency: 'xp', delta: 25, operationKey: 'stale', reason: 'TEST ONLY' }));
    await rejects('stale career evidence rejected after reset', () => insert('CareerEvidence', { tenantId: tenant, studentId, id: 'stale-evidence', epoch: 1, kind: 'node_career_answer', sourceEventKey: 'stale', payload: {} }));

    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
    try {
      assert.equal((await prisma.track.findUniqueOrThrow({ where: { tenantId_id: { tenantId: tenant, id: trackId } } })).title, 'How to Learn Effectively (Practiced on High-Yield +1 & +2 Concepts)');
      console.log('PASS generated Prisma client reads migrated PostgreSQL'); checks += 1;
    } finally { await prisma.$disconnect(); }
    const previousDatabaseUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = url;
    try {
      checks += await verifyPilotCourseAccess(getPrismaClient(), tenant, otherTenant, trackId);
      checks += await verifyLabAccess(getPrismaClient(), tenant, otherTenant);
      checks += await verifyCourses(getPrismaClient(), client, tenant, otherTenant);
      checks += await verifyReview(getPrismaClient(), client, tenant, otherTenant);
      checks += await verifyHabitsCheckpoints(getPrismaClient(), client, tenant, otherTenant);
      checks += await verifyAgentApi(getPrismaClient(), tenant, otherTenant);
    } finally {
      await getPrismaClient().$disconnect();
      if (previousDatabaseUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = previousDatabaseUrl;
    }
    success = true;
    console.log(`${checks} database foundation checks passed.`);
  } finally {
    if (connected) await client.end();
    if (startupAttempted) {
      const running = await run(binaries.pg_ctl, ['-D', databaseDir, 'status']).then(() => true, (error: unknown) => {
        if ((error as { code?: number }).code === 3) return false;
        throw error;
      });
      if (running) await run(binaries.pg_ctl, ['-D', databaseDir, '-m', 'fast', '-w', 'stop']);
      await assert.rejects(run(binaries.pg_ctl, ['-D', databaseDir, 'status']));
      console.log('Disposable PostgreSQL stopped.');
    }
    if (success) {
      // Verify resolved containment before any recursive cleanup on Windows.
      const parent = await realpath(os.tmpdir());
      const target = await realpath(temporary);
      const relative = path.relative(parent, target);
      assert(!relative.startsWith('..') && !path.isAbsolute(relative) && path.basename(target).startsWith('solvmate-db-'));
      await rm(target, { recursive: true, force: false });
    } else {
      console.error(`Test diagnostics retained at ${temporary}`);
      const logs = await readFile(path.join(temporary, 'postgres.log'), 'utf8').catch(() => '');
      if (logs) console.error(logs.split('\n').slice(-12).join('\n'));
    }
  }
}

main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
