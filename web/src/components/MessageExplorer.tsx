import { Loader2, SearchX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import type { FeedbackActions } from './FeedbackButtons';
import { ActivityCardGap } from './ActivityCardGap';
import { ActivityColumns } from './ActivityColumns';
import { ActivityRow } from './ActivityRow';
import { ActivityRowSkeletons } from './ActivityRowSkeletons';
import { ContactFilter } from './ContactFilter';
import { FieldInput } from './FieldInput';
import { GlassSelect } from './GlassSelect';
import { StrikeHeaderRow } from './StrikeHeaderRow';
import { ACTION_FILTER_OPTIONS, actionMeta } from '@/lib/activity';
import { ACTIVITY_COLUMNS, ACTIVITY_TABLE, FULL_CELL, CARD_ROW } from '@/lib/activityLayout';
import { activitySections } from '@/lib/activitySections';
import { cardEdges } from '@/lib/cardEdges';
import type { AuditLogEntry, Contact } from '@/lib/types';

const ALL_ACTIONS = 'all';
const ACTION_OPTIONS = [{ value: ALL_ACTIONS, label: 'All actions' }, ...ACTION_FILTER_OPTIONS.map((value) => ({ value, label: actionMeta(value).filterLabel ?? actionMeta(value).label }))];

interface MessageExplorerProps extends FeedbackActions {
  contacts: Contact[];
  entries: AuditLogEntry[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  contactId: string;
  onContactIdChange: (contactId: string) => void;
  action: string;
  onActionChange: (action: string) => void;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onLoadMore: () => void;
}

export function MessageExplorer({
  contacts,
  entries,
  loading,
  loadingMore,
  hasMore,
  contactId,
  onContactIdChange,
  action,
  onActionChange,
  searchInput,
  onSearchInputChange,
  onLoadMore,
  onGiveFeedback,
  onRemoveFeedback,
}: MessageExplorerProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <ContactFilter contacts={contacts} value={contactId} onValueChange={onContactIdChange} />

        <GlassSelect label="Filter by action" value={action || ALL_ACTIONS} options={ACTION_OPTIONS} className="w-full sm:w-auto sm:min-w-32" onValueChange={(value) => onActionChange(value === ALL_ACTIONS ? '' : value)} />

        <FieldInput
          type="search"
          placeholder="Search message text…"
          value={searchInput}
          onChange={(event) => onSearchInputChange(event.target.value)}
          className="col-span-2 sm:min-w-40 sm:flex-1"
          aria-label="Search message text"
        />
      </div>

      <div className="@container">
        {/* table-fixed with explicit column widths: in auto layout, long unwrapped cells force the table wider than its container instead of wrapping. */}
        <Table className={ACTIVITY_TABLE} aria-label="Messages" aria-busy={loading}>
          <ActivityColumns />
          <TableBody>
            {loading && <ActivityRowSkeletons />}

            {!loading && entries.length === 0 && (
              <TableRow className={CARD_ROW} {...cardEdges(0, 1)}>
                <TableCell colSpan={ACTIVITY_COLUMNS} className={cn(FULL_CELL, 'px-4 py-10 text-center text-muted-foreground')}>
                  <div className="flex flex-col items-center gap-2">
                    <SearchX className="size-5" aria-hidden="true" />
                    <span>No activity matches these filters.</span>
                  </div>
                </TableCell>
              </TableRow>
            )}

            {/* One flat list, so that a row which moves to another card keeps its state and its element. */}
            {!loading &&
              activitySections(entries).flatMap(({ strike, entries: members }, sectionIndex) => {
                const headers = strike ? 1 : 0;
                return [
                  sectionIndex > 0 && <ActivityCardGap key={`gap-${members[0].id}`} />,
                  strike && <StrikeHeaderRow key={`strike-${strike.id}`} strike={strike} contactName={members[0].contactName} />,
                  ...members.map((entry, index) => (
                    <ActivityRow key={entry.id} entry={entry} edges={cardEdges(index + headers, members.length + headers)} inStrike={strike !== null} onGiveFeedback={onGiveFeedback} onRemoveFeedback={onRemoveFeedback} />
                  )),
                ];
              })}
          </TableBody>
        </Table>
      </div>

      {hasMore && (
        <Button variant="outline" size="sm" onClick={onLoadMore} disabled={loadingMore || loading} className="self-center">
          {loadingMore && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
          Load more
        </Button>
      )}
    </div>
  );
}
