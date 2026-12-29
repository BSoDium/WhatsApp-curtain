import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PopoverTitle } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { BLOCK_PRESETS, daysFrom, describeEnd, NO_END_LABEL } from '@/lib/blockEnd';
import { cn } from '@/lib/utils';
import { BlockUntilForm } from './BlockUntilForm';
import { GrowingPopover } from './GrowingPopover';
import { SmoothHeight } from './SmoothHeight';

interface BlockMenuProps {
  title: string;
  // The button that opens it.
  trigger: ReactNode;
  // Set when the contact is already blocked and only the end is being changed.
  current?: { unblockAt: number | null };
  align?: 'start' | 'center' | 'end';
  onBlock: (unblockAt: number | null) => void;
}

const OPTION = 'h-9 rounded-xl px-2.5 pointer-coarse:h-11';

/** Every way to end a block: after a few days, never, or at a chosen time. */
export function BlockMenu({ title, trigger, current, align = 'end', onBlock }: BlockMenuProps) {
  const [open, setOpen] = useState(false);

  function choose(unblockAt: number | null): void {
    setOpen(false);
    onBlock(unblockAt);
  }

  return (
    // React bubbles these clicks to whatever holds the trigger, and a contact row opens on click.
    <GrowingPopover open={open} onOpenChange={setOpen} trigger={trigger} align={align} aria-label={title} className="w-80 gap-1 p-2" onClick={(event) => event.stopPropagation()}>
      <PopoverTitle className="truncate px-2.5 pt-1 pb-0.5 text-muted-foreground">{title}</PopoverTitle>
      <SmoothHeight>
        <div className="flex flex-col gap-1">
          <BlockMenuOptions current={current} onChoose={choose} />
        </div>
      </SmoothHeight>
    </GrowingPopover>
  );
}

/** The row that led here is gone, and the focus with it. */
function focusPanel(step: HTMLElement | null): void {
  step?.closest<HTMLElement>('[role="dialog"]')?.focus();
}

// Mounted with the menu, so its times count from when it was opened.
function BlockMenuOptions({ current, onChoose }: { current: BlockMenuProps['current']; onChoose: (unblockAt: number | null) => void }) {
  const [openedAt] = useState(() => Date.now());
  const [picksDate, setPicksDate] = useState(false);

  if (picksDate) {
    return (
      <div ref={focusPanel} className="animate-in px-2 pt-1 pb-1.5 fade-in-0 duration-200 motion-reduce:animate-none">
        <BlockUntilForm currentEnd={current?.unblockAt} submitLabel={current ? 'Change end' : 'Block until then'} onSubmit={onChoose} />
      </div>
    );
  }

  return (
    <>
      {BLOCK_PRESETS.map(({ label, days }) => (
        <Button key={label} variant="ghost" className={cn(OPTION, 'justify-between')} onClick={() => onChoose(daysFrom(Date.now(), days))}>
          {label}
          <span className="font-normal text-muted-foreground tabular-nums">{describeEnd(daysFrom(openedAt, days), openedAt)}</span>
        </Button>
      ))}
      {current?.unblockAt !== null && (
        <Button variant="ghost" className={cn(OPTION, 'justify-start')} onClick={() => onChoose(null)}>
          {NO_END_LABEL}
        </Button>
      )}
      <Separator className="my-1" />
      <Button variant="ghost" className={cn(OPTION, 'justify-between')} onClick={() => setPicksDate(true)}>
        Pick a date
        <ChevronRight className="text-muted-foreground" aria-hidden="true" />
      </Button>
    </>
  );
}
