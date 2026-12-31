import { cn } from '@/lib/utils';
import { TableCell, TableRow } from '@/components/ui/table';
import { StrikeSummary } from './StrikeSummary';
import { ACTIVITY_COLUMNS, FULL_CELL, CARD_ROW, NARROW_ONLY } from '@/lib/activityLayout';
import type { MessageStrike } from '@/lib/types';

interface StrikeHeaderRowProps {
  strike: MessageStrike;
  contactName: string;
}

const CELL = cn(FULL_CELL, 'px-4 py-3');

/** Heads the card of the rows that share a strike. */
export function StrikeHeaderRow({ strike, contactName }: StrikeHeaderRowProps) {
  const summary = <StrikeSummary strike={strike} contactName={contactName} />;
  return (
    <TableRow className={CARD_ROW} data-first>
      {/* A cell across five columns would give a narrow table, which has one, four empty ones. */}
      <TableCell className={cn(CELL, NARROW_ONLY)}>{summary}</TableCell>
      <TableCell colSpan={ACTIVITY_COLUMNS} className={cn(CELL, 'hidden @[64rem]:table-cell')}>
        {summary}
      </TableCell>
    </TableRow>
  );
}
