import { countLoggedBetween, firstLoggedAt, listFlaggedBetween } from '../store/recap-log.ts';
import type { FlaggedMessage } from '../store/recap-log.ts';
import { countBlocksBetween } from '../store/blocks.ts';
import { addDays, dateAt, DAYS_PER_WEEK, latestWeekday, timeOf } from './calendar.ts';
import type { Weekday } from './calendar.ts';

export interface WeekRecap {
  // The first and last day of the week, as calendar days.
  start: string;
  end: string;
  inProgress: boolean;
  previousWeek: string | null;
  nextWeek: string | null;
  // Shadow mode removed nothing all week, so `hidden` counts what would have been.
  shadow: boolean;
  hidden: number;
  // Null when there is no full week before this one to compare with.
  hiddenWeekBefore: number | null;
  days: { date: string; count: number }[];
  byCategory: { category: string; count: number }[];
  contacts: { id: string; count: number }[];
  checked: number;
  unchecked: number;
  warnings: number;
  blocks: number;
  nuisanceCalls: number;
}

interface WeekOptions {
  timeZone: string;
  now?: number;
}

function tally<K>(keys: K[]): [K, number][] {
  const counts = new Map<K, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a);
}

/** Any week that has a real removal is about those. Only without one is it about what shadow mode would have removed. */
function countedMessages(from: number, to: number): { shadow: boolean; messages: FlaggedMessage[] } {
  const flagged = listFlaggedBetween(from, to);
  const removed = flagged.filter((message) => !message.shadow);
  const shadow = removed.length === 0 && flagged.length > 0;
  return { shadow, messages: shadow ? flagged : removed };
}

/** The start of the last week that is over, for weeks starting on `weekday`. */
export function latestFullWeek(weekday: Weekday, { timeZone, now = Date.now() }: WeekOptions): string {
  return addDays(latestWeekday(weekday, dateAt(now, timeZone)), -DAYS_PER_WEEK);
}

/** What was moderated in the seven days from `start`. Messages restored since are left out, since they were not meant to be hidden. */
export function getWeekRecap(start: string, { timeZone, now = Date.now() }: WeekOptions): WeekRecap {
  const nextStart = addDays(start, DAYS_PER_WEEK);
  const weekBefore = addDays(start, -DAYS_PER_WEEK);
  const startOf = (date: string) => timeOf(date, 0, timeZone);
  const [from, to] = [startOf(start), startOf(nextStart)];
  const inProgress = to > now;
  const firstAt = firstLoggedAt();

  const { shadow, messages } = countedMessages(from, to);
  const before = countedMessages(startOf(weekBefore), from);
  const comparable = !inProgress && firstAt !== null && firstAt < startOf(addDays(weekBefore, 1)) && (messages.length === 0 || before.messages.length === 0 || before.shadow === shadow);
  const perDay = new Map(tally(messages.map(({ createdAt }) => dateAt(createdAt, timeZone))));

  return {
    start,
    end: addDays(nextStart, -1),
    inProgress,
    previousWeek: firstAt !== null && firstAt < from ? weekBefore : null,
    nextWeek: to <= now ? nextStart : null,
    shadow,
    hidden: messages.length,
    hiddenWeekBefore: comparable ? before.messages.length : null,
    days: Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(start, index)).map((date) => ({ date, count: perDay.get(date) ?? 0 })),
    byCategory: tally(messages.flatMap(({ category }) => category ?? [])).map(([category, count]) => ({ category, count })),
    contacts: tally(messages.map(({ contactId }) => contactId)).map(([id, count]) => ({ id, count })),
    blocks: countBlocksBetween(from, to),
    ...countLoggedBetween(from, to),
  };
}
