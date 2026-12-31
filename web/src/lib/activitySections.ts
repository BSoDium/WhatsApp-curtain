import type { AuditLogEntry, MessageStrike } from './types';

export interface ActivitySection {
  // Null for a run of entries that no strike came of.
  strike: MessageStrike | null;
  entries: AuditLogEntry[];
}

/** Brings the entries that share a strike together, where the newest of them stands, and keeps the others in runs between them. Everything stays newest first. */
export function activitySections(entries: AuditLogEntry[]): ActivitySection[] {
  const sections: ActivitySection[] = [];
  const byStrike = new Map<number, ActivitySection>();
  for (const entry of entries) {
    const strike = entry.strike ?? null;
    const last = sections.at(-1);
    const known = strike ? byStrike.get(strike.id) : last?.strike === null ? last : undefined;
    if (known) {
      known.entries.push(entry);
      continue;
    }
    const section = { strike, entries: [entry] };
    sections.push(section);
    if (strike) byStrike.set(strike.id, section);
  }
  return sections;
}
