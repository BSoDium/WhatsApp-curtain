import { and, asc, count, desc, eq, gt, gte, inArray, lt, lte, min, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import { getOrm } from './db.ts';
import { auditLog } from './schema.ts';
import { getNumberSetting } from './settings.ts';
import type { AuditLogRecord } from '../types.ts';

const STRIKE_OPENER_ACTION = 'delete+warn';
const GROUPED_ACTION = 'delete';
const WARN_FAILED_ACTION = 'warn_failed';
const REMOVED_ACTIONS = [STRIKE_OPENER_ACTION, GROUPED_ACTION];
export const WARNING_SENT_ACTION = 'warning_sent';
export const WARNING_WITHDRAWN_ACTION = 'warning_withdrawn';
const WARNING_ACTIONS = [WARNING_SENT_ACTION, WARNING_WITHDRAWN_ACTION];

/** The messages one warning covered, which share a single strike. */
export interface Incident {
  opener: AuditLogRecord;
  warning: AuditLogRecord;
  removed: AuditLogRecord[];
}

// A warning goes to the chat it is about, so the numbers of a merged contact never share an incident.
function inSameChat({ contact_id, chat_id }: AuditLogRecord): SQL | undefined {
  return and(eq(auditLog.contact_id, contact_id), sql`${auditLog.chat_id} IS ${chat_id}`);
}

// A strike whose warning was never logged must not take the one of the next strike.
function findWarningAfter(opener: AuditLogRecord): AuditLogRecord | undefined {
  const next = getOrm()
    .select()
    .from(auditLog)
    .where(and(inSameChat(opener), inArray(auditLog.action, [...WARNING_ACTIONS, STRIKE_OPENER_ACTION]), gt(auditLog.id, opener.id)))
    .orderBy(asc(auditLog.id))
    .limit(1)
    .get();
  return next?.action === STRIKE_OPENER_ACTION ? undefined : next;
}

/** When each strike that has not been undone was recorded, oldest first: its warning is logged with it. */
export function listStandingStrikeTimes(contactId: string, since: number): number[] {
  return getOrm()
    .select({ time: auditLog.created_at })
    .from(auditLog)
    .where(and(eq(auditLog.contact_id, contactId), eq(auditLog.action, WARNING_SENT_ACTION), gte(auditLog.created_at, since)))
    .orderBy(asc(auditLog.id))
    .all()
    .map(({ time }) => time);
}

/**
 * Finds the incident a removed message belongs to. The pipeline logs a burst's
 * removals, then its warning, so everything from the opener up to that warning
 * shares its strike. Null for a message removed later, while the warning was
 * still recent: it earned no strike and no warning of its own.
 */
export function findIncident(row: AuditLogRecord): Incident | null {
  if (!REMOVED_ACTIONS.includes(row.action)) return null;
  const orm = getOrm();
  const opener = orm
    .select()
    .from(auditLog)
    .where(and(inSameChat(row), eq(auditLog.action, STRIKE_OPENER_ACTION), lte(auditLog.id, row.id)))
    .orderBy(desc(auditLog.id))
    .limit(1)
    .get();
  const warning = opener && findWarningAfter(opener);
  if (!warning || row.id > warning.id) return null;

  const removed = orm
    .select()
    .from(auditLog)
    .where(and(inSameChat(row), inArray(auditLog.action, REMOVED_ACTIONS), gte(auditLog.id, opener.id), lt(auditLog.id, warning.id)))
    .orderBy(asc(auditLog.id))
    .all();
  return { opener, warning, removed };
}

/**
 * Finds the incident a warning was sent for by the warning's WhatsApp id, or
 * null when that id is not a warning. The id alone decides: a reaction names
 * its chat by phone number or by @lid, and the latter may not be known yet.
 */
export function findIncidentByWarning(warningWaMessageId: string): Incident | null {
  const warning = getOrm()
    .select()
    .from(auditLog)
    .where(and(eq(auditLog.wa_message_id, warningWaMessageId), inArray(auditLog.action, WARNING_ACTIONS)))
    .get();
  return warning ? findIncidentOf(warning) : null;
}

function findIncidentOf(warning: AuditLogRecord): Incident | null {
  const opener = getOrm()
    .select()
    .from(auditLog)
    .where(and(inSameChat(warning), eq(auditLog.action, STRIKE_OPENER_ACTION), lt(auditLog.id, warning.id)))
    .orderBy(desc(auditLog.id))
    .limit(1)
    .get();
  const incident = opener && findIncident(opener);
  return incident && incident.warning.id === warning.id ? incident : null;
}

// Messages removed soon after a warning go with its strike instead of earning one, whichever of the contact's numbers they came from.
function findIncidentStillOpen(row: AuditLogRecord): Incident | null {
  const last = getOrm()
    .select()
    .from(auditLog)
    .where(and(eq(auditLog.contact_id, row.contact_id), inArray(auditLog.action, [...WARNING_ACTIONS, STRIKE_OPENER_ACTION, WARN_FAILED_ACTION]), lt(auditLog.id, row.id)))
    .orderBy(desc(auditLog.id))
    .limit(1)
    .get();
  if (!last || !WARNING_ACTIONS.includes(last.action) || !isWithinCooldown(row, last)) return null;
  return findIncidentOf(last);
}

// A burst is logged as plain deletions until its own warning is out, so without this it would pass for part of an older strike meanwhile.
function isWithinCooldown(row: AuditLogRecord, warning: AuditLogRecord): boolean {
  return row.created_at < warning.created_at + getNumberSetting('STRIKE_COOLDOWN_MS');
}

/** The incident whose strike accounts for this row: a message removed under it, or removed soon after its warning, or the warning itself. */
export function findStrikeIncident(row: AuditLogRecord): Incident | null {
  if (WARNING_ACTIONS.includes(row.action)) return findIncidentOf(row);
  if (!REMOVED_ACTIONS.includes(row.action)) return null;
  return findIncident(row) ?? (row.action === STRIKE_OPENER_ACTION ? null : findIncidentStillOpen(row));
}

/** How many messages were removed soon after this incident's warning, on top of those it covered. */
export function countRemovedAfter({ warning }: Incident): number {
  const orm = getOrm();
  const inContact = eq(auditLog.contact_id, warning.contact_id);
  const nextOpener = orm
    .select({ id: min(auditLog.id) })
    .from(auditLog)
    .where(and(inContact, inArray(auditLog.action, [...WARNING_ACTIONS, STRIKE_OPENER_ACTION, WARN_FAILED_ACTION]), gt(auditLog.id, warning.id)))
    .get()?.id;
  return orm
    .select({ n: count() })
    .from(auditLog)
    .where(
      and(
        inContact,
        eq(auditLog.action, GROUPED_ACTION),
        gt(auditLog.id, warning.id),
        nextOpener == null ? undefined : lt(auditLog.id, nextOpener),
        lt(auditLog.created_at, warning.created_at + getNumberSetting('STRIKE_COOLDOWN_MS')),
      ),
    )
    .get()?.n ?? 0;
}
