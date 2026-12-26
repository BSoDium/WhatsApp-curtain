import { expect, test } from 'vitest';
import { errorMessage, friendlyError } from './errorMessage';

test.each([
  ['Request failed (500)', /^Something went wrong on the server/],
  ['Request failed (502)', /restarting/],
  ['internal error', /^Something went wrong on the server/],
  ['Failed to fetch', /^Curtain can't be reached/],
  ['Load failed', /^Curtain can't be reached/],
  ['fetch failed', /AI model's server/],
  ['connect ECONNREFUSED 127.0.0.1:11434', /AI model's server/],
  ['LLM provider returned 401: {"error":"Invalid API key"}', /refused the key/],
  ['LLM provider returned 429: {"error":"quota"}', /usage limit/],
  ['The operation was aborted due to timeout', /too long/],
  ['One of them is blocked, and blocking the other failed: Connection Closed', /^WhatsApp wasn't connected/],
])('%s', (raw, friendly) => {
  expect(friendlyError(raw)).toMatch(friendly);
});

test('several failures are not described by the first of them', () => {
  expect(friendlyError('gpt-oss-120b: LLM provider returned 429; auto: LLM provider returned 401')).toBe('None of the API models could answer.');
  expect(friendlyError('LLM provider returned 429; local fallback: fetch failed')).toBe('Neither the API nor the local model could answer.');
});

test('a text it does not know is kept, as a sentence', () => {
  expect(friendlyError('These are already the same contact')).toBe('These are already the same contact.');
  expect(friendlyError('must be a number')).toBe('Must be a number.');
  expect(friendlyError('One of these contacts was just merged. Try again.')).toBe('One of these contacts was just merged. Try again.');
  expect(errorMessage('plain string')).toBe('Plain string.');
});
