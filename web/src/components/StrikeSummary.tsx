import { StrikeBadge } from './StrikeBadge';
import { countOf } from '@/lib/countOf';
import { strikeTitle } from '@/lib/strikes';
import type { MessageStrike } from '@/lib/types';

interface StrikeSummaryProps {
  strike: MessageStrike;
  contactName: string;
}

/** What a strike was for and what came of it, above the messages that share it. */
export function StrikeSummary({ strike, contactName }: StrikeSummaryProps) {
  return (
    <div className="flex items-center gap-3">
      <StrikeBadge strike={strike} />
      <div className="min-w-0">
        <div className="text-[0.9375rem] leading-5 font-semibold tabular-nums">{strikeTitle(strike)}</div>
        <div className="truncate text-sm leading-5 text-muted-foreground" title={contactName}>
          {countOf(strike.messages, 'message')} from {contactName}
        </div>
      </div>
    </div>
  );
}
