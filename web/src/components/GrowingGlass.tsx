import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { GlassPill } from '@/components/GlassPill';

const OPEN_RADIUS_PX = 22;
// Width lags height and bounces more, like the profile menu, only quicker: a list is opened far more often.
const OPEN_SPRINGS = {
  width: { type: 'spring', visualDuration: 0.33, bounce: 0.42 },
  height: { type: 'spring', visualDuration: 0.28, bounce: 0.36 },
} as const;
const CLOSE_SPRINGS = {
  width: { type: 'spring', visualDuration: 0.26, bounce: 0.36 },
  height: { type: 'spring', visualDuration: 0.23, bounce: 0.3 },
} as const;
// By now the last of the wobble is under a pixel, and the control takes over from the list's glass.
const CLOSED_AFTER_MS = 500;
// While it grows the glass drifts back past the control, then comes into its place a moment behind its size.
const DRIFT_PX = 14;
const DRIFT_SPRING = { type: 'spring', visualDuration: 0.38, bounce: 0.4, delay: 0.06 } as const;
// One leaves before the other comes, or their texts would lie over each other.
const OPEN_FADES = { label: { duration: 0.07 }, list: { duration: 0.16, delay: 0.06 } } as const;
const CLOSE_FADES = { label: { duration: 0.14, delay: 0.08 }, list: { duration: 0.09 } } as const;
const HANDOVER = { duration: 0.12 } as const;
const FADE_BLUR_PX = 6;
const LIST_START_SCALE = 0.86;
const INSTANT = { duration: 0 } as const;

const MotionGlassPill = motion.create(GlassPill);

