import { createLogger } from '../cli/logger.ts';
import { emitControlEvent } from '../store/events.ts';
import { getRawSetting } from '../store/settings.ts';
import { apiHost, createBackgroundApiClient } from './llm-client.ts';
import { parseModelList } from './model-chain.ts';
import { MODEL_TEST_MESSAGES } from './model-test-messages.ts';
import { testModel, untested } from './model-test.ts';
import type { ModelTestResult } from './model-test.ts';

export interface ModelTestState {
  running: boolean;
  // In the order they are tested, the ones still waiting included.
  results: ModelTestResult[];
}

export type ModelTests = ReturnType<typeof createModelTests>;

type StartOutcome = { ok: true } | { ok: false; error: string };

// FreeLLMAPI's name for whichever of its models is free. One score for it would mix several models.
const ANY_MODEL = 'auto';

const logger = createLogger('model-tests');

function testableModels(): string[] {
  const chain = [getRawSetting('LLM_MODEL'), ...parseModelList(getRawSetting('LLM_BACKUP_MODELS'))];
  return [...new Set(chain)].filter((model) => model !== '' && model !== ANY_MODEL);
}

/**
 * Holds the one test of the API's models, running or finished. Like a rule
 * suggestion, it runs apart from any request and is kept in memory only. The
 * results count for the service they were measured on, so changing its address
 * drops them.
 */
export function createModelTests({ test = testModel }: { test?: typeof testModel } = {}) {
  let state: ModelTestState | null = null;
  let host: string | null = null;
  let run: AbortController | null = null;

  function update(next: ModelTestState | null): void {
    state = next;
    emitControlEvent('model-test');
  }

  function stop(finished: ModelTestResult[]): void {
    if (!run) return;
    run.abort();
    run = null;
    update(finished.length > 0 ? { running: false, results: finished } : null);
  }

  async function execute(models: string[], { signal }: AbortController): Promise<void> {
    const client = createBackgroundApiClient(signal);
    for (const model of models) {
      await test(model, {
        client,
        signal,
        onProgress: (result) => {
          if (signal.aborted || !state) return;
          if (apiHost() !== host) stop([]);
          else update({ ...state, results: state.results.map((other) => (other.model === model ? result : other)) });
        },
      });
      if (signal.aborted) return;
    }
  }

  function finish(thisRun: AbortController): void {
    if (thisRun.signal.aborted || !state) return;
    run = null;
    logger.info({ results: state.results }, 'model test finished');
    update({ ...state, running: false });
  }

  return {
    current: (): ModelTestState | null => (apiHost() === host ? state : null),

    /** Starts testing the saved models, replacing finished results. */
    start(): StartOutcome {
      if (run && apiHost() === host) return { ok: false, error: 'another model test is still running' };
      const models = testableModels();
      if (apiHost() === null || models.length === 0) return { ok: false, error: 'there is no API model to test' };
      run?.abort();
      const thisRun = new AbortController();
      run = thisRun;
      host = apiHost();
      update({ running: true, results: models.map(untested) });
      void execute(models, thisRun)
        .catch((err: unknown) => logger.error({ err }, 'model test failed'))
        .finally(() => finish(thisRun));
      return { ok: true };
    },

    /** Stops a running test. The models it was done with keep their results, which cost their share of the quota. */
    stop: () => stop(state?.results.filter(({ asked, gaveUp }) => gaveUp || asked === MODEL_TEST_MESSAGES.length) ?? []),
  };
}
