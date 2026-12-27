import { setTimeout as sleep } from 'node:timers/promises';
import { createLogger } from '../cli/logger.ts';
import { ANY_MODEL } from './model-chain.ts';
import type { ChatRequest, LlmClient } from './llm-client.ts';
import type { ModelSource } from '../types.ts';

type Chat = Pick<LlmClient, 'chat'>;

export interface ModelPool {
  /**
   * Runs one comparison, every request of it on the same model. `compare`
   * returns null when that model failed it, and is then run again from the
   * start on the next one. Null when none could finish it.
   */
  judge<T>(compare: (client: Chat) => Promise<T | null>): Promise<{ value: T; model: string } | null>;
}

interface ModelPoolOptions {
  // In order of preference.
  models: string[];
  client: Chat;
  // Asked only once every model above has failed for `patienceMs`.
  lastResort?: { model: string; client: Chat };
  cancelled: AbortSignal;
  retryWaitMs?: number;
  patienceMs?: number;
}

const logger = createLogger('model-pool');

const RETRY_WAIT_MS = 20_000;
// More than a minute, since free plans count tokens per minute and one or two messages can use them all.
const PATIENCE_MS = 70_000;

/** The model to ask for by name, to get the one behind this reply again. Only a router answers with another one than it was asked for. */
export function modelBehind({ router, answeredBy, model }: ModelSource): string {
  return router ? (answeredBy ?? model) : model;
}

function isRouterChoice(model: string): boolean {
  return model === ANY_MODEL || model.startsWith(`${ANY_MODEL}:`);
}

/**
 * Models that share the work of comparing verdicts. Two verdicts only compare
 * when one model gave both, so a model is replaced between comparisons, never
 * within one. The one that answers is kept until it fails, and the next takes
 * over at once. Only when all of them fail is there a wait, long enough for a
 * limit per minute to pass. After that the last resort does the rest, or later
 * comparisons fail at once.
 */
export function createModelPool({ models, client, lastResort, cancelled, retryWaitMs = RETRY_WAIT_MS, patienceMs = PATIENCE_MS }: ModelPoolOptions): ModelPool {
  let turn = 0;
  // The model a router picked, asked for by name from then on.
  let picked: string | null = null;
  let givenUp = false;

  const currentModel = () => picked ?? models[turn];

  const current: Chat = {
    async chat(request: ChatRequest) {
      const reply = await client.chat({ ...request, model: currentModel() });
      if (isRouterChoice(currentModel()) && reply.source) picked = modelBehind(reply.source);
      return reply;
    },
  };

  function moveOn(): void {
    const failed = currentModel();
    turn = (turn + 1) % models.length;
    picked = null;
    logger.warn({ failed, next: currentModel() }, 'a model failed a comparison');
  }

  async function askEach<T>(compare: (client: Chat) => Promise<T | null>): Promise<{ value: T; model: string } | null> {
    for (let asked = 0; asked < models.length && !cancelled.aborted; asked++) {
      const value = await compare(current);
      if (value !== null) return { value, model: currentModel() };
      if (!cancelled.aborted) moveOn();
    }
    return null;
  }

  async function askLastResort<T>(compare: (client: Chat) => Promise<T | null>): Promise<{ value: T; model: string } | null> {
    if (!lastResort || cancelled.aborted) return null;
    const { model, client: lastClient } = lastResort;
    const value = await compare({ chat: (request) => lastClient.chat({ ...request, model }) });
    return value === null ? null : { value, model };
  }

  return {
    async judge(compare) {
      const startedAt = Date.now();
      while (!givenUp && !cancelled.aborted) {
        const judged = await askEach(compare);
        if (judged) return judged;
        if (Date.now() - startedAt >= patienceMs) {
          givenUp = true;
          logger.warn({ models, lastResort: lastResort?.model ?? null }, 'every model kept failing');
        } else {
          await sleep(retryWaitMs, undefined, { signal: cancelled }).catch(() => {});
        }
      }
      return askLastResort(compare);
    },
  };
}
