import { Ban, MessageSquare, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MessageStrike } from '@/lib/types';

const ICON = { className: 'size-5', strokeWidth: 2.25 };

/** A strike's number on a disc like those of the tiles, or the tile's own sign for a block. Decorative: the text beside it says the same. */
export function StrikeBadge({ strike: { tally, blocked, undone } }: { strike: MessageStrike }) {
  const block = blocked && !undone;
  return (
    <span
      aria-hidden="true"
      className={cn('flex size-9 shrink-0 items-center justify-center rounded-full text-lg leading-none font-semibold text-white tabular-nums', block ? 'bg-orange-500' : 'bg-neutral-400 dark:bg-neutral-500')}
    >
      {undone ? <Undo2 {...ICON} /> : block ? <Ban {...ICON} /> : (tally?.count ?? <MessageSquare {...ICON} />)}
    </span>
  );
}
