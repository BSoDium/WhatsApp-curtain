import { cn } from '@/lib/utils';

/** One row's piece of the line that ties the rows of a strike together. `end` rounds it off where it starts or stops. */
export function StrikeRail({ end }: { end?: 'top' | 'bottom' }) {
  return <span aria-hidden="true" className={cn('absolute inset-y-0 left-1.5 w-0.5 bg-foreground/20', end === 'top' && 'top-3 rounded-t-full', end === 'bottom' && 'bottom-3 rounded-b-full')} />;
}
