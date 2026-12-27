import { and, eq, gte, inArray, isNull, lt, min, ne, or, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import { getOrm } from './db.ts';
import { auditLog, corrections } from './schema.ts';

export interface FlaggedMessage {
  contactId: string;
  category: string | null;
  createdAt: number;
  shadow: boolean;
}

const REMOVED_ACTIONS = ['delete+warn', 'delete', 'warn_failed'];
const SHADOW_ACTION = 'shadow';
const CHECKED_ACTIONS = [...REMOVED_ACTIONS, SHADOW_ACTION, 'delete_failed', 'none'];
const UNCHECKED_ACTION = 'classifier_error';
const WARNING_SENT_ACTION = 'warning_sent';
const NUISANCE_CALL_ACTION = 'call_nuisance_warned';

function loggedBetween(from: number, to: number): SQL | undefined {
  return and(gte(auditLog.created_at, from), lt(auditLog.created_at, to));
}

/** Every message removed in this time, or that shadow mode would have removed, except those marked as mistakes. */
export function listFlaggedBetween(from: number, to: number): FlaggedMessage[] {
  return getOrm()
    .select({ contactId: auditLog.contact_id, category: auditLog.category, createdAt: auditLog.created_at, action: auditLog.action })
    .from(auditLog)
    .leftJoin(corrections, eq(corrections.audit_log_id, auditLog.id))
    .where(and(loggedBetween(from, to), eq(auditLog.flagged, 1), inArray(auditLog.action, [...REMOVED_ACTIONS, SHADOW_ACTION]), or(isNull(corrections.kind), ne(corrections.kind, 'false_positive'))))
    .all()
    .map(({ action, ...message }) => ({ ...message, shadow: action === SHADOW_ACTION }));
}

export function countLoggedBetween(from: number, to: number): { checked: number; unchecked: number; warnings: number; nuisanceCalls: number } {
  const countOf = (actions: string[]) => sql<number>`COALESCE(SUM(CASE WHEN ${inArray(auditLog.action, actions)} THEN 1 ELSE 0 END), 0)`;
  const counts = getOrm()
    .select({ checked: countOf(CHECKED_ACTIONS), unchecked: countOf([UNCHECKED_ACTION]), warnings: countOf([WARNING_SENT_ACTION]), nuisanceCalls: countOf([NUISANCE_CALL_ACTION]) })
    .from(auditLog)
    .where(loggedBetween(from, to))
    .get();
  return counts ?? { checked: 0, unchecked: 0, warnings: 0, nuisanceCalls: 0 };
}

export function firstLoggedAt(): number | null {
  return getOrm().select({ at: min(auditLog.created_at) }).from(auditLog).get()?.at ?? null;
}
