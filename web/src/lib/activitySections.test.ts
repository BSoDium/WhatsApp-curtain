import { describe, expect, it } from 'vitest';
import { FIXTURE_AUDIT_LOG } from './fixtures';
import { activitySections } from './activitySections';
import type { AuditLogEntry, MessageStrike } from './types';

const strike = (id: number): MessageStrike => ({ id, tally: null, messages: 2, blocked: false, undone: false });
const entry = (id: number, strikeId?: number): AuditLogEntry => ({ ...FIXTURE_AUDIT_LOG[0], id, strike: strikeId ? strike(strikeId) : null });
const idsOf = (entries: AuditLogEntry[]) => activitySections(entries).map((section) => section.entries.map(({ id }) => id));

describe('activitySections', () => {
  it('gathers a strike where its newest entry stands, past what was logged in between', () => {
    expect(idsOf([entry(5), entry(4, 1), entry(3), entry(2, 1), entry(1, 1)])).toEqual([[5], [4, 2, 1], [3]]);
  });

  it('keeps entries without a strike in runs', () => {
    expect(idsOf([entry(6), entry(5), entry(4, 4), entry(3), entry(2)])).toEqual([[6, 5], [4], [3, 2]]);
  });

  it('keeps neighbouring strikes apart', () => {
    expect(idsOf([entry(4, 3), entry(3, 3), entry(2, 1), entry(1, 1)])).toEqual([[4, 3], [2, 1]]);
  });

  it('describes a strike as its newest entry does, since an older page may be out of date', () => {
    const updated = { ...entry(2, 1), strike: { ...strike(1), messages: 3 } };
    expect(activitySections([updated, entry(1, 1)])[0].strike?.messages).toBe(3);
  });
});
