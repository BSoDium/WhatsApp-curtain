import { dayLabel, weekdayLabel } from '@/lib/recapWords';
import { cn } from '@/lib/utils';
import type { WeekRecap } from '@/lib/types';

/** One slim bar per day, as wide as the stroke of the categories ring. The busiest day stands out, and a day without any keeps an empty dot. */
export function DayBars({ days, className }: { days: WeekRecap['days']; className?: string }) {
  const most = Math.max(...days.map(({ count }) => count));

  return (
    <ol aria-label="By day" className={cn('grid grid-cols-7', className)}>
      {days.map(({ date, count }) => (
        <li key={date} aria-label={`${dayLabel(date)}: ${count}`} className="flex flex-col items-center text-xs leading-4 text-muted-foreground">
          <span aria-hidden="true" className="flex h-24 flex-col items-center justify-end gap-1.5 pt-5.5">
            {count > 0 && <span className={cn('-mt-5.5 tabular-nums', count === most && 'font-semibold text-foreground')}>{count}</span>}
            <span className={cn('min-h-2.5 w-2.5 shrink-0 rounded-full transition-[height] duration-300 motion-reduce:transition-none', count === 0 ? 'bg-foreground/10' : count === most ? 'bg-foreground/90' : 'bg-foreground/30')} style={{ height: `${(count / most) * 100}%` }} />
          </span>
          <span aria-hidden="true" className="mt-2">
            {weekdayLabel(date)}
          </span>
        </li>
      ))}
    </ol>
  );
}
