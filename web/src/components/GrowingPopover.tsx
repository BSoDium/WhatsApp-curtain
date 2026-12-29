import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { useMotionValue, useMotionValueEvent } from 'motion/react';
import { GrowingGlass } from '@/components/GrowingGlass';
import { Popover, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

// Radix removes the popover once no animation runs on it, and can't see those of `GrowingGlass`. This one outlasts them, with room for a slow device.
const STAY_WHILE_CLOSING = 'data-[state=closed]:pointer-events-none data-[state=closed]:animate-[stay_1200ms_linear]';
const BESIDE_GAP_PX = 6;

interface GrowingPopoverContentProps extends ComponentProps<typeof PopoverPrimitive.Content> {
  open: boolean;
  // The button it grows out of.
  controlRef: RefObject<HTMLElement | null>;
  // Opens next to its button, which stays in use, instead of taking its place.
  beside?: boolean;
}

interface GrowingPopoverProps extends Omit<GrowingPopoverContentProps, 'controlRef' | 'beside'> {
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
}

/** A popover of glass that its button turns into, as `GlassSelect` turns into its list. At rest the button is plain CSS, so it can repeat down a page. */
export function GrowingPopover({ open, onOpenChange, trigger, ...content }: GrowingPopoverProps) {
  const controlRef = useRef<HTMLButtonElement>(null);
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger ref={controlRef} asChild>
        {trigger}
      </PopoverTrigger>
      <GrowingPopoverContent open={open} controlRef={controlRef} {...content} />
    </Popover>
  );
}

/** The part of `GrowingPopover` that opens, for a button that needs a `Popover` of its own. */
export function GrowingPopoverContent({ open, controlRef, beside = false, className, children, onCloseAutoFocus, ...props }: GrowingPopoverContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const controlOpacity = useMotionValue(1);
  const [controlHeight, setControlHeight] = useState(0);
  useLayoutEffect(() => {
    if (open) setControlHeight(controlRef.current?.offsetHeight ?? 0);
  }, [open, controlRef]);
  useMotionValueEvent(controlOpacity, 'change', (opacity) => {
    if (controlRef.current && !beside) setOpacityAtOnce(controlRef.current, opacity);
  });

  // Radix would only give the focus back once the closing motion is over.
  useEffect(() => {
    if (!open && contentRef.current?.contains(document.activeElement)) controlRef.current?.focus({ preventScroll: true });
  }, [open, controlRef]);

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={contentRef}
        data-slot="popover-content"
        data-glass-skip=""
        sideOffset={beside ? BESIDE_GAP_PX : -controlHeight}
        collisionPadding={16}
        className={cn('z-50 text-sm text-popover-foreground outline-none', STAY_WHILE_CLOSING)}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onCloseAutoFocus?.(event);
        }}
        {...props}
      >
        <GrowingGlass open={open} controlRef={controlRef} controlOpacity={controlOpacity} label={<ControlCopy open={open} controlRef={controlRef} />}>
          <div className={cn('flex w-72 max-w-[calc(100vw-2rem)] flex-col', className)}>{children}</div>
        </GrowingGlass>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

/** Past the transition that a button has on all of its style, which would leave a gap between it and the glass. */
function setOpacityAtOnce(element: HTMLElement, opacity: number): void {
  element.style.transition = 'none';
  element.style.opacity = opacity === 1 ? '' : String(opacity);
  if (opacity < 1) return;
  element.getBoundingClientRect();
  element.style.transition = '';
}

/** The button as it looks right now, to fade while the glass leaves its place. */
function ControlCopy({ open, controlRef }: { open: boolean; controlRef: RefObject<HTMLElement | null> }) {
  const slotRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const control = controlRef.current;
    if (!control) return;
    const copy = control.cloneNode(true) as HTMLElement;
    for (const element of [copy, ...copy.querySelectorAll('[id]')]) element.removeAttribute('id');
    copy.removeAttribute('aria-controls');
    copy.tabIndex = -1;
    Object.assign(copy.style, { opacity: '', transition: 'none', width: '100%', height: '100%', margin: '0' });
    slotRef.current?.replaceChildren(copy);
  }, [open, controlRef]);
  return <span ref={slotRef} className="flex size-full" />;
}
