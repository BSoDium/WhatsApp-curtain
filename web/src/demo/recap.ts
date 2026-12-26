import type { AuditLogEntry, WeekRecap } from '@/lib/types';
import { isRemoved } from '@/lib/feedback';

const DAYS_PER_WEEK = 7;
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const CHECKED_ACTIONS: ReadonlySet<string> = new Set(['delete+warn', 'delete', 'warn_failed', 'delete_failed', 'shadow', 'none']);

function dateOf(time: Date): string {
  return [time.getFullYear(), String(time.getMonth() + 1).padStart(2, '0'), String(time.getDate()).padStart(2, '0')].join('-');
}

// Local midnight, `days` after a date.
function dayAfter(date: string, days: number): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day + days);
}

function latestFullWeek(weekday: string, now: number): string {
  const today = new Date(now);
  const sinceStart = (today.getDay() - WEEKDAYS.indexOf(weekday) + DAYS_PER_WEEK) % DAYS_PER_WEEK;
  return dateOf(dayAfter(dateOf(today), -sinceStart - DAYS_PER_WEEK));
}

function tally(keys: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a);
}

/** Mirrors src/recap/week-recap.ts, in the browser's own time zone. */
export function demoRecap(audit: AuditLogEntry[], blockedAt: number[], requestedWeek: string | null, weekday: string, now: number): WeekRecap {
  const start = requestedWeek ?? latestFullWeek(weekday, now);
  const timeAfter = (days: number) => dayAfter(start, days).getTime();
  const logged = (from: number, to: number) => audit.filter(({ createdAt }) => createdAt >= from && createdAt < to);
  const hiddenIn = (entries: AuditLogEntry[]) => {
    const flagged = entries.filter((entry) => entry.flagged && entry.feedback?.kind !== 'false_positive' && (isRemoved(entry) || entry.action === 'shadow'));
    const removed = flagged.filter(isRemoved);
    return removed.length > 0 ? { shadow: false, messages: removed } : { shadow: flagged.length > 0, messages: flagged };
  };

  const [from, to] = [timeAfter(0), timeAfter(DAYS_PER_WEEK)];
  const entries = logged(from, to);
  const { shadow, messages } = hiddenIn(entries);
  const before = hiddenIn(logged(timeAfter(-DAYS_PER_WEEK), from));
  const firstAt = audit[0]?.createdAt ?? Infinity;
  const comparable = to <= now && firstAt < timeAfter(1 - DAYS_PER_WEEK) && (messages.length === 0 || before.messages.length === 0 || before.shadow === shadow);
  const perDay = new Map(tally(messages.map(({ createdAt }) => dateOf(new Date(createdAt)))));
  const nameOf = new Map(messages.map(({ contactId, contactName }) => [contactId, contactName]));
  const countAction = (action: string) => entries.filter((entry) => entry.action === action).length;

  return {
    start,
    end: dateOf(dayAfter(start, DAYS_PER_WEEK - 1)),
    inProgress: to > now,
    previousWeek: firstAt < from ? dateOf(dayAfter(start, -DAYS_PER_WEEK)) : null,
    nextWeek: to <= now ? dateOf(dayAfter(start, DAYS_PER_WEEK)) : null,
    shadow,
    hidden: messages.length,
    hiddenWeekBefore: comparable ? before.messages.length : null,
    days: Array.from({ length: DAYS_PER_WEEK }, (_, index) => dateOf(dayAfter(start, index))).map((date) => ({ date, count: perDay.get(date) ?? 0 })),
    byCategory: tally(messages.flatMap(({ category }) => category ?? [])).map(([category, count]) => ({ category, count })),
    contacts: tally(messages.map(({ contactId }) => contactId)).map(([id, count]) => ({ id, name: nameOf.get(id) ?? id, count })),
    checked: entries.filter(({ action }) => CHECKED_ACTIONS.has(action)).length,
    unchecked: countAction('classifier_error'),
    warnings: countAction('warning_sent'),
    blocks: blockedAt.filter((at) => at >= from && at < to).length,
    nuisanceCalls: countAction('call_nuisance_warned'),
  };
}
