import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { recapWeekFrom } from '../lib/recapMessage';
import { pushNotification } from './pushNotification';

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('an outage stays on screen, and its recovery replaces it', () => {
  const outage = pushNotification(JSON.stringify({ title: 'Down', body: 'Not moderated', urgent: true }));
  const recovery = pushNotification(JSON.stringify({ title: 'Back', body: 'Moderated again', urgent: false }));
  expect(outage).toMatchObject({ title: 'Down', options: { body: 'Not moderated', requireInteraction: true, renotify: true } });
  expect(recovery).toMatchObject({ title: 'Back', options: { requireInteraction: false, renotify: true } });
  expect(recovery.options.tag).toBe(outage.options.tag);
});

test('a weekly recap keeps its week for the tap, and leaves an outage on screen', () => {
  const recap = pushNotification(JSON.stringify({ title: '12 messages hidden this week', body: 'From 3 contacts', urgent: false, recapWeek: '2026-12-14' }));
  expect(recapWeekFrom(recap.options.data)).toBe('2026-12-14');
  expect(recap.options.tag).not.toBe(pushNotification(JSON.stringify({ title: 'Down', urgent: true })).options.tag);
});

test.each([undefined, '', 'not json', 'null', '"text"', '[]', '{}', '{"title":1,"body":2}'])('a broken payload still shows something: %s', (payload) => {
  const { title, options } = pushNotification(payload);
  expect(title).toBe('Curtain');
  expect(options.body).toMatch(/\w/);
  expect(options.requireInteraction).toBe(false);
});
