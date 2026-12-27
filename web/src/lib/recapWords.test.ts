import { describe, expect, it } from 'vitest';
import { recapMessage, recapPath, recapWeekFrom } from './recapMessage';
import { weekdayLabel, weekLabel, weekNote } from './recapWords';

const NOW = new Date(2026, 11, 26).getTime();
const WEEK = { hidden: 12, hiddenWeekBefore: 16, inProgress: false, checked: 312 };

describe('weekLabel', () => {
  it('names the month once, and the year only when it is another one', () => {
    expect(weekLabel({ start: '2026-12-14', end: '2026-12-20' }, NOW)).toMatch(/^Dec 14\s–\s20$/);
    expect(weekLabel({ start: '2026-11-30', end: '2026-12-06' }, NOW)).toMatch(/^Nov 30\s–\sDec 6$/);
    expect(weekLabel({ start: '2025-12-15', end: '2025-12-21' }, NOW)).toContain('2025');
  });

  it('keeps to the calendar day in any time zone', () => {
    expect(weekdayLabel('2026-12-21')).toBe('Mon');
  });
});

describe('weekNote', () => {
  it('compares with the week before', () => {
    expect(weekNote(WEEK)).toBe('4 fewer than the week before.');
    expect(weekNote({ ...WEEK, hidden: 17 })).toBe('1 more than the week before.');
    expect(weekNote({ ...WEEK, hidden: 16 })).toBe('As many as the week before.');
    expect(weekNote({ ...WEEK, hiddenWeekBefore: null })).toBe('Out of 312 messages checked.');
    expect(weekNote({ ...WEEK, inProgress: true })).toBe('So far this week.');
  });

  it('tells a quiet week from one without messages', () => {
    expect(weekNote({ ...WEEK, hidden: 0 })).toBe('312 messages checked, and none needed hiding.');
    expect(weekNote({ ...WEEK, hidden: 0, checked: 0 })).toBe('No messages were received.');
  });
});

describe('a tapped recap notification', () => {
  it('carries its week to an open app or a new one', () => {
    expect(recapWeekFrom(recapMessage('2026-12-14'))).toBe('2026-12-14');
    expect(recapPath('2026-12-14')).toBe('/?openPanel=recap&recapWeek=2026-12-14');
  });

  it.each([null, 'open-recap', {}, { type: 'open-recap' }, { type: 'other', week: '2026-12-14' }])('ignores %j', (data) => {
    expect(recapWeekFrom(data)).toBeNull();
  });
});