interface GrowingGlassProps {
  open: boolean;
  // The control on the page that it grows out of and shrinks back into.
  controlRef: RefObject<HTMLElement | null>;
  // Goes to 0 while the glass stands in for the control.
  controlOpacity: MotionValue<number>;
  // A copy of what the control shows, which fades as the glass leaves its place.
  label: ReactNode;
  children: ReactNode;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const EMPTY_BOX: Box = { left: 0, top: 0, width: 0, height: 0 };

function mix(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}

/** Past shut, the spring dips by a share of the control, not of the much larger distance to the list. */
function sizeAt(control: number, list: number, progress: number): number {
  return progress < 0 ? control * (1 + progress) : mix(control, list, progress);
}

/** Keeps the control centred while it dips. */
function edgeAt(edge: number, control: number, progress: number): number {
  return progress < 0 ? edge - (control * progress) / 2 : mix(edge, 0, progress);
}

/** Glass that grows from a control into a panel and shrinks back into it. Goes inside whatever places the panel on the page, which must keep it there until it has closed. */
export function GrowingGlass({ open, controlRef, controlOpacity, label, children }: GrowingGlassProps) {
  const reducedMotion = useReducedMotion();
  // The list can be on the page before it is first opened. Until then it has no glass to load and nothing to close.
  const [awake, setAwake] = useState(open);
  if (open && !awake) setAwake(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  // Where the control is, seen from the panel.
  const start = useRef(EMPTY_BOX);
  const fullWidth = useMotionValue(0);
  const fullHeight = useMotionValue(0);
  const across = useMotionValue(0);
  const down = useMotionValue(0);
  const shown = useMotionValue(0);
  const listOpacity = useMotionValue(0);
  const labelOpacity = useMotionValue(1);
  const settled = useMotionValue(0);
  const originX = useMotionValue(1);
  const originY = useMotionValue(0);

  const left = useTransform(() => edgeAt(start.current.left, start.current.width, across.get()));
  const top = useTransform(() => edgeAt(start.current.top, start.current.height, down.get()));
  const width = useTransform(() => sizeAt(start.current.width, fullWidth.get(), across.get()));
  const height = useTransform(() => sizeAt(start.current.height, fullHeight.get(), down.get()));
  const x = useTransform(() => (originX.get() * 2 - 1) * DRIFT_PX * 0.5 * (across.get() - settled.get()));
  const y = useTransform(() => (originY.get() * 2 - 1) * DRIFT_PX * (down.get() - settled.get()));
  const listScale = useTransform(() => mix(LIST_START_SCALE, 1, across.get()));
  const listFilter = useTransform(() => (listOpacity.get() < 1 ? `blur(${(1 - listOpacity.get()) * FADE_BLUR_PX}px)` : 'none'));
  const controlLeft = useMotionValue(0);
  const controlTop = useMotionValue(0);
  const controlWidth = useMotionValue(0);
  const controlHeight = useMotionValue(0);
  const borderRadius = useTransform(() => Math.min(height.get() / 2, mix(start.current.height / 2, OPEN_RADIUS_PX, Math.min(Math.max(down.get(), 0), 1))));
  const clipPath = useTransform(() => {
    const right = fullWidth.get() - left.get() - width.get();
    const bottom = fullHeight.get() - top.get() - height.get();
    return `inset(${top.get()}px ${right}px ${bottom}px ${left.get()}px round ${borderRadius.get()}px)`;
  });

  useEffect(() => {
    if (!open && !awake) return;
    let controls: { stop: () => void }[] = [];
    let handover: number | undefined;
    // The list gets its place on the page after this effect.
    const frame = requestAnimationFrame(() => {
      const list = frameRef.current?.getBoundingClientRect();
      const control = controlRef.current?.getBoundingClientRect();
      if (!list) return;
      // What was chosen can take the control off the page. The glass then has nothing to go back into.
      if (!control) {
        if (!open) controls = [animate(shown, 0, reducedMotion ? INSTANT : HANDOVER)];
        return;
      }
      fullWidth.set(list.width);
      fullHeight.set(list.height);
      start.current = { left: control.left - list.left, top: control.top - list.top, width: control.width, height: control.height };
      controlLeft.set(start.current.left);
      controlTop.set(start.current.top);
      controlWidth.set(control.width);
      controlHeight.set(control.height);
      originX.set((control.left + control.width / 2 - list.left) * 2 < list.width ? 0 : 1);
      originY.set((control.top + control.height / 2 - list.top) * 2 < list.height ? 0 : 1);
      const target = open ? 1 : 0;
      const springs = open ? OPEN_SPRINGS : CLOSE_SPRINGS;
      const fades = open ? OPEN_FADES : CLOSE_FADES;
      shown.set(1);
      controlOpacity.set(0);
      controls = [
        animate(across, target, reducedMotion ? INSTANT : springs.width),
        animate(down, target, reducedMotion ? INSTANT : springs.height),
        animate(listOpacity, target, reducedMotion ? INSTANT : fades.list),
        animate(labelOpacity, 1 - target, reducedMotion ? INSTANT : fades.label),
        animate(settled, target, reducedMotion ? INSTANT : open ? DRIFT_SPRING : springs.height),
      ];
      if (open) return;
      handover = window.setTimeout(() => {
        controlOpacity.set(1);
        // Not at once: a button that only shows under the pointer may be gone by now.
        controls.push(animate(shown, 0, { ...(reducedMotion ? INSTANT : HANDOVER), onComplete: () => setAwake(false) }));
      }, reducedMotion ? 0 : CLOSED_AFTER_MS);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(handover);
      for (const control of controls) control.stop();
    };
    // Motion values never change identity, and `awake` only changes with `open` or once all is done.
  }, [open, reducedMotion, controlRef, controlOpacity]);

  useEffect(() => () => controlOpacity.set(1), [controlOpacity]);

  // What is in the panel can change its height while it is open.
  useEffect(() => {
    const frame = frameRef.current;
    if (!open || !frame) return;
    const observer = new ResizeObserver(() => {
      fullWidth.set(frame.offsetWidth);
      fullHeight.set(frame.offsetHeight);
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [open, fullWidth, fullHeight]);

  // After motion's frame, not during it, or the glass would trail the list by a frame.
  const redrawGlass = () => queueMicrotask(() => glassRef.current?.dispatchEvent(new Event('glass-measure')));
  useMotionValueEvent(width, 'change', redrawGlass);
  useMotionValueEvent(height, 'change', redrawGlass);
  useMotionValueEvent(x, 'change', redrawGlass);
  useMotionValueEvent(y, 'change', redrawGlass);

  return (
    <div ref={frameRef}>
      <motion.div className="relative" style={{ x, y, opacity: shown }}>
        {awake && (
          <MotionGlassPill ref={glassRef} placement="panel" data-glass-skip="" className="absolute! shadow-lg" style={{ left, top, width, height, borderRadius }} />
        )}
        <motion.div
          aria-hidden="true"
          data-glass-skip=""
          className="pointer-events-none absolute flex"
          style={{ left: controlLeft, top: controlTop, width: controlWidth, height: controlHeight, opacity: labelOpacity }}
        >
          {label}
        </motion.div>
        <motion.div data-glass-skip="" className="relative" style={{ opacity: listOpacity, clipPath }}>
          <motion.div style={{ scale: listScale, originX, originY, filter: listFilter }}>
            {children}
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
