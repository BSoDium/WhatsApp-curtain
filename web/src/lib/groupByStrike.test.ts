import { describe, expect, it } from 'vitest';
import { FIXTURE_AUDIT_LOG } from './fixtures';
import { groupByStrike } from './groupByStrike';
import type { AuditLogEntry, MessageStrike } from './types';

const strike = (id: number): MessageStrike => ({ id, tally: null, messages: 2, blocked: false, undone: false });
const entry = (id: number, strikeId?: number): AuditLogEntry => ({ ...FIXTURE_AUDIT_LOG[0], id, strike: strikeId ? strike(strikeId) : null });
const idsOf = (entries: AuditLogEntry[]) => groupByStrike(entries).map((group) => group.entries.map(({ id }) => id));

describe('groupByStrike', () => {
  it('gathers a strike where its newest entry stands, past what was logged in between', () => {
    expect(idsOf([entry(5), entry(4, 1), entry(3), entry(2, 1), entry(1, 1)])).toEqual([[5], [4, 2, 1], [3]]);
  });

  it('keeps neighbouring strikes apart', () => {
    expect(idsOf([entry(4, 3), entry(3, 3), entry(2, 1), entry(1, 1)])).toEqual([[4, 3], [2, 1]]);
  });

  it('describes a strike as its newest entry does, since an older page may be out of date', () => {
    const updated = { ...entry(2, 1), strike: { ...strike(1), messages: 3 } };
    expect(groupByStrike([updated, entry(1, 1)])[0].strike?.messages).toBe(3);
  });
});
