import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { TableCell, TableRow } from '@/components/ui/table';
import { ActionBadge } from './ActionBadge';
import { ClassifierTraceSheet } from './ClassifierTraceSheet';
import { ExpandButton } from './ExpandButton';
import { ModelSourceLabel } from './ModelSourceLabel';
import { StrikeRail } from './StrikeRail';
import { FeedbackButtons, type FeedbackActions } from './FeedbackButtons';
import { formatCategory, formatShortTimestamp, formatTimestamp } from '@/lib/activity';
import { numberLabel } from '@/lib/contact';
import { friendlyError } from '@/lib/errorMessage';
import { ACTIVITY_ROW, MESSAGE_CELL, NARROW_ONLY, WIDE_CELL, WIDE_FLEX } from '@/lib/activityLayout';
import { useExpandableText } from '@/lib/useExpandableText';
import { useIsTruncated } from '@/lib/useIsTruncated';
import type { AuditLogEntry } from '@/lib/types';

interface ActivityRowProps extends FeedbackActions {
  entry: AuditLogEntry;
  // Its place among the rows that share a strike, which a line down their side ties together.
  inStrike?: { first: boolean; last: boolean } | null;
}

export function ActivityRow({ entry, inStrike, ...feedbackActions }: ActivityRowProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const { expanded, clipped, toggle } = useExpandableText(contentRef);
  const truncated = useIsTruncated(contentRef, clipped);
  const expandable = truncated || !clipped;
  const badge = <ActionBadge action={entry.action} flagged={entry.flagged} undo={entry.feedback?.undo} />;
  const number = entry.chatId && <div className="truncate text-xs leading-5 text-muted-foreground">{numberLabel(entry.chatId)}</div>;
  const rail = inStrike && <StrikeRail end={inStrike.last ? 'bottom' : undefined} />;
  const time = (
    <time dateTime={new Date(entry.createdAt).toISOString()} title={formatTimestamp(entry.createdAt)}>
      {formatShortTimestamp(entry.createdAt)}
    </time>
  );

  return (
    <TableRow className={ACTIVITY_ROW} data-place>
      <TableCell className={cn(WIDE_CELL, 'relative pr-0 text-xs leading-5 text-muted-foreground')}>
        {rail}
        {time}
      </TableCell>
      <TableCell className={WIDE_CELL} title={entry.contactName}>
        <div className="truncate">{entry.contactName}</div>
        {number}
      </TableCell>
      <TableCell className={WIDE_CELL}>
        <div className="flex h-5">{badge}</div>
      </TableCell>
      <TableCell className={WIDE_CELL}>
        {entry.judgedBy && <ModelSourceLabel source={entry.judgedBy} className="h-5" />}
      </TableCell>
      <TableCell className={cn(MESSAGE_CELL, inStrike?.first && 'before:hidden')}>
        {rail && <span className={NARROW_ONLY}>{rail}</span>}
        <div className={cn('flex h-5 items-center gap-2', NARROW_ONLY)}>
          <span className="truncate font-medium">{entry.contactName}</span>
          <span className="shrink-0 grow text-xs text-muted-foreground">{time}</span>
          {expandable && <ExpandButton expanded={expanded} onToggle={toggle} className="-mr-1.5" />}
        </div>
        {number && <div className={cn(NARROW_ONLY, 'mb-0.5')}>{number}</div>}
        <div className="flex items-start gap-2">
          <div ref={contentRef} className="min-w-0 flex-1">
            <p data-truncatable className={cn('break-words', clipped ? 'line-clamp-2' : 'overflow-hidden whitespace-pre-line')}>
              {entry.message}
            </p>
            {entry.reason && (
              <p data-truncatable className={cn('mt-0.5 text-xs text-muted-foreground', clipped ? 'truncate' : 'overflow-hidden')} title={clipped ? entry.reason : undefined}>
                {entry.category && entry.category !== 'none' ? `${formatCategory(entry.category)} — ` : ''}
                {entry.reason}
              </p>
            )}
            {entry.error && (
              <p data-truncatable className={cn('mt-0.5 text-xs text-destructive', clipped ? 'truncate' : 'overflow-hidden')} title={entry.error}>
                {friendlyError(entry.error)}
              </p>
            )}
          </div>
          <div className={cn('-my-1 -mr-1.5 shrink-0 gap-1 pointer-coarse:gap-4', WIDE_FLEX)}>
            <ClassifierTraceSheet entry={entry} />
            <FeedbackButtons entry={entry} {...feedbackActions} />
            {/* The empty box holds the chevron's place, so the thumbs line up from row to row. */}
            {expandable ? <ExpandButton expanded={expanded} onToggle={toggle} /> : <span className="w-7" />}
          </div>
        </div>
        <div className={cn('mt-2 flex items-start gap-4', NARROW_ONLY)}>
          <div className="flex min-w-0 flex-1 items-center gap-x-2 gap-y-1 @max-[20rem]:flex-wrap">
            <span className="flex max-w-full shrink-0">{badge}</span>
            {entry.judgedBy && <ModelSourceLabel source={entry.judgedBy} />}
          </div>
          <div className="-my-1 -mr-1.5 flex shrink-0 gap-1 empty:hidden pointer-coarse:gap-4">
            <ClassifierTraceSheet entry={entry} />
            <FeedbackButtons entry={entry} {...feedbackActions} />
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}
