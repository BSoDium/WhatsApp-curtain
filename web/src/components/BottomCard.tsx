import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, usePresence, useReducedMotion, useTransform, type PanInfo } from 'motion/react';
import { X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { PillButton } from '@/components/PillButton';

const RISE_SPRING = { type: 'spring', visualDuration: 0.42, bounce: 0.22 } as const;
// Leaves at once and keeps the speed of a flick. An ease that starts slowly reads as lag.
const SINK_SPRING = { type: 'spring', visualDuration: 0.28, bounce: 0 } as const;
// The last few pixels are out of sight and take a spring the longest, while the page can't be touched yet.
const GONE_SHARE = 0.95;
const INSTANT = { duration: 0 };
// Clears the gap below the card and most of its shadow.
const BELOW_SCREEN_PX = 48;
// A drag closes the card if it was heading this far down: where it was let go, plus how far its speed would still carry it.
const CLOSE_SHARE = 0.35;
const CARRY_S = 0.15;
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
  const dragged = useRef(false);
  const releaseSpeed = useRef(0);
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
      const rise = animate(y, 0, reduceMotion ? INSTANT : RISE_SPRING);
      return () => rise.stop();
    }
    if (reduceMotion) {
      remove();
      return;
    }
    const sink = animate(y, travel.current, {
      ...SINK_SPRING,
      velocity: releaseSpeed.current,
      onUpdate: (latest) => {
        if (latest > travel.current * GONE_SHARE) remove();
      },
    });
    return () => sink.stop();
  }, [present, remove, reduceMotion, y]);

  function handleDragEnd(_event: PointerEvent, { offset, velocity }: PanInfo): void {
    if (offset.y + velocity.y * CARRY_S < travel.current * CLOSE_SHARE) return;
    releaseSpeed.current = Math.max(0, velocity.y);
    onClose();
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
          data-glass-skip=""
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
          {/* The look of the app's glass panels, in plain CSS: real glass is drawn again for every frame it moves, and at this size the card stuttered. The corners are those of a 50 px button, grown by the space around it, so the curves run together. The round button sits at their centre. */}
          <div className="relative overflow-hidden rounded-[2.5625rem] bg-white p-4 text-foreground shadow-2xl ring-[0.75px] ring-black/9 dark:bg-[#1c1c1e] dark:ring-white/20">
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

/** A card that rises from the bottom edge and rests just inside it, like the ones iOS shows for new AirPods. It can be flicked away. For something the app brings up by itself; what the user opens is a `Sheet`. */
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
