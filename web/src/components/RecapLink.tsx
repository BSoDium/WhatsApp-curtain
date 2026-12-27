import { CalendarDays, ChevronRight } from 'lucide-react';

/** The way from Activity to the weekly recap. */
export function RecapLink({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-group p-3 text-left outline-none hover:bg-group-hover focus-visible:ring-2 focus-visible:ring-ring @xl:mt-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-400 text-white dark:bg-neutral-500" aria-hidden="true">
        <CalendarDays className="size-5" strokeWidth={2.25} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">Weekly recap</span>
        <span className="block truncate text-sm text-muted-foreground">What was hidden last week, and why</span>
      </span>
      <ChevronRight className="mr-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
