import { DayBars } from './DayBars';
import { hiddenLabel, weekNote } from '@/lib/recapWords';
import type { WeekRecap } from '@/lib/types';

/** The week in one number, and how it was spread over the days. */
export function WeekSummary({ recap }: { recap: WeekRecap }) {
  return (
    <section aria-label="Hidden messages" className="@container rounded-2xl bg-group p-4">
      <div className="grid gap-5 @min-[36rem]:grid-cols-2 @min-[36rem]:items-center">
        <div>
          <p>
            <span className="block text-6xl leading-none font-semibold tracking-tight tabular-nums">{recap.hidden}</span>
            <span className="mt-2 block text-lg leading-6 font-semibold">{hiddenLabel(recap)}</span>
          </p>
          <p className="mt-0.5 text-[0.9375rem] leading-5 text-muted-foreground">{weekNote(recap)}</p>
        </div>
        {recap.hidden > 0 && <DayBars days={recap.days} />}
      </div>
    </section>
  );
}
