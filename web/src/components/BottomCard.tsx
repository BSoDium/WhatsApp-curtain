import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, usePresence, useReducedMotion, useTransform, type PanInfo } from 'motion/react';
import { X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { GlassPill } from '@/components/GlassPill';
import { PillButton } from '@/components/PillButton';
import { watchGlassAnimation } from '@/lib/solidGlass';

const RISE_SPRING = { type: 'spring', visualDuration: 0.42, bounce: 0.22 } as const;
const SINK = { duration: 0.24, ease: [0.4, 0, 1, 1] } as const;
const INSTANT = { duration: 0 };
// Clears the gap below the card and most of its shadow.
const BELOW_SCREEN_PX = 48;
const CLOSE_SHARE = 0.3;
const CLOSE_SPEED_PX_S = 500;
// Fully under the finger on the way down, barely on the way up.
const DRAG_ELASTIC = { top: 0.06, bottom: 1 };
const AT_REST = { top: 0, bottom: 0 };

interface BottomCardProps {
  open: boolean;
  onClose: () => void;
  // Must contain a `Dialog.Title` and a `Dialog.Description`.
  children: ReactNode;
}

function Card({ onClose, children }: Omit<BottomCardProps, 'open'>) {
  const [present, remove] = usePresence();
  const reduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const travel = useRef(1);
  const y = useMotionValue(0);
  const dim = useTransform(() => 1 - Math.min(Math.max(y.get() / travel.current, 0), 1));

  // Placed below the screen before the first paint, by its own height, which depends on the text in it.
  useLayoutEffect(() => {
    travel.current = (cardRef.current?.offsetHeight ?? 0) + BELOW_SCREEN_PX;
    y.set(travel.current);
  }, [y]);

  useEffect(() => {
    if (present) {
      watchGlassAnimation();
      const rise = animate(y, 0, reduceMotion ? INSTANT : RISE_SPRING);
      return () => rise.stop();
    }
    const sink = animate(y, travel.current, reduceMotion ? INSTANT : SINK);
    void sink.then(remove);
    return () => sink.stop();
  }, [present, remove, reduceMotion, y]);

  // After motion's frame, as in `GlassMorph`, or the glass trails its contents.
  useMotionValueEvent(y, 'change', () => queueMicrotask(() => glassRef.current?.dispatchEvent(new Event('glass-measure'))));

  function handleDragEnd(_event: PointerEvent, { offset, velocity }: PanInfo): void {
    if (velocity.y > CLOSE_SPEED_PX_S || offset.y > travel.current * CLOSE_SHARE) onClose();
  }

  // The card stays under the finger, so letting go of a drag that began on a button would press it.
  function swallowClickAfterDrag(event: MouseEvent): void {
    if (!dragged.current) return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <>
      <Dialog.Overlay asChild forceMount>
        <motion.div data-glass-skip="" className="fixed inset-0 z-50 bg-black/25 dark:bg-black/50" style={{ opacity: dim }} />
      </Dialog.Overlay>
      <Dialog.Content
        asChild
        forceMount
        onOpenAutoFocus={(event) => {
          // Nobody asked for this card, so no button of it should light up.
          event.preventDefault();
          cardRef.current?.focus();
        }}
      >
        <motion.div
          ref={cardRef}
          drag={present ? 'y' : false}
          dragConstraints={AT_REST}
          dragElastic={DRAG_ELASTIC}
          dragMomentum={false}
          style={{ y }}
          onPointerDownCapture={() => {
            dragged.current = false;
          }}
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={handleDragEnd}
          onClickCapture={swallowClickAfterDrag}
          className="fixed inset-x-2 bottom-[max(0.5rem,var(--safe-bottom))] z-50 mx-auto max-w-[25rem] outline-none select-none sm:bottom-[max(1rem,var(--safe-bottom))]"
        >
          <GlassPill ref={glassRef} placement="card" className="absolute! inset-0 rounded-[2.5625rem] shadow-2xl" />
          {/* The glass would otherwise draw what lies on it as if it were behind. The corners are those of a 50 px button, grown by the space around it, so the curves run together. The round button sits at their centre. */}
          <div data-glass-skip="" className="relative overflow-hidden rounded-[2.5625rem] p-4 text-foreground">
            {children}
            <PillButton size="icon-sm" className="absolute top-[1.5625rem] right-[1.5625rem] size-8 px-0 text-foreground/70" aria-label="Close" onClick={onClose}>
              <X />
            </PillButton>
          </div>
        </motion.div>
      </Dialog.Content>
    </>
  );
}

/** A glass card that rises from the bottom edge and rests just inside it, like the ones iOS shows for new AirPods. It can be flicked away. For something the app brings up by itself; what the user opens is a `Sheet`. */
export function BottomCard({ open, onClose, children }: BottomCardProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <AnimatePresence>
        {open && (
          <Dialog.Portal key="card" forceMount>
            <Card onClose={onClose}>{children}</Card>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
