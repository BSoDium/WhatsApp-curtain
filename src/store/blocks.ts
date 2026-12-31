import { and, count, desc, eq, gte, inArray, isNull, lt, lte, sql } from 'drizzle-orm';
import { getOrm } from './db.ts';
import { blocks } from './schema.ts';
import type { BlockRecord } from '../types.ts';

/**
 * Opens a block record for a contact, due to expire at `unblockAt`
 * (a jittered timestamp — see docs/decisions.md "The block/unblock cycle is
 * itself a ban signal"), or never when it is null. `causeAuditLogId` is the
 * message whose strike set it off, so undoing that strike can lift it.
 */
export function createBlock(contactId: string, unblockAt: number | null, causeAuditLogId: number | null = null): number {
  const { lastInsertRowid } = getOrm()
    .insert(blocks)
    .values({ contact_id: contactId, blocked_at: Date.now(), unblock_at: unblockAt, cause_audit_log_id: causeAuditLogId, started_by_audit_log_id: causeAuditLogId })
    .run();
  return Number(lastInsertRowid);
}

/**
 * Returns the contact's current block record, or undefined if they aren't
 * currently blocked.
 */
export function getActiveBlock(contactId: string): BlockRecord | undefined {
  return getOrm()
    .select()
    .from(blocks)
    .where(and(eq(blocks.contact_id, contactId), isNull(blocks.unblocked_at)))
    .get();
}

/**
 * Returns every block record for a contact, resolved or not, newest first —
 * the history incremental block durations are derived from.
 */
export function getBlockHistory(contactId: string): BlockRecord[] {
  return getOrm().select().from(blocks).where(eq(blocks.contact_id, contactId)).orderBy(desc(blocks.blocked_at)).all();
}

/**
 * Returns every block record that hasn't been resolved yet.
 */
export function getActiveBlocks(): BlockRecord[] {
  return getOrm().select().from(blocks).where(isNull(blocks.unblocked_at)).all();
}

/**
 * Returns how many contacts are currently blocked, for the control app's
 * activity stats panel.
 */
export function countActiveBlocks(): number {
  const row = getOrm().select({ n: count() }).from(blocks).where(isNull(blocks.unblocked_at)).get();
  return row?.n ?? 0;
}

/** Which of these messages earned the strike that began a block, whatever became of that block. */
export function findBlockStarters(auditLogIds: number[]): Set<number> {
  if (auditLogIds.length === 0) return new Set();
  // Blocks from before started_by_audit_log_id only have the cause.
  const starter = sql<number>`coalesce(${blocks.started_by_audit_log_id}, ${blocks.cause_audit_log_id})`;
  const rows = getOrm().select({ id: starter }).from(blocks).where(inArray(starter, auditLogIds)).all();
  return new Set(rows.map(({ id }) => id));
}

/** How many blocks began in this time, ended since or not. */
export function countBlocksBetween(from: number, to: number): number {
  return getOrm().select({ n: count() }).from(blocks).where(and(gte(blocks.blocked_at, from), lt(blocks.blocked_at, to))).get()?.n ?? 0;
}

/**
 * Moves the end of a block that is still active. Returns whether it was. The
 * block is the operator's own decision from then on, so it no longer ends with
 * the strike that caused it.
 */
export function setUnblockAt(blockId: number, unblockAt: number | null): boolean {
  const { changes } = getOrm()
    .update(blocks)
    .set({ unblock_at: unblockAt, cause_audit_log_id: null })
    .where(and(eq(blocks.id, blockId), isNull(blocks.unblocked_at)))
    .run();
  return changes > 0;
}

/**
 * Returns every active block whose `unblock_at` has passed, for the
 * jittered unblock scheduler (docs/roadmap.md issue #8) to act on. A block
 * with no end date is never among them.
 */
export function getExpiredBlocks(now = Date.now()): BlockRecord[] {
  return getOrm()
    .select()
    .from(blocks)
    .where(and(isNull(blocks.unblocked_at), lte(blocks.unblock_at, now)))
    .all();
}

/**
 * Marks a block record as resolved once the contact has actually been
 * unblocked. Conditioned on the record still being active, so a duplicate
 * call (e.g. two overlapping scheduler ticks) is a safe no-op rather than
 * overwriting unblocked_at twice — returns whether this call was the one
 * that resolved it.
 */
export function markUnblocked(blockId: number): boolean {
  const { changes } = getOrm()
    .update(blocks)
    .set({ unblocked_at: Date.now() })
    .where(and(eq(blocks.id, blockId), isNull(blocks.unblocked_at)))
    .run();
  return changes > 0;
}
