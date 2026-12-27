import { CategoriesCard } from './CategoriesCard';
import { ErrorBanner } from './ErrorBanner';
import { Page } from './Page';
import { PillButton } from './PillButton';
import { RecapContacts } from './RecapContacts';
import { RecapTiles } from './RecapTiles';
import { WeekStepper } from './WeekStepper';
import { WeekSummary } from './WeekSummary';
import { Skeleton } from '@/components/ui/skeleton';
import { countOf } from '@/lib/countOf';
import { useWeekRecap } from '@/lib/useWeekRecap';
import { cn } from '@/lib/utils';
import type { Contact } from '@/lib/types';

interface RecapPanelProps {
  isDesktop: boolean;
  // The space is changing width, see `GhostSwap`. The loading state has no text that could wrap, so it serves as the ghost.
  ghosted?: boolean;
  // Null for the last full week.
  week: string | null;
  onWeekChange: (week: string) => void;
  contacts: Contact[];
  onViewHistory: (contactId: string) => void;
  onViewAll: () => void;
}

const SUMMARY_GHOST = 'h-71 rounded-2xl bg-group @min-[38rem]:h-40';

/** One week at a glance: what a weekly recap notification opens. */
export function RecapPanel({ isDesktop, ghosted = false, week, onWeekChange, contacts, onViewHistory, onViewAll }: RecapPanelProps) {
  const { recap: loaded, loading, error, refresh } = useWeekRecap(week);
  const recap = ghosted ? null : loaded;
  const quiet = recap?.hidden === 0;

  return (
    <Page label="Weekly recap" isDesktop={isDesktop}>
      {error && <ErrorBanner error={{ title: "Couldn't load this week", description: error, retry: refresh }} />}
      <div className="flex flex-col gap-2 @xl:gap-3">
        <div className="mb-1 flex items-center justify-between gap-3">
          <WeekStepper recap={loaded} onStep={onWeekChange} />
          <PillButton onClick={onViewAll}>All activity</PillButton>
        </div>
        {(recap || !error) && (
          <div className={cn('flex flex-col gap-2 transition-opacity duration-150 @xl:gap-3', recap && loading && 'opacity-50')} aria-busy={loading}>
            {recap ? <WeekSummary recap={recap} /> : <Skeleton className={SUMMARY_GHOST} />}
            <div className={cn('grid gap-2 @xl:gap-3', !quiet && '@min-[56rem]:grid-cols-2')}>
              <div className="flex min-w-0 flex-col gap-2 @xl:gap-3">
                {!quiet && <CategoriesCard byCategory={recap && recap.byCategory} />}
                <RecapTiles recap={recap} className={quiet ? undefined : 'flex-1 @min-[56rem]:grid-cols-2'} />
              </div>
              {recap && !quiet && <RecapContacts senders={recap.contacts} contacts={contacts} onViewHistory={onViewHistory} />}
              {!recap && <Skeleton className="h-83 rounded-2xl bg-group" />}
            </div>
            {recap && recap.unchecked > 0 && <p className="px-4 text-sm text-muted-foreground">{`${countOf(recap.unchecked, 'message')} couldn't be checked and went through.`}</p>}
          </div>
        )}
      </div>
    </Page>
  );
}
