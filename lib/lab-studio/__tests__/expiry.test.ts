import assert from 'node:assert/strict';
import { endOfDayInKolkata, expiryFor } from '../expiry';

let checks = 0;

function test(name: string, run: () => void): void {
  run();
  checks += 1;
  console.log(`PASS ${name}`);
}

// 11:26 AM in Asia/Kolkata on 4 December 2026.
const now = new Date('2026-12-04T05:56:16.000Z');
const endOfToday = '2026-12-04T18:29:59.999Z';

test('the last instant of an IST day is 23:59:59.999, not the next midnight', () => {
  assert.equal(endOfDayInKolkata(now).toISOString(), endOfToday);
  assert.equal(new Date(endOfToday).toISOString(), endOfToday);
});

test('the default and explicit one-day approval both end today in IST', () => {
  assert.equal(expiryFor(now).toISOString(), endOfToday);
  assert.equal(expiryFor(now, 1).toISOString(), endOfToday);
});

test('seven and thirty-one days include today and end at the last IST instant of the final day', () => {
  assert.equal(expiryFor(now, 7).toISOString(), '2026-12-10T18:29:59.999Z');
  assert.equal(expiryFor(now, 31).toISOString(), '2027-01-03T18:29:59.999Z');
});

test('the day starts over exactly at midnight in IST', () => {
  const justAfterMidnight = new Date('2026-12-04T18:30:00.000Z');
  assert.equal(endOfDayInKolkata(justAfterMidnight).toISOString(), '2026-12-05T18:29:59.999Z');
});

test('every duration is in the future and ends with the same millisecond', () => {
  for (const days of [undefined, 1, 7, 31] as const) {
    const expiry = expiryFor(now, days);
    assert.ok(expiry.getTime() > now.getTime());
    assert.equal(expiry.getUTCMilliseconds(), 999);
  }
});

console.log(`Lab expiry: ${checks} checks passed.`);
