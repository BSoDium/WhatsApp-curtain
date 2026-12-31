import { formatDuration } from './duration';
import type { MessageStrike } from './types';

export interface StrikeCount {
  kind: 'message' | 'call';
  count: number;
  limit: number;
}

interface StrikeTextOptions {
  // False where strikes lead to nothing, so there is no limit to measure them against.
  limited?: boolean;
}

/** "2 of 3 strikes", or "4 strikes" without a limit or past it. */
export function strikeText(count: number, limit: number, { limited = true }: StrikeTextOptions = {}): string {
  const outOf = limited && count <= limit;
  const noun = (outOf ? limit : count) === 1 ? 'strike' : 'strikes';
  return outOf ? `${count} of ${limit} ${noun}` : `${count} ${noun}`;
}

/** The counter that will lead to a block first, or undefined when both are at zero. */
export function closestToBlock(counts: StrikeCount[]): StrikeCount | undefined {
  return counts
    .filter(({ count }) => count > 0)
    .sort((a, b) => strikesLeft(a) - strikesLeft(b) || b.count - a.count)
    .at(0);
}

/** How many more lead to a block. Past the limit it is one: a contact unblocked early keeps their strikes, and the next one blocks them again. */
export function strikesLeft({ count, limit }: Pick<StrikeCount, 'count' | 'limit'>): number {
  return Math.max(1, limit - count);
}

export type StrikeEffect = 'blocks' | 'none' | 'unmoderated' | 'shadow' | 'blocked';

/** What the next strikes will do to a contact, in a sentence. */
export function strikeOutlook(messages: StrikeCount, calls: StrikeCount, effect: StrikeEffect): string {
  if (effect === 'blocked') return 'Already blocked.';
  if (effect === 'unmoderated') return 'No new ones while moderation is off.';
  if (effect === 'shadow') return 'No new ones in shadow mode.';
  if (effect === 'none') return 'They lead to nothing while automatic blocking is off.';
  const [left, callsLeft] = [strikesLeft(messages), strikesLeft(calls)];
  return `Blocked after ${left} more for messages or ${callsLeft} more for calls.`;
}

export function strikeExpiry(decayMs: number): string {
  return decayMs > 0 ? `One expires after ${formatDuration(decayMs)} without a new one.` : 'Strikes never expire.';
}

/** "Strike 3 of 3, led to a block", or "1 strike" when nobody noted which one it was. */
export function strikeTitle({ tally, blocked, undone }: Pick<MessageStrike, 'tally' | 'blocked' | 'undone'>): string {
  if (undone) return 'Strike taken back';
  return `${strikeNumber(tally)}${blocked ? ', led to a block' : ''}`;
}

function strikeNumber(tally: MessageStrike['tally']): string {
  if (!tally) return '1 strike';
  const { count, limit } = tally;
  return limit !== null && count <= limit ? `Strike ${count} of ${limit}` : `Strike ${count}`;
}
