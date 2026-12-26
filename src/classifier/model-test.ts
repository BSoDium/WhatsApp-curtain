import { classifyMessage } from './classifier.ts';
import { median } from './eval-score.ts';
import { MODEL_TEST_MESSAGES, MODEL_TEST_POLICY } from './model-test-messages.ts';
import type { LlmClient } from './llm-client.ts';

export interface ModelTestResult {
  model: string;
  // How many messages it was asked about so far.
  asked: number;
  correct: number;
  // Violations it let through, and harmless messages it flagged.
  missed: number;
  wronglyFlagged: number;
  // Messages it gave no usable answer to.
  unanswered: number;
  // Of the answers, without the time spent waiting for a turn.
  medianMs: number | null;
  // Why it gave no answer, the last time it didn't.
  error: string | null;
  // Whether the rest was skipped because it stopped answering.
  gaveUp: boolean;
}

interface ModelTestOptions {
  client: Pick<LlmClient, 'chat'>;
  signal: AbortSignal;
  onProgress: (result: ModelTestResult) => void;
}

// A model over its limit answers nothing more, and some services count the refused requests too.
const FAILURES_BEFORE_GIVING_UP = 2;

export function untested(model: string): ModelTestResult {
  return { model, asked: 0, correct: 0, missed: 0, wronglyFlagged: 0, unanswered: 0, medianMs: null, error: null, gaveUp: false };
}

/** Asks one model about the test messages, one at a time, and reports after each. */
export async function testModel(model: string, { client, signal, onProgress }: ModelTestOptions): Promise<void> {
  const durations: number[] = [];
  let result = untested(model);
  let failuresInARow = 0;
  for (const { message, history, expectFlagged } of MODEL_TEST_MESSAGES) {
    let durationMs = 0;
    const verdict = await classifyMessage(
      { message, history, model },
      { client: { ...client, listModels: async () => [] }, policy: MODEL_TEST_POLICY, onExchange: (exchange) => (durationMs = exchange.durationMs) },
    );
    if (signal.aborted) return;

    result = { ...result, asked: result.asked + 1 };
    if (verdict.ok) {
      failuresInARow = 0;
      durations.push(durationMs);
      result.medianMs = median(durations);
      if (verdict.flagged === expectFlagged) result.correct += 1;
      else if (expectFlagged) result.missed += 1;
      else result.wronglyFlagged += 1;
    } else {
      failuresInARow += 1;
      result.unanswered += 1;
      result.error = verdict.error;
      result.gaveUp = failuresInARow === FAILURES_BEFORE_GIVING_UP && result.asked < MODEL_TEST_MESSAGES.length;
    }
    onProgress(result);
    if (result.gaveUp) return;
  }
}
