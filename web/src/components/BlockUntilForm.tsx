import { useId, useState, type FormEvent } from 'react';
import { GlassDateReel } from '@/components/liquid-glass/glass-date-reel';
import { Button } from '@/components/ui/button';
import { comingDate, defaultCustomEnd, describeDistance, fromDateTimeInput, toDateTimeInput } from '@/lib/blockEnd';
import { FieldNote } from './FieldNote';

interface BlockUntilFormProps {
  // The end being changed, when there is one.
  currentEnd?: number | null;
  submitLabel: string;
  onSubmit: (unblockAt: number) => void;
}

const YEARS_AHEAD = 5;

/** The years to choose from, reaching further for a block that already ends later. */
function yearRange(now: number, currentEnd: number | null): { min: string; max: string } {
  const thisYear = new Date(now).getFullYear();
  const lastYear = Math.max(thisYear + YEARS_AHEAD, new Date(currentEnd ?? now).getFullYear());
  return { min: `${thisYear}-01-01T00:00`, max: `${lastYear}-12-31T23:59` };
}

/** A date and time of one's own choosing, on wheels that turn. */
export function BlockUntilForm({ currentEnd = null, submitLabel, onSubmit }: BlockUntilFormProps) {
  const noteId = useId();
  const [openedAt] = useState(() => Date.now());
  const [value, setValue] = useState<string | null>(() => toDateTimeInput(currentEnd ?? defaultCustomEnd(openedAt)));
  const [refused, setRefused] = useState(false);
  const end = value === null ? null : fromDateTimeInput(value);

  function handleSubmit(event: FormEvent): void {
    event.preventDefault();
    if (end === null) return;
    if (end <= Date.now()) setRefused(true);
    else onSubmit(end);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <GlassDateReel
        aria-label="End of the block"
        locale="en"
        intro={false}
        {...yearRange(openedAt, currentEnd)}
        value={value}
        onValueChange={(next) => {
          const picked = next === null ? null : fromDateTimeInput(next);
          setValue(picked === null ? next : toDateTimeInput(comingDate(picked, Date.now())));
          setRefused(false);
        }}
        className="mx-auto"
      />
      <div id={noteId} role="status" className="text-center">
        {refused ? <FieldNote tone="error">Pick a time in the future.</FieldNote> : <p className="leading-5 text-muted-foreground">{end === null ? 'Choose a date and a time.' : describeDistance(end, openedAt)}</p>}
      </div>
      <Button type="submit" disabled={end === null} aria-describedby={noteId} className="h-9 rounded-full font-semibold">
        {submitLabel}
      </Button>
    </form>
  );
}
