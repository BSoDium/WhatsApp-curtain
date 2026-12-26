import { useState } from 'react';
import { CategoryDonut } from './CategoryDonut';
import { Skeleton } from '@/components/ui/skeleton';
import { SLICE_TONES } from '@/lib/sliceTones';
import { topCategories } from '@/lib/topCategories';
import { cn } from '@/lib/utils';
import type { Stats } from '@/lib/types';

interface CategoriesCardProps {
  // Null while loading.
  byCategory: Stats['byCategory'] | null;
  className?: string;
}

// One size at every width: as tall as the title and four legend rows beside it, so that the padding is the same on its three sides. Only a card too narrow for both makes it smaller.
const RING_SIZE = 'size-[clamp(4.5rem,100cqw-12.25rem,6.5rem)]';

// Columns are shared by all rows: dot, name, bar, count. The bars take the room a wider card has to spare, which would otherwise be a hole beside the ring.
const LEGEND_COLUMNS = 'grid-cols-[auto_minmax(0,1fr)_auto] @min-[22rem]:grid-cols-[auto_minmax(0,auto)_minmax(2.5rem,1fr)_auto]';
const BAR = 'hidden h-1.5 @min-[22rem]:block';

export function CategoriesCard({ byCategory, className }: CategoriesCardProps) {
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const slices = topCategories(byCategory ?? [], SLICE_TONES.length);
  const largestShare = Math.max(...slices.map(({ share }) => share));

  return (
    <section className={cn('@container rounded-2xl bg-group p-3', className)} aria-busy={!byCategory}>
      <div className="flex min-h-26 items-center gap-5 pr-1 @min-[22rem]:gap-6">
        <CategoryDonut slices={byCategory && slices} highlighted={highlighted} onHighlight={setHighlighted} className={RING_SIZE} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[0.9375rem] leading-5 font-medium text-muted-foreground">Most flagged categories</h2>
          {byCategory && slices.length === 0 && <p className="mt-1 text-sm">Nothing flagged yet</p>}
          <ul className={cn('mt-1 grid text-sm leading-5 empty:hidden', LEGEND_COLUMNS)}>
            {!byCategory &&
              SLICE_TONES.map((tone) => (
                <li key={tone} className="col-span-full flex h-5 items-center">
                  <Skeleton className="h-3 w-28 bg-foreground/10" />
                </li>
              ))}
            {slices.map(({ label, count, share }, index) => (
              <li
                key={label}
                onPointerEnter={() => setHighlighted(index)}
                onPointerLeave={() => setHighlighted(null)}
                className={cn('col-span-full grid grid-cols-subgrid items-center transition-opacity', highlighted !== null && highlighted !== index && 'opacity-50')}
              >
                <span className={cn('mr-2 size-2 rounded-full bg-current', SLICE_TONES[index])} aria-hidden="true" />
                <span className="truncate" title={label}>
                  {label}
                </span>
                <span className={cn('ml-3 rounded-full bg-foreground/5', BAR)} aria-hidden="true">
                  <span className={cn('block h-full min-w-1.5 rounded-full bg-current', SLICE_TONES[index])} style={{ width: `${(share / largestShare) * 100}%` }} />
                </span>
                <span className="pl-3 text-right tabular-nums text-muted-foreground">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
