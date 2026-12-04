const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 5.5 * 3_600_000;

/**
 * The last millisecond of the current calendar day in Asia/Kolkata.
 * India has no daylight-saving transition, so a fixed offset is exact.
 */
export function endOfDayInKolkata(now: Date): Date {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const nextMidnightIst = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + 1);
  return new Date(nextMidnightIst - IST_OFFSET_MS - 1);
}

/**
 * A grant lasts calendar days in Asia/Kolkata, today included: 1 day means
 * today, 7 means today plus six more days, and 31 means today plus thirty.
 * Every option closes at 23:59:59.999 IST on its last day.
 */
export function expiryFor(now: Date, days?: 1 | 7 | 31): Date {
  return endOfDayInKolkata(new Date(now.getTime() + ((days ?? 1) - 1) * DAY_MS));
}
