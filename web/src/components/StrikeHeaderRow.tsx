import { cn } from '@/lib/utils';
import { TableCell, TableRow } from '@/components/ui/table';
import { StrikeRail } from './StrikeRail';
import { StrikeSummary } from './StrikeSummary';
import { ACTIVITY_COLUMNS, ACTIVITY_ROW, NARROW_DIVIDER, NARROW_ONLY } from '@/lib/activityLayout';
import type { MessageStrike } from '@/lib/types';

const CELL = 'relative px-4 pt-3 pb-0 whitespace-normal';

/** Heads the rows that share a strike. */
export function StrikeHeaderRow({ strike }: { strike: MessageStrike }) {
  const content = (
    <>
      <StrikeRail end="top" />
      <StrikeSummary strike={strike} />
    </>
  );
  return (
    <TableRow className={cn(ACTIVITY_ROW, 'hover:bg-transparent @[64rem]:border-0')}>
      {/* A cell across five columns would give a narrow table, which has one, four empty ones. */}
      <TableCell className={cn(CELL, NARROW_DIVIDER, NARROW_ONLY)}>{content}</TableCell>
      <TableCell colSpan={ACTIVITY_COLUMNS} className={cn(CELL, 'hidden @[64rem]:table-cell')}>
        {content}
      </TableCell>
    </TableRow>
  );
}
