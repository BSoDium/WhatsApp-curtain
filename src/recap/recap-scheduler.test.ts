import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import type { AlertNotice, SendResult } from '../alerts/ntfy.ts';

process.env.DB_PATH = 'data/test-recap-scheduler.test.sqlite';

const { createRecapScheduler } = await import('./recap-scheduler.ts');
const { logMessage } = await import('../store/audit-log.ts');
const { getOrm } = await import('../store/db.ts');
const { auditLog, settings } = await import('../store/schema.ts');

const HOUR_MS = 60 * 60 * 1000;
// A Monday, 9:00 in Paris.
const DUE = Date.UTC(2026, 11, 21, 8);

let sent: AlertNotice[];
let answer: SendResult;
let now: number;
const scheduler = createRecapScheduler({
  notify: async (notice) => {
    sent.push(notice);
    return answer;
  },
  now: () => now,
});

function set(key: string, value: string, updatedAt = 0): void {
  getOrm().insert(settings).values({ key, value, updated_at: updatedAt }).onConflictDoUpdate({ target: settings.key, set: { value, updated_at: updatedAt } }).run();
}

async function checkAt(at: number): Promise<number> {
  now = at;
  await scheduler.check();
  return sent.length;
}

beforeEach(() => {
  getOrm().delete(settings).run();
  getOrm().delete(auditLog).run();
  sent = [];
  answer = { ok: true };
  set('WEEKLY_RECAP', '1');
  set('WEEKLY_RECAP_DAY', 'monday');
  set('WEEKLY_RECAP_TIME_ZONE', 'Europe/Paris');
  logMessage({ contactId: 'a', direction: 'them', message: 'hi', classification: { ok: true, flagged: true, category: 'spam', reason: '' }, action: 'delete', createdAt: DUE - 48 * HOUR_MS });
});

after(() => {
  for (const ext of ['', '-wal', '-shm']) rmSync(`${process.env.DB_PATH}${ext}`, { force: true });
});

test('sends once, from 9 in the morning where the operator is', async () => {
  assert.equal(await checkAt(DUE - 1), 0);
  assert.equal(await checkAt(DUE), 1);
  assert.equal(await checkAt(DUE + HOUR_MS), 1);
  assert.equal(sent[0].recapWeek, '2026-12-14');
});

test('sends nothing while it is off', async () => {
  set('WEEKLY_RECAP', '0');
  assert.equal(await checkAt(DUE), 0);
});

test('tries again after a failure', async () => {
  answer = { ok: false, error: 'offline' };
  assert.equal(await checkAt(DUE), 1);
  answer = { ok: true };
  assert.equal(await checkAt(DUE + HOUR_MS), 2);
  assert.equal(await checkAt(DUE + 2 * HOUR_MS), 2);
});

test('is sent late after a few hours off, but not days later', async () => {
  assert.equal(await checkAt(DUE + 30 * HOUR_MS), 0);
  assert.equal(await checkAt(DUE + 10 * HOUR_MS), 1);
});

test('turning it on or moving it after its hour waits for the next one', async () => {
  set('WEEKLY_RECAP', '1', DUE + HOUR_MS);
  assert.equal(await checkAt(DUE + 2 * HOUR_MS), 0);
  assert.equal(await checkAt(DUE + 7 * 24 * HOUR_MS), 0, 'nothing was received in that week');
  set('WEEKLY_RECAP', '1');
  set('WEEKLY_RECAP_DAY', 'monday', DUE + HOUR_MS);
  assert.equal(await checkAt(DUE + 2 * HOUR_MS), 0);
});
