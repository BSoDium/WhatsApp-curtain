import { HANDED_ON } from '@/components/liquid-glass/engine';

/** Marks a control that the kit doesn't light where it is pressed: on a dark page the light of a long bar is a grey patch behind its labels. */
export const NO_PRESS_LIGHT = { 'data-no-press-light': '' };

// The kit skips a press it finds in this set. Its own listener is on the window too, added with the first glass, so this one is added as the module loads to come before it.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (event) => {
      if (event.target instanceof Element && event.target.closest('[data-no-press-light]')) HANDED_ON.add(event);
    },
    { capture: true, passive: true },
  );
}
