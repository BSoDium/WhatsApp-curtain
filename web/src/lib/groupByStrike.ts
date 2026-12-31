import type { AuditLogEntry, MessageStrike } from './types';

export interface StrikeGroup {
  // Null for an entry that no strike came of, which stands alone.
  strike: MessageStrike | null;
  entries: AuditLogEntry[];
}

/** Brings the entries that share a strike together, where the newest of them stands. Both the groups and what they hold stay newest first. */
export function groupByStrike(entries: AuditLogEntry[]): StrikeGroup[] {
  const groups: StrikeGroup[] = [];
  const byStrike = new Map<number, StrikeGroup>();
  for (const entry of entries) {
    const known = entry.strike && byStrike.get(entry.strike.id);
    if (known) {
      known.entries.push(entry);
      continue;
    }
    const group = { strike: entry.strike ?? null, entries: [entry] };
    groups.push(group);
    if (entry.strike) byStrike.set(entry.strike.id, group);
  }
  return groups;
}
