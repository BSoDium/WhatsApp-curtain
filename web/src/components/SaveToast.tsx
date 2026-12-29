import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, CircleAlert, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SaveConfirmation, SaveFeedbackState } from '@/lib/saveFeedback';
import { GlassPill } from './GlassPill';
import { PillButton } from './PillButton';
import { UpdateNotice } from './UpdateNotice';

// The kit's toasts come in as a drop does: small, then a little past their size.
const ENTER = { type: 'spring', visualDuration: 0.34, bounce: 0.34 } as const;
const START_SCALE = 0.86;
const EXIT = { duration: 0.15 };
const INSTANT = { duration: 0 };
const RISE_PX = 8;

interface SaveToastProps {
  state: SaveFeedbackState;
  // False while another layer of the page shows the pill.
  shown?: boolean;
  onDismiss: () => void;
  // The confirmation stays between these two.
  onHold?: () => void;
  onRelease?: () => void;
  // Set when there is an update. It waits while there is a save to report, and comes back after it.
  onUpdate?: () => void;
}

function Progress({ saved }: { saved: boolean }) {
  // Both lie in one grid cell, so the pill keeps its width as one fades into the other.
  const layer = 'col-start-1 row-start-1 flex items-center gap-2 transition-opacity duration-150';
  return (
    <div className="grid pr-4 pl-2" aria-hidden="true">
      <span className={cn(layer, saved && 'opacity-0')}>
        <span className="flex size-6 items-center justify-center">
          <Loader2 className={cn('size-4 text-foreground/70', !saved && 'animate-spin')} />
        </span>
        Saving
      </span>
      <span className={cn(layer, !saved && 'opacity-0')}>
        <span className="flex size-6 items-center justify-center rounded-full bg-active text-white">
          <Check className="size-4" strokeWidth={2.75} />
        </span>
        Saved
      </span>
    </div>
  );
}

/** One line each, so that the pill's round ends keep the same distance to the badge and the button within them. */
function Confirmation({ label, outcome, undo }: SaveConfirmation) {
  return (
    <div className={cn('flex min-w-0 items-center gap-2.5', !undo && 'pr-3')}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-active text-white" aria-hidden="true">
        <Check className="size-5" strokeWidth={2.75} />
      </span>
      <div className="min-w-0 leading-4.5" aria-hidden="true">
        <p className="truncate">{label}</p>
        <p className="text-xs leading-3.5 font-normal text-foreground/70">{outcome}</p>
      </div>
      {undo && (
        <PillButton
          className="ml-1.5 h-8 px-3.5"
          aria-label={`Undo: ${label}`}
          // Or a field being edited would lose focus and save, and the click would undo that instead.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => void undo()}
        >
          Undo
        </PillButton>
      )}
    </div>
  );
}

function Failure({ failures, onDismiss }: { failures: SaveFeedbackState['failures']; onDismiss: () => void }) {
  const [first] = failures;
  const several = failures.length > 1;
  return (
    <div role="alert" className="flex min-w-0 items-center gap-2 pr-1.5 pl-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-red-500 text-white" aria-hidden="true">
        <CircleAlert className="size-4" strokeWidth={2.25} />
      </span>
      <div className="min-w-0 leading-5">
        <p className="wrap-break-word">{several ? `${failures.length} changes not saved` : first.message}</p>
        {!several && <p className="line-clamp-2 text-xs leading-4 font-normal wrap-break-word text-foreground/70">{first.reason}</p>}
      </div>
      <PillButton
        className="ml-1"
        onClick={() => {
          for (const { retry } of failures) void retry();
        }}
      >
        Retry
      </PillButton>
      <PillButton size="icon-sm" className="px-0" aria-label="Dismiss" onClick={onDismiss}>
        <X />
      </PillButton>
    </div>
  );
}

/** The one floating pill: it reports every automatic save, and offers an update the rest of the time. It holds a single message, so nothing piles up, and a failed save stays until it is dealt with. */
export function SaveToast({ state, shown = true, onDismiss, onHold, onRelease, onUpdate }: SaveToastProps) {
  const { phase, confirmation, failures } = state;
  const reduceMotion = useReducedMotion();
  const idleKind = onUpdate ? 'update' : null;
  const named = phase === 'saved' ? confirmation : null;
  const kind = failures.length > 0 ? 'failure' : named ? 'confirmation' : phase === 'idle' ? idleKind : 'progress';
  // Another change comes in anew, instead of swapping its words into the last one's pill.
  const pillKey = kind === 'confirmation' ? `${named?.key} ${named?.undo ? 'saved' : 'done'}` : kind;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {shown && kind && (
        <motion.div
          key={pillKey}
          initial={{ opacity: 0, y: reduceMotion ? 0 : RISE_PX, scale: reduceMotion ? 1 : START_SCALE }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: reduceMotion ? INSTANT : ENTER }}
          exit={{ opacity: 0, transition: reduceMotion ? INSTANT : EXIT }}
          {...(kind === 'confirmation' && named?.undo && { onPointerEnter: onHold, onPointerLeave: onRelease, onFocus: onHold, onBlur: onRelease })}
          className="pointer-events-auto flex max-w-[min(28rem,100%)]"
        >
          <GlassPill placement="floating" data-glass-skip="" className={cn('min-h-10 min-w-0 text-sm font-medium text-foreground', kind === 'confirmation' ? 'rounded-full p-2' : 'rounded-[1.25rem] py-1.5')}>
            {kind === 'failure' && <Failure failures={failures} onDismiss={onDismiss} />}
            {kind === 'confirmation' && named && <Confirmation {...named} />}
            {kind === 'progress' && <Progress saved={phase === 'saved'} />}
            {kind === 'update' && onUpdate && <UpdateNotice onUpdate={onUpdate} />}
          </GlassPill>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
