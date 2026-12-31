import { Ban, Undo2 } from 'lucide-react';
import { StrikeDial } from './StrikeDial';
import { strikeTitle } from '@/lib/strikes';
import type { MessageStrike } from '@/lib/types';

/** What a strike was for and what came of it, above the messages that share it. */
export function StrikeSummary({ strike }: { strike: MessageStrike }) {
  const { messages, blocked, undone } = strike;
  return (
    <div className="flex min-h-5 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground tabular-nums">
      <StrikeMark strike={strike} />
      <span className="font-semibold text-foreground">{strikeTitle(strike)}</span>
      <span>
        for {messages} {messages === 1 ? 'message' : 'messages'}
        {blocked && !undone && ', led to a block'}
      </span>
    </div>
  );
}

function StrikeMark({ strike: { tally, blocked, undone } }: { strike: MessageStrike }) {
  if (undone) return <Undo2 className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />;
  if (blocked) return <Ban className="size-3.5 shrink-0 text-warning" strokeWidth={2.5} aria-hidden="true" />;
  return tally?.limit ? <StrikeDial count={tally.count} limit={tally.limit} /> : null;
}
