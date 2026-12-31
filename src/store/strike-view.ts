import { findBlockStarters } from './blocks.ts';
import { countRemovedAfter, findStrikeIncident, WARNING_WITHDRAWN_ACTION } from './incidents.ts';
import type { Incident } from './incidents.ts';
import type { AuditLogRecord, StrikeTally } from '../types.ts';

export interface StrikeView {
  // The message that earned the strike. Entries with the same id share it.
  id: number;
  // null for a strike from before this was recorded.
  tally: StrikeTally | null;
  messages: number;
  blocked: boolean;
  // Every message it was given for turned out to be a mistake.
  undone: boolean;
}

/** The strike behind each of these entries that has one, keyed by entry id. */
export function viewStrikes(entries: AuditLogRecord[]): Map<number, StrikeView> {
  const incidents = new Map<number, Incident>();
  for (const entry of entries) {
    const incident = findStrikeIncident(entry);
    if (incident) incidents.set(entry.id, incident);
  }

  const byOpener = new Map([...incidents.values()].map((incident) => [incident.opener.id, incident]));
  const blockStarters = findBlockStarters([...byOpener.keys()]);
  const views = new Map(
    [...byOpener].map(([id, incident]): [number, StrikeView] => [
      id,
      {
        id,
        tally: incident.opener.strike,
        messages: incident.removed.length + countRemovedAfter(incident),
        blocked: blockStarters.has(id),
        undone: incident.warning.action === WARNING_WITHDRAWN_ACTION,
      },
    ]),
  );
  return new Map([...incidents].flatMap(([entryId, { opener }]) => {
    const view = views.get(opener.id);
    return view ? [[entryId, view] as const] : [];
  }));
}
