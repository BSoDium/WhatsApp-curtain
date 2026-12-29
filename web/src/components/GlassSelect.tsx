import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useMotionValue } from 'motion/react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectItemIndicator, SelectLabel, SelectList, SelectTrigger, SelectValue } from '@ui-sdk/react/select';
import { ChoiceCapsule } from '@/components/ChoiceCapsule';
import { GrowingGlass } from '@/components/GrowingGlass';
import { CHOICE_CAPSULE } from '@/lib/choiceCapsule';
import { cn } from '@/lib/utils';

const CAPSULE_HEIGHT_PX = 32;
// The kit removes the list once no animation runs on it, and can't see those of `GrowingGlass`. This one outlasts them, with room for a slow device.
const STAY_WHILE_CLOSING = 'data-ending-style:pointer-events-none data-ending-style:animate-[stay_1200ms_linear]';
// Further than this, a held mouse is on its way to an option.
const DRAG_START_PX = 6;

const CAPSULE_CONTENT = 'flex min-w-0 flex-1 items-center justify-between gap-2';
const CHEVRON = 'size-3.5 shrink-0 stroke-[2.4] text-foreground/60';

export interface GlassSelectOption {
  value: string;
  label: string;
  // A second, quieter line in the list.
  detail?: string;
}

interface GlassSelectProps {
  // For screen readers: a row's title already says it on the page.
  label: string;
  value: string;
  options: GlassSelectOption[];
  disabled?: boolean;
  // The options are on their way: it can't be opened yet, but doesn't dim for the moment that takes.
  loading?: boolean;
  describedBy?: string;
  align?: 'start' | 'end';
  className?: string;
  onValueChange: (value: string) => void;
}

/** A capsule that turns to glass as it grows into its list, as the profile pill grows into its menu. Closed, it is plain CSS. */
export function GlassSelect({ label, value, options, disabled, loading, describedBy, align = 'end', className, onValueChange }: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const chosen = options.find((option) => option.value === value)?.label;
  const capsuleRef = useRef<HTMLDivElement>(null);
  const capsuleOpacity = useMotionValue(1);
  const [pressed, holdPress] = usePressInPlace();

  return (
    <Select
      value={value}
      disabled={disabled || loading}
      onOpenChange={setOpen}
      onValueChange={(next: string | null) => {
        if (next !== null && next !== value) onValueChange(next);
      }}
    >
      <SelectLabel className="sr-only">{label}</SelectLabel>
      <ChoiceCapsule ref={capsuleRef} disabled={disabled} surfaceOpacity={capsuleOpacity} className={className}>
        <SelectTrigger data-glass-skip="" aria-describedby={describedBy} className={CHOICE_CAPSULE} onPointerDown={holdPress}>
          <motion.span className={CAPSULE_CONTENT} style={{ opacity: capsuleOpacity }}>
            <SelectValue className="min-w-0 truncate">{chosen}</SelectValue>
            <ChevronsUpDown className={CHEVRON} aria-hidden="true" />
          </motion.span>
        </SelectTrigger>
      </ChoiceCapsule>
      <SelectContent align={align} sideOffset={-CAPSULE_HEIGHT_PX} collisionPadding={12} className={cn('min-w-(--anchor-width) overflow-visible bg-transparent max-w-[min(20rem,calc(100vw-1.5rem))] text-sm text-foreground outline-none', STAY_WHILE_CLOSING, pressed && 'pointer-events-none')}>
        <GrowingGlass
          open={open}
          controlRef={capsuleRef}
          controlOpacity={capsuleOpacity}
          label={
            <span className={cn(CAPSULE_CONTENT, 'pr-2.5 pl-3.5 font-medium whitespace-nowrap')}>
              <span className="min-w-0 truncate">{chosen}</span>
              <ChevronsUpDown className={CHEVRON} />
            </span>
          }
        >
          <Choices options={options} />
        </GrowingGlass>
      </SelectContent>
    </Select>
  );
}

/** Whether the mouse is still down where it opened the list. The list lies over the capsule, so letting go there would choose whatever option came up under it. */
function usePressInPlace(): [boolean, (event: ReactPointerEvent) => void] {
  const [pressed, setPressed] = useState(false);
  const release = useRef<() => void>(undefined);
  useEffect(() => () => release.current?.(), []);

  function hold({ pointerType, clientX, clientY }: ReactPointerEvent): void {
    if (pointerType !== 'mouse') return;
    release.current?.();
    const listening = new AbortController();
    const end = () => {
      listening.abort();
      setPressed(false);
    };
    release.current = end;
    setPressed(true);
    window.addEventListener('pointermove', (move) => Math.hypot(move.clientX - clientX, move.clientY - clientY) > DRAG_START_PX && end(), { signal: listening.signal });
    // The click comes right after these, and must still miss the list.
    for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => setTimeout(end), { signal: listening.signal });
  }
  return [pressed, hold];
}

function Choices({ options }: { options: GlassSelectOption[] }) {
  return (
    <SelectList className="max-h-72 overflow-y-auto overscroll-contain rounded-[22px] p-1 outline-none">
      {options.map((option) => (
        <SelectItem
          key={option.value}
          value={option.value}
          label={option.label}
          className="relative flex min-h-9 items-center gap-3 rounded-[18px] px-3.5 py-1.5 font-medium outline-none select-none data-[highlighted]:bg-foreground/8 pointer-coarse:min-h-11"
        >
          <span className="min-w-0 flex-1 wrap-anywhere">
            {option.label}
            {option.detail && <span className="block text-xs font-normal text-foreground/70">{option.detail}</span>}
          </span>
          <span className="size-4 shrink-0">
            <SelectItemIndicator>
              <Check className="size-4 stroke-[2.4]" aria-hidden="true" />
            </SelectItemIndicator>
          </span>
        </SelectItem>
      ))}
    </SelectList>
  );
}
