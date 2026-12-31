import { Ban, Undo2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MessageStrike } from '@/lib/types';
import { GavelIcon } from './GavelIcon';

const CORNER_ICON = { className: 'size-3', strokeWidth: 3 };

/** A gavel for every strike, with what is particular about this one in the corner: its number, the block it led to, or that it was taken back. Decorative: the text beside it says the same. */
export function StrikeBadge({ strike }: { strike: MessageStrike }) {
  const blocked = strike.blocked && !strike.undone;
  const corner = cornerOf(strike);
  return (
    <span aria-hidden="true" className="relative size-9 shrink-0">
      <span className={cn('flex size-full items-center justify-center rounded-full text-white', blocked ? 'bg-orange-500' : 'bg-neutral-400 dark:bg-neutral-500')}>
        <GavelIcon className={cn(corner && '-translate-px')} />
      </span>
      {corner && (
        <span className="absolute -right-1 -bottom-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-0.5 text-[0.6875rem] leading-none font-bold tracking-tighter text-background tabular-nums ring-2 ring-group">
          {corner}
        </span>
      )}
    </span>
  );
}

function cornerOf({ tally, blocked, undone }: MessageStrike) {
  if (undone) return <Undo2 {...CORNER_ICON} />;
  if (blocked) return <Ban {...CORNER_ICON} />;
  return tally?.count;
}
