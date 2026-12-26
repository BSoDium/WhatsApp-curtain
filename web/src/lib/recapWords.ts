import { countOf } from './countOf';
import type { WeekRecap } from './types';

// The server names calendar days, which must not shift with the viewer's time zone.
const DAY_RANGE = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const DAY_RANGE_WITH_YEAR = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const WEEKDAY = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' });
const FULL_DAY = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** "Dec 14 – 20", with the year once it isn't this one. */
export function weekLabel({ start, end }: Pick<WeekRecap, 'start' | 'end'>, now = Date.now()): string {
  const format = end.startsWith(String(new Date(now).getFullYear())) ? DAY_RANGE : DAY_RANGE_WITH_YEAR;
  return format.formatRange(new Date(start), new Date(end));
}

export function weekdayLabel(date: string): string {
  return WEEKDAY.format(new Date(date));
}

export function dayLabel(date: string): string {
  return FULL_DAY.format(new Date(date));
}

export function hiddenLabel({ hidden, shadow }: Pick<WeekRecap, 'hidden' | 'shadow'>): string {
  const noun = hidden === 1 ? 'message' : 'messages';
  return shadow ? `${noun} would have been hidden` : `${noun} hidden`;
}

/** Under the headline number: how the week compares with the one before, or how it went when nothing was hidden. */
export function weekNote({ hidden, hiddenWeekBefore, inProgress, checked }: Pick<WeekRecap, 'hidden' | 'hiddenWeekBefore' | 'inProgress' | 'checked'>): string {
  if (hidden === 0) return checked === 0 ? 'No messages were received.' : `${countOf(checked, 'message')} checked, and none needed hiding.`;
  if (inProgress) return 'So far this week.';
  if (hiddenWeekBefore === null) return `Out of ${countOf(checked, 'message')} checked.`;
  const change = hidden - hiddenWeekBefore;
  if (change === 0) return 'As many as the week before.';
  return `${Math.abs(change)} ${change < 0 ? 'fewer' : 'more'} than the week before.`;
}
