import { after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';

process.env.DB_PATH = 'data/test-week-recap.test.sqlite';

const { getWeekRecap, latestFullWeek } = await import('./week-recap.ts');
const { logMessage } = await import('../store/audit-log.ts');
const { getOrm } = await import('../store/db.ts');
const { auditLog, blocks, corrections } = await import('../store/schema.ts');

const timeZone = 'Europe/Paris';
const NOW = Date.UTC(2026, 11, 26, 12);
const WEEK = '2026-12-14';

beforeEach(() => {
  for (const table of [auditLog, blocks, corrections]) getOrm().delete(table).run();
});

after(() => {
  for (const ext of ['', '-wal', '-shm']) rmSync(`${process.env.DB_PATH}${ext}`, { force: true });
});

function log(action: string, createdAt: number, { contactId = 'a', category = 'spam', flagged = true } = {}): number {
  const classification = action === 'classifier_error' ? ({ ok: false, error: 'down' } as const) : ({ ok: true, flagged, category, reason: '' } as const);
  return logMessage({ contactId, direction: 'them', message: 'hi', classification, action, createdAt });
}

const day = (date: number, hour = 12) => Date.UTC(2026, 11, date, hour);

test('counts what was hidden by local day, category and contact', () => {
  log('delete', day(13, 22));
  log('delete+warn', day(13, 23));
  log('delete', day(16), { category: 'scam' });
  log('warn_failed', day(16), { contactId: 'b' });
  log('delete', day(20, 23));
  log('delete_failed', day(17));
  log('none', day(17), { flagged: false, category: 'none' });
  log('classifier_error', day(17));
  log('warning_sent', day(17), { flagged: false });
  log('call_nuisance_warned', day(17));
  getOrm().insert(blocks).values([{ contact_id: 'a', blocked_at: day(18), unblock_at: null }, { contact_id: 'a', blocked_at: day(22), unblock_at: null }]).run();

  const recap = getWeekRecap(WEEK, { timeZone, now: NOW });
  assert.equal(recap.hidden, 3);
  assert.equal(recap.end, '2026-12-20');
  assert.deepEqual(recap.days.map(({ count }) => count), [1, 0, 2, 0, 0, 0, 0]);
  assert.deepEqual(recap.byCategory, [{ category: 'spam', count: 2 }, { category: 'scam', count: 1 }]);
  assert.deepEqual(recap.contacts, [{ id: 'a', count: 2 }, { id: 'b', count: 1 }]);
  assert.deepEqual([recap.checked, recap.unchecked, recap.warnings, recap.blocks, recap.nuisanceCalls], [5, 1, 1, 1, 1]);
  assert.deepEqual([recap.shadow, recap.inProgress, recap.previousWeek, recap.nextWeek], [false, false, '2026-12-07', '2026-12-21']);
});

test('leaves out messages that were restored', () => {
  const id = log('delete', day(16));
  log('delete', day(16));
  getOrm().insert(corrections).values({ audit_log_id: id, contact_id: 'a', kind: 'false_positive', created_at: day(16) }).run();
  assert.equal(getWeekRecap(WEEK, { timeZone, now: NOW }).hidden, 1);
});

test('counts what shadow mode would have hidden only when nothing really was', () => {
  log('shadow', day(15));
  log('shadow', day(15), { flagged: false });
  assert.deepEqual((({ shadow, hidden }) => ({ shadow, hidden }))(getWeekRecap(WEEK, { timeZone, now: NOW })), { shadow: true, hidden: 1 });
  log('delete', day(16));
  assert.deepEqual((({ shadow, hidden }) => ({ shadow, hidden }))(getWeekRecap(WEEK, { timeZone, now: NOW })), { shadow: false, hidden: 1 });
});

test('compares only with a full week of the same kind', () => {
  log('delete', day(16));
  assert.equal(getWeekRecap(WEEK, { timeZone, now: NOW }).hiddenWeekBefore, null);
  log('none', day(9), { flagged: false });
  assert.equal(getWeekRecap(WEEK, { timeZone, now: NOW }).hiddenWeekBefore, null);
  log('none', day(1), { flagged: false });
  log('delete', day(9));
  assert.equal(getWeekRecap(WEEK, { timeZone, now: NOW }).hiddenWeekBefore, 1);
  assert.equal(getWeekRecap('2026-12-21', { timeZone, now: NOW }).hiddenWeekBefore, null);
});

test('the week under way is in progress and has no next one', () => {
  const recap = getWeekRecap('2026-12-21', { timeZone, now: NOW });
  assert.deepEqual([recap.inProgress, recap.nextWeek, recap.previousWeek, recap.hidden], [true, null, null, 0]);
  assert.equal(latestFullWeek('monday', { timeZone, now: NOW }), WEEK);
  assert.equal(latestFullWeek('saturday', { timeZone, now: NOW }), '2026-12-19');
});
