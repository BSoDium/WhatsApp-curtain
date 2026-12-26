import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, dateAt, isDate, isTimeZone, latestWeekday, timeOf } from './calendar.ts';

test('a day begins at local midnight, on days when the clocks change too', () => {
  assert.equal(timeOf('2026-12-21', 0, 'Europe/Paris'), Date.UTC(2026, 11, 20, 23));
  assert.equal(timeOf('2026-03-30', 0, 'Europe/Paris') - timeOf('2026-03-29', 0, 'Europe/Paris'), 23 * 3_600_000);
  assert.equal(timeOf('2026-10-26', 0, 'Europe/Paris') - timeOf('2026-10-25', 0, 'Europe/Paris'), 25 * 3_600_000);
  assert.equal(timeOf('2026-03-29', 9, 'Europe/Paris'), Date.UTC(2026, 2, 29, 7));
});

test('the date depends on where it is asked', () => {
  const at = Date.UTC(2026, 11, 20, 23, 30);
  assert.equal(dateAt(at, 'UTC'), '2026-12-20');
  assert.equal(dateAt(at, 'Europe/Paris'), '2026-12-21');
  assert.equal(dateAt(at, 'America/New_York'), '2026-12-20');
});

test('latestWeekday counts today', () => {
  assert.equal(latestWeekday('monday', '2026-12-21'), '2026-12-21');
  assert.equal(latestWeekday('monday', '2026-12-27'), '2026-12-21');
  assert.equal(latestWeekday('sunday', '2026-12-21'), '2026-12-20');
});

test('dates and time zones are checked', () => {
  assert.equal(addDays('2026-12-28', 7), '2027-01-04');
  assert.ok(isDate('2028-02-29'));
  for (const wrong of ['2026-02-29', '2026-2-1', '', '2026-13-01', 'today']) assert.ok(!isDate(wrong), wrong);
  assert.ok(isTimeZone('Europe/Paris'));
  assert.ok(!isTimeZone('Mars/Base'));
});
