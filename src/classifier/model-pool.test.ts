import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ChatRequest, ChatResponse } from './llm-client.ts';
import type { ModelSource } from '../types.ts';
import { createModelPool, modelBehind } from './model-pool.ts';

const REQUEST: ChatRequest = { model: 'ignored', messages: [{ role: 'user', content: 'hi' }] };
const ROUTED: ModelSource = { backend: 'api', model: 'auto', answeredBy: 'vendor/model-a', host: 'router.example', router: { name: 'FreeLLMAPI', provider: 'vendor' }, fallbackError: null };
const MINUTE_MS = 60_000;

type Answer = (model: string, asked: string[]) => boolean;

function clientThat(answers: Answer, asked: string[]) {
  return {
    async chat({ model }: ChatRequest): Promise<ChatResponse> {
      asked.push(model);
      if (!answers(model, asked)) throw new Error('rate limited');
      return { message: { content: '{}' }, source: { ...ROUTED, model } };
    },
  };
}

function setUp(models: string[], answers: Answer, { patienceMs = 0, lastResort = false, cancelled = new AbortController().signal }: { patienceMs?: number | 'default'; lastResort?: boolean; cancelled?: AbortSignal } = {}) {
  const asked: string[] = [];
  const localAsked: string[] = [];
  const pool = createModelPool({
    models,
    client: clientThat(answers, asked),
    lastResort: lastResort ? { model: 'local', client: clientThat(() => true, localAsked) } : undefined,
    cancelled,
    retryWaitMs: 1,
    patienceMs: patienceMs === 'default' ? undefined : patienceMs,
  });
  // Two requests, as for a message judged under both rules.
  const judge = () =>
    pool.judge(async (client) => {
      try {
        await client.chat(REQUEST);
        await client.chat(REQUEST);
        return 'compared';
      } catch {
        return null;
      }
    });
  return { asked, localAsked, judge };
}

test('a comparison cut short by a limit starts again on the next model, which then keeps the work', async () => {
  const { asked, judge } = setUp(['a', 'b'], (model, calls) => model === 'b' || calls.length < 4);

  const judged = [await judge(), await judge(), await judge()];

  assert.deepEqual(judged.map((result) => result?.model), ['a', 'b', 'b']);
  assert.deepEqual(asked, ['a', 'a', 'a', 'a', 'b', 'b', 'b', 'b']);
});

test('goes back to an earlier model once the later ones fail', async () => {
  let limited = 'a';
  const { judge } = setUp(['a', 'b'], (model) => model !== limited);

  const first = await judge();
  limited = 'b';
  const second = await judge();

  assert.deepEqual([first?.model, second?.model], ['b', 'a']);
});

test("a router's own choice is asked for by name, until it fails", async () => {
  let isLimited = false;
  const { asked, judge } = setUp(['auto', 'b'], (model) => model !== 'vendor/model-a' || !isLimited);

  const first = await judge();
  isLimited = true;
  const second = await judge();

  assert.deepEqual([first?.model, second?.model], ['vendor/model-a', 'b']);
  assert.deepEqual(asked, ['auto', 'vendor/model-a', 'vendor/model-a', 'b', 'b']);
});

test('waits out a limit counted per minute when every model has one', async (t) => {
  const ROUND_MS = 20_000;
  t.mock.timers.enable({ apis: ['Date'] });
  const { asked, judge } = setUp(
    ['a', 'b'],
    (model) => {
      if (Date.now() >= MINUTE_MS) return true;
      if (model === 'b') t.mock.timers.tick(ROUND_MS);
      return false;
    },
    { patienceMs: 'default' },
  );

  const judged = await judge();

  assert.equal(judged?.model, 'a');
  assert.deepEqual(asked, ['a', 'b', 'a', 'b', 'a', 'b', 'a', 'a']);
});

test('gives up when all keep failing, and later comparisons fail at once', async () => {
  const { asked, judge } = setUp(['a', 'b'], () => false);

  assert.equal(await judge(), null);
  assert.equal(await judge(), null);

  assert.deepEqual(asked, ['a', 'b']);
});

test('the last resort does the rest once all others keep failing', async () => {
  const { asked, localAsked, judge } = setUp(['a', 'b'], () => false, { lastResort: true });

  const judged = [await judge(), await judge()];

  assert.deepEqual(judged.map((result) => result?.model), ['local', 'local']);
  assert.deepEqual([asked, localAsked], [['a', 'b'], ['local', 'local', 'local', 'local']]);
});

test('asks nobody else once cancelled', async () => {
  const controller = new AbortController();
  const { asked, localAsked, judge } = setUp(['a', 'b'], () => (controller.abort(), false), { lastResort: true, cancelled: controller.signal });

  assert.equal(await judge(), null);

  assert.deepEqual([asked, localAsked], [['a'], []]);
});

test("only a router's answer names another model than the one asked for", () => {
  assert.equal(modelBehind(ROUTED), 'vendor/model-a');
  assert.equal(modelBehind({ ...ROUTED, answeredBy: null }), 'auto');
  assert.equal(modelBehind({ ...ROUTED, model: 'gpt', answeredBy: 'gpt-2026-01-01', router: null }), 'gpt');
});
