import { ANY_MODEL, parseModelNames } from '@/lib/modelChain';
import type { ModelTestResult, ModelTestStatus } from '@/lib/types';
import type { DemoBackend } from './backend';

const MESSAGES = 10;
// Faster than the real 4 seconds, so that a visitor sees the end of it.
const ANSWER_MS = 700;

type Outcome = 'correct' | 'missed' | 'wronglyFlagged';

// Made up. Which messages each place in the list gets wrong, by their position in the test.
const MISTAKES: Record<number, Outcome>[] = [{}, { 6: 'missed' }, { 2: 'missed', 5: 'wronglyFlagged' }];
const MEDIAN_MS = [900, 1600, 700];

/** Mirrors src/classifier/model-tests.ts. The demo has no model to ask, so the scores are invented. */
export class DemoModelTest {
  private test: ModelTestStatus['test'] = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly backend: DemoBackend;

  constructor(backend: DemoBackend) {
    this.backend = backend;
  }

  status(): ModelTestStatus {
    return { messages: MESSAGES, test: this.test };
  }

  start(): boolean {
    if (this.test?.running) return false;
    const models = parseModelNames(`${this.backend.settingValue('LLM_MODEL')},${this.backend.settingValue('LLM_BACKUP_MODELS')}`).filter((name) => name !== ANY_MODEL);
    this.update({
      running: true,
      results: models.map((model) => ({ model, asked: 0, correct: 0, missed: 0, wronglyFlagged: 0, unanswered: 0, medianMs: null, error: null, gaveUp: false })),
    });
    this.timer = setTimeout(() => this.ask(0), ANSWER_MS);
    return true;
  }

  stop(): void {
    if (!this.test?.running) return;
    clearTimeout(this.timer);
    const finished = this.test.results.filter(({ asked }) => asked === MESSAGES);
    this.update(finished.length > 0 ? { running: false, results: finished } : null);
  }

  private ask(step: number): void {
    if (!this.test) return;
    const place = Math.floor(step / MESSAGES);
    const outcome = MISTAKES[place % MISTAKES.length][step % MESSAGES] ?? 'correct';
    const results = this.test.results.map((result, index): ModelTestResult =>
      index === place ? { ...result, asked: result.asked + 1, [outcome]: result[outcome] + 1, medianMs: MEDIAN_MS[place % MEDIAN_MS.length] } : result,
    );
    const running = step + 1 < results.length * MESSAGES;
    this.update({ running, results });
    if (running) this.timer = setTimeout(() => this.ask(step + 1), ANSWER_MS);
  }

  private update(next: ModelTestStatus['test']): void {
    this.test = next;
    this.backend.emit('model-test');
  }
}
