import { expect, test } from 'vitest';
import { resultText, testCaption } from './modelTestText';
import type { ModelTestResult } from './types';

const result = (counts: Partial<ModelTestResult>): ModelTestResult => ({ model: 'm', asked: 10, correct: 10, missed: 0, wronglyFlagged: 0, unanswered: 0, medianMs: 900, error: null, gaveUp: false, ...counts });
const FINISHED = { messages: 10, running: false };
const RUNNING = { messages: 10, running: true };

test('says how a model did, and what it got wrong', () => {
  expect(resultText(result({}), FINISHED)).toBe('Right on 10 of 10, 0.9 s each.');
  expect(resultText(result({ correct: 9, missed: 1 }), FINISHED)).toBe('Right on 9 of 10, 0.9 s each. Let 1 through.');
  expect(resultText(result({ correct: 6, missed: 2, wronglyFlagged: 1, unanswered: 1 }), FINISHED)).toBe('Right on 6 of 10, 0.9 s each. Let 2 through, flagged 1 wrongly and gave no answer to 1.');
});

test('says how far the test is', () => {
  expect(resultText(result({ asked: 0, correct: 0 }), RUNNING)).toBe('Not tested yet');
  expect(resultText(result({ asked: 4, correct: 3 }), RUNNING)).toBe('Right on 3 of 4 so far');
  expect(resultText(result({}), RUNNING)).toBe('Right on 10 of 10, 0.9 s each.');
});

test('says why a model was given up on', () => {
  expect(resultText(result({ asked: 2, correct: 0, unanswered: 2, medianMs: null, gaveUp: true, error: 'LLM provider returned 429: slow down' }), FINISHED)).toBe("Stopped after 2 messages. The API's usage limit was reached.");
});

test('says what the test takes before it starts', () => {
  expect(testCaption({ messages: 10, test: null }, 3)).toMatch(/each model about 10 made-up messages, none of yours, in about 2 minutes/);
  expect(testCaption({ messages: 10, test: null }, 1)).toMatch(/the model about 10 .* 1 minute\./);
});
