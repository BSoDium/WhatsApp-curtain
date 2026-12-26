import type { AlertNotice } from '../alerts/ntfy.ts';
import type { WeekRecap } from './week-recap.ts';

const MOST_SHARE = 0.5;

function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function categoryLine({ byCategory, hidden }: WeekRecap): string {
  const [top] = byCategory;
  if (!top) return '';
  const name = top.category.trim().replace(/[\s_-]+/g, ' ').toLowerCase();
  return top.count / hidden >= MOST_SHARE ? `, mostly ${name}` : `, most often ${name}`;
}

function comparison({ hidden, hiddenWeekBefore }: WeekRecap): string {
  if (hiddenWeekBefore === null) return '';
  const change = hidden - hiddenWeekBefore;
  if (change === 0) return ' As many as the week before.';
  return ` ${Math.abs(change)} ${change < 0 ? 'fewer' : 'more'} than the week before.`;
}

/** Counts only: a lock screen or an ntfy topic is no place for names or messages. */
export function recapNotice(recap: WeekRecap): AlertNotice {
  const base = { urgent: false, recapWeek: recap.start };
  if (recap.hidden === 0) {
    return { ...base, title: 'A quiet week', body: `${plural(recap.checked, 'message')} checked, none hidden.` };
  }
  return {
    ...base,
    title: `${plural(recap.hidden, 'message')} ${recap.shadow ? 'would have been hidden' : 'hidden'} this week`,
    body: `From ${plural(recap.contacts.length, 'contact')}${categoryLine(recap)}.${comparison(recap)}`,
  };
}
