import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import type { ChatRequest } from './llm-client.ts';
import type { ModelTestResult } from './model-test.ts';

process.env.DB_PATH = 'data/test-model-test.test.sqlite';

const { testModel, untested } = await import('./model-test.ts');
const { createModelTests } = await import('./model-tests.ts');
const { MODEL_TEST_MESSAGES } = await import('./model-test-messages.ts');
const { setModelChain, setSetting } = await import('../store/settings.ts');

after(() => {
  for (const ext of ['', '-wal', '-shm']) rmSync(`${process.env.DB_PATH}${ext}`, { force: true });
});

const { signal } = new AbortController();
const isAsked = (request: ChatRequest, message: string) => request.messages.at(-1)?.content.includes(message) === true;
const expected = (request: ChatRequest) => MODEL_TEST_MESSAGES.find(({ message }) => isAsked(request, message))?.expectFlagged;

async function run(answer: (request: ChatRequest, index: number) => string): Promise<ModelTestResult[]> {
  const progress: ModelTestResult[] = [];
  let asked = 0;
  const chat = async (request: ChatRequest) => {
    const reply = answer(request, asked++);
    request.onExchange?.({ backend: 'api', request, reply, reasoning: null, answeredBy: null, error: null, durationMs: asked * 100 });
    return { message: { content: reply } };
  };
  await testModel('m', { client: { chat }, signal, onProgress: (result) => progress.push(result) });
  return progress;
}

test('asks about five messages to flag and five to leave alone', () => {
  assert.equal(MODEL_TEST_MESSAGES.length, 10);
  assert.equal(MODEL_TEST_MESSAGES.filter(({ expectFlagged }) => expectFlagged).length, 5);
});

test('counts the right answers, reports after each message, and measures the requests only', async () => {
  const progress = await run((request) => JSON.stringify({ flagged: expected(request) }));

  assert.deepEqual(progress.map(({ asked, correct }) => [asked, correct]), Array.from({ length: 10 }, (_, i) => [i + 1, i + 1]));
  assert.equal(progress.at(-1)?.medianMs, 600);
});

test('tells violations let through from harmless messages flagged', async () => {
  const letsAllThrough = (await run(() => '{"flagged":false}')).at(-1);
  const flagsAll = (await run(() => '{"flagged":true}')).at(-1);

  assert.deepEqual([letsAllThrough?.correct, letsAllThrough?.missed, letsAllThrough?.wronglyFlagged], [5, 5, 0]);
  assert.deepEqual([flagsAll?.correct, flagsAll?.missed, flagsAll?.wronglyFlagged], [5, 0, 5]);
});

test('gives up on a model after two failures in a row, but not after one', async () => {
  const failing = (indexes: number[]) => (request: ChatRequest, index: number) => {
    if (indexes.includes(index)) throw new Error('LLM provider returned 429');
    return JSON.stringify({ flagged: expected(request) });
  };

  const once = (await run(failing([2, 4]))).at(-1);
  const twice = (await run(failing([2, 3]))).at(-1);

  assert.deepEqual([once?.asked, once?.correct, once?.unanswered, once?.gaveUp], [10, 8, 2, false]);
  assert.deepEqual([twice?.asked, twice?.correct, twice?.gaveUp, twice?.error], [4, 2, true, 'LLM provider returned 429']);
});

function useApi(models: string[], url = 'https://api.example/v1'): void {
  setSetting('LLM_PROVIDER', 'openai');
  setSetting('LLM_BASE_URL', url);
  setModelChain(models);
}

/** A stand-in for testModel that waits until it is let go. */
function heldTest() {
  const tested: string[] = [];
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  const fake: typeof testModel = async (model, { onProgress }) => {
    tested.push(model);
    await gate;
    onProgress({ model, asked: 10, correct: 9, missed: 1, wronglyFlagged: 0, unanswered: 0, medianMs: 900, error: null, gaveUp: false });
  };
  return { tested, release, fake };
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

test('tests every saved model but "auto", one run at a time', async () => {
  useApi(['a', 'b', 'auto']);
  const { tested, release, fake } = heldTest();
  const tests = createModelTests({ test: fake });

  assert.equal(tests.start().ok, true);
  assert.equal(tests.start().ok, false);
  assert.deepEqual(tests.current()?.results.map(({ model, asked }) => [model, asked]), [['a', 0], ['b', 0]]);

  release();
  await settle();
  assert.deepEqual(tested, ['a', 'b']);
  assert.equal(tests.current()?.running, false);
  assert.deepEqual(tests.current()?.results.map(({ correct }) => correct), [9, 9]);
  assert.equal(tests.start().ok, true);
});

test('stops for good, and keeps only the results of models it was done with', async () => {
  useApi(['a', 'b', 'c']);
  const tested: string[] = [];
  const tests = createModelTests({
    test: async (model, { onProgress }) => {
      tested.push(model);
      onProgress({ ...untested(model), asked: model === 'a' ? 10 : 3 });
      if (model === 'b') tests.stop();
    },
  });

  tests.start();
  await settle();

  assert.deepEqual(tested, ['a', 'b']);
  assert.equal(tests.current()?.running, false);
  assert.deepEqual(tests.current()?.results.map(({ model }) => model), ['a']);

  tests.stop();
  assert.equal(tests.current()?.results.length, 1);
});

test('leaves nothing when stopped before a model was done', async () => {
  useApi(['a', 'b']);
  const { tested, release, fake } = heldTest();
  const tests = createModelTests({ test: fake });

  tests.start();
  tests.stop();
  release();
  await settle();

  assert.equal(tests.current(), null);
  assert.deepEqual(tested, ['a']);
});

test('drops results measured on another service', async () => {
  useApi(['a']);
  const { release, fake } = heldTest();
  const tests = createModelTests({ test: fake });
  tests.start();
  release();
  await settle();
  assert.notEqual(tests.current(), null);

  setSetting('LLM_BASE_URL', 'https://other.example/v1');
  assert.equal(tests.current(), null);
  assert.equal(tests.start().ok, true);
});

test('refuses to start without an API or without a model', () => {
  const tests = createModelTests({ test: async () => assert.fail('a model was asked') });
  useApi(['auto']);
  assert.equal(tests.start().ok, false);
  useApi(['a']);
  setSetting('LLM_PROVIDER', 'ollama');
  assert.equal(tests.start().ok, false);
  assert.equal(tests.current(), null);
});
