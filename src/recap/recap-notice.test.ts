import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recapNotice } from './recap-notice.ts';
import type { WeekRecap } from './week-recap.ts';

const RECAP: WeekRecap = {
  start: '2026-12-14',
  end: '2026-12-20',
  inProgress: false,
  previousWeek: null,
  nextWeek: null,
  shadow: false,
  hidden: 12,
  hiddenWeekBefore: 16,
  days: [],
  byCategory: [{ category: 'guilt_tripping', count: 8 }, { category: 'spam', count: 4 }],
  contacts: [{ id: 'a', count: 7 }, { id: 'b', count: 4 }, { id: 'c', count: 1 }],
  checked: 312,
  unchecked: 0,
  warnings: 0,
  blocks: 0,
  nuisanceCalls: 0,
};

test('says how many, from how many, mostly what, and how it compares', () => {
  assert.deepEqual(recapNotice(RECAP), {
    title: '12 messages hidden this week',
    body: 'From 3 contacts, mostly guilt tripping. 4 fewer than the week before.',
    urgent: false,
    recapWeek: '2026-12-14',
  });
});

test('never names a contact', () => {
  const { title, body } = recapNotice({ ...RECAP, contacts: [{ id: '33612345678@s.whatsapp.net', count: 12 }] });
  assert.doesNotMatch(title + body, /336/);
});

test('words one message, shadow mode and a quiet week', () => {
  const one = { ...RECAP, hidden: 1, hiddenWeekBefore: null, byCategory: [], contacts: [{ id: 'a', count: 1 }] };
  assert.deepEqual([recapNotice(one).title, recapNotice(one).body], ['1 message hidden this week', 'From 1 contact.']);
  assert.equal(recapNotice({ ...RECAP, shadow: true }).title, '12 messages would have been hidden this week');
  const quiet = recapNotice({ ...RECAP, hidden: 0, byCategory: [], contacts: [] });
  assert.deepEqual([quiet.title, quiet.body], ['A quiet week', '312 messages checked, none hidden.']);
});
