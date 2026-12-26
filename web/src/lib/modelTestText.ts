import { countOf } from './countOf';
import { friendlyError } from './errorMessage';
import type { ModelTestResult, ModelTestStatus } from './types';

// The server leaves 4 seconds between two requests, longer than most models take to answer.
const SECONDS_PER_MESSAGE = 4;
const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1000;

function mistakes({ missed, wronglyFlagged, unanswered }: ModelTestResult): string {
  const parts = [missed > 0 && `let ${missed} through`, wronglyFlagged > 0 && `flagged ${wronglyFlagged} wrongly`, unanswered > 0 && `gave no answer to ${unanswered}`].filter((part) => part !== false);
  if (parts.length === 0) return '';
  const listed = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
  return ` ${listed.charAt(0).toUpperCase()}${listed.slice(1)}.`;
}

/** How one model does in the test, or did. */
export function resultText(result: ModelTestResult, { messages, running }: { messages: number; running: boolean }): string {
  const { asked, correct, medianMs, error, gaveUp } = result;
  if (gaveUp) return `Stopped after ${countOf(asked, 'message')}. ${friendlyError(error ?? '')}`;
  if (running && asked === 0) return 'Not tested yet';
  if (running && asked < messages) return `Right on ${correct} of ${asked} so far`;
  const speed = medianMs === null ? '' : `, ${(medianMs / MS_PER_SECOND).toFixed(1)} s each`;
  return `Right on ${correct} of ${messages}${speed}.${mistakes(result)}`;
}

/** What the test takes, before it is started, and how far to trust it after. */
export function testCaption({ messages, test }: ModelTestStatus, modelCount: number): string {
  if (test?.running) return 'You can leave this page, the test goes on without it.';
  if (test) return `These are ${messages} tricky made-up messages, so one more or one less says little. Testing again counts towards today's limit too.`;
  const minutes = Math.ceil((modelCount * messages * SECONDS_PER_MESSAGE) / SECONDS_PER_MINUTE);
  const each = modelCount === 1 ? 'the model' : 'each model';
  return `The test asks ${each} about ${messages} made-up messages, none of yours, in about ${countOf(minutes, 'minute')}. On a free plan, they count towards today's limit.`;
}
